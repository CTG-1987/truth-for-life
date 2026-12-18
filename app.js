(function(){
var C=null,PF=null,page=0,PER=50,results=null,seq=0;
var $=function(id){return document.getElementById(id)};
var F=['book','series','topic','year','type','speaker'];
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function params(){var q=new URLSearchParams(location.search);return q}
function readURL(){var q=params();$('q').value=q.get('q')||'';F.forEach(function(f){if(q.has(f))$(''+f).value=q.get(f)});$('txonly').checked=q.get('tx')==='1';if(q.get('sort'))$('sort').value=q.get('sort');page=+(q.get('p')||0)||0}
function writeURL(){var q=new URLSearchParams();if($('q').value.trim())q.set('q',$('q').value.trim());F.forEach(function(f){if($(f).value)q.set(f,$(f).value)});if($('txonly').checked)q.set('tx','1');if($('sort').value!=='new')q.set('sort',$('sort').value);if(page)q.set('p',page);var s=q.toString();history.replaceState(null,'',s?'?'+s:location.pathname)}
function filters(){var f={};F.forEach(function(k){if($(k).value)f[k]=$(k).value});if($('txonly').checked)f.transcript='Yes';return f}
function pass(r,f){if(f.book&&r[8].indexOf(f.book)<0)return false;if(f.series&&r[6].indexOf(f.series)<0)return false;if(f.topic&&r[7].indexOf(f.topic)<0)return false;if(f.year&&r[11]!==f.year)return false;if(f.type&&r[9]!==f.type)return false;if(f.speaker&&r[4]!==f.speaker&&!(r[13]&&r[13].indexOf(f.speaker)>=0))return false;if(f.transcript&&!r[10])return false;return true}
function row(r,ex){return '<tr><td class="small" style="white-space:nowrap">'+esc(r[3]||r[2])+'</td><td class="t"><a href="s/'+encodeURIComponent(r[0])+'.html">'+esc(r[1])+'</a>'+(r[4]&&r[4]!=='Alistair Begg'?'<div class="small">by '+esc(r[4])+'</div>':'')+(r[9]!=='Sermon'?' <span class="tag">'+esc(r[9])+'</span>':'')+(ex?'<div class="ex">'+ex+'</div>':'')+'</td><td>'+esc(r[5])+'</td><td class="small">'+r[6].map(esc).join('<br>')+'</td><td>'+(r[10]?'<span class="tag tx">Transcript</span>':'<span class="small">Audio only</span>')+'</td></tr>'}
function render(list,isSearch){var n=list.length,pages=Math.max(1,Math.ceil(n/PER));if(page>=pages)page=pages-1;if(page<0)page=0;var slice=list.slice(page*PER,page*PER+PER);
$('rows').innerHTML=slice.map(function(x){return row(x.r||x,x.ex)}).join('')||'<tr><td colspan="5">No messages match.</td></tr>';
$('count').textContent=n.toLocaleString()+' message'+(n===1?'':'s');
$('pg').textContent='Page '+(page+1)+' of '+pages;$('prev').disabled=page<=0;$('next').disabled=page>=pages-1;writeURL()}
function byslug(){var m={};C.forEach(function(r){m[r[0]]=r});return m}
var MAP=null;
async function run(){var my=++seq;var q=$('q').value.trim(),f=filters(),sort=$('sort').value;
if(!q){$('mode').textContent='';var list=C.filter(function(r){return pass(r,f)});if(sort==='old')list=list.slice().reverse();render(list);return}
if(!PF){try{PF=await import('./pagefind/pagefind.js');await PF.init()}catch(e){$('mode').textContent='Full-text search index is not available.';}}
if(!PF)return;
var pf={};Object.keys(f).forEach(function(k){if(k!=='speaker')pf[k]=f[k]});
$('mode').textContent='Searching titles, metadata and official transcripts…';
var s=await PF.search(q,{filters:pf});if(my!==seq)return;
var data=await Promise.all(s.results.map(function(x){return x.data()}));if(my!==seq)return;
var list=[];data.forEach(function(d){var slug=(d.meta&&d.meta.slug)||decodeURIComponent(d.url.replace(/^.*\/s\//,'').replace(/\.html$/,''));var r=MAP[slug];if(r&&pass(r,f))list.push({r:r,ex:d.excerpt})});
if(sort==='new')list.sort(function(a,b){return a.r[2]<b.r[2]?1:a.r[2]>b.r[2]?-1:0});
if(sort==='old')list.sort(function(a,b){return a.r[2]>b.r[2]?1:a.r[2]<b.r[2]?-1:0});
$('mode').textContent='Full-text search of titles, Scripture, series, topics, descriptions and official transcripts';
render(list,true)}
var t=null;function soon(){page=0;clearTimeout(t);t=setTimeout(run,180)}
fetch('data/catalog.json').then(function(r){return r.json()}).then(function(c){C=c;MAP=byslug();readURL();run()});
$('q').addEventListener('input',soon);
F.concat(['sort']).forEach(function(f){$(f).addEventListener('change',function(){page=0;run()})});
$('txonly').addEventListener('change',function(){page=0;run()});
$('reset').onclick=function(){$('q').value='';F.forEach(function(f){$(f).value=''});$('txonly').checked=false;$('sort').value='new';page=0;run()};
$('prev').onclick=function(){page--;run();scrollTo(0,0)};$('next').onclick=function(){page++;run();scrollTo(0,0)};
})();
