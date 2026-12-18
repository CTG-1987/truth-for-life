/* Find-in-transcript bar for Truth For Life message pages, adapted from the Harvest sermon pages.
   Highlights matches in the transcript on the reader's side only; the transcript text itself is unchanged.
   No timestamps: transcript lines are not linked to the player. */
(function(){
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
var K=document.getElementById('tsq');
if(!K||K.getAttribute('data-kind')!=='sermon')return;
var body=document.querySelector('section.tx .txbody');
if(!body)return;
var css='.tsq{position:sticky;top:0;z-index:30;background:var(--bg,#fff);padding:8px 0 6px;margin:6px 0}'
+'.tsq .ti{display:flex;gap:8px}.tsq input{flex:1;min-width:0;font:inherit;font-size:16px;min-height:48px;padding:8px 12px;border:1px solid var(--line,#ccc);border-radius:10px;background:#fff;color:inherit;-webkit-appearance:none}'
+'.tsq button{font:inherit;font-weight:600;min-height:48px;min-width:56px;padding:0 12px;border:1px solid var(--accent,#8a5a2b);border-radius:10px;background:#fff;color:var(--accent,#8a5a2b);cursor:pointer}.tsq button:disabled{opacity:.4;cursor:default}'
+'.tsq .ts{font-size:.85rem;color:var(--muted,#666);margin:6px 0 0;min-height:1.3em}'
+'.txbody mark.tm{background:#ffe08a;color:inherit;border-radius:3px;padding:0}.txbody mark.tm.cur{background:#ff9f43;outline:2px solid #c2410c}';
var sty=el('style');sty.textContent=css;document.head.appendChild(sty);
K.hidden=false;K.className='tsq';K.setAttribute('role','search');
var inp=el('input'),prev=el('button',null,'\u2039 Prev'),next=el('button',null,'Next \u203a'),row=el('div','ti'),stat=el('div','ts');
inp.type='search';inp.placeholder='Find in this transcript';inp.setAttribute('aria-label','Find in this transcript');inp.setAttribute('enterkeyhint','search');inp.setAttribute('autocomplete','off');inp.setAttribute('autocapitalize','none');inp.setAttribute('spellcheck','false');
prev.type='button';next.type='button';prev.disabled=next.disabled=true;prev.setAttribute('aria-label','Previous match');next.setAttribute('aria-label','Next match');stat.setAttribute('role','status');stat.setAttribute('aria-live','polite');
row.appendChild(inp);row.appendChild(prev);row.appendChild(next);K.appendChild(row);K.appendChild(stat);
stat.textContent='Type a word or phrase to find it in the transcript.';
var groups=[],cur=-1,DEB=0,wasQ='';
function clearMarks(){body.querySelectorAll('mark.tm').forEach(function(m){var p=m.parentNode;if(!p)return;while(m.firstChild)p.insertBefore(m.firstChild,m);p.removeChild(m);p.normalize();});groups=[];cur=-1;}
function textNodes(){var w=document.createTreeWalker(body,NodeFilter.SHOW_TEXT,null),a=[],n;while((n=w.nextNode())){a.push(n);}return a;}
function pat(w){var e=w.replace(/[.*+?^$|(){}\[\]\\]/g,'\\$&').replace(/['\u2019]/g,"['\u2019]?");return e;}
function stem(w){var b=w.toLowerCase().replace(/['\u2019]/g,'');if(b.length>=5){var s=b.replace(/(ing|ed|es|s|e|ly)$/,'');if(s.length>=4)return s;}return b;}
function build(words,anyw){var ps=words.map(function(w){return '\\b'+pat(stem(w))+'[a-z\u2019\']*';});
  return new RegExp(anyw?ps.join('|'):ps.join('[^a-z0-9]+'),'gi');}
function find(q){
  clearMarks();var words=q.split(/[^A-Za-z0-9'\u2019]+/).filter(Boolean);
  if(!words.length){stat.textContent='Type a word or phrase to find it in the transcript.';prev.disabled=next.disabled=true;return;}
  var nodes=textNodes(),full='',segs=[];nodes.forEach(function(n){segs.push({n:n,s:full.length});full+=n.nodeValue;});
  var note='',ms=[],re=build(words,false),m;
  function collect(){ms=[];var r;while((r=re.exec(full))&&ms.length<3000){if(!r[0].length){re.lastIndex++;continue;}ms.push([r.index,r.index+r[0].length]);}}
  collect();
  if(!ms.length&&words.length>1){var lw=words.filter(function(w){return w.length>2;});re=build(lw.length?lw:words,true);collect();if(ms.length)note=' (no exact phrase; showing the individual words)';}
  if(!ms.length){stat.textContent='No matches for \u201c'+q+'\u201d in this transcript.';prev.disabled=next.disabled=true;return;}
  var ops=new Map();
  ms.forEach(function(mm,idx){segs.forEach(function(sg){var a=Math.max(mm[0],sg.s),b=Math.min(mm[1],sg.s+sg.n.nodeValue.length);if(b>a){if(!ops.has(sg.n))ops.set(sg.n,[]);ops.get(sg.n).push([a-sg.s,b-sg.s,idx]);}});});
  var gr=[];
  ops.forEach(function(list,node){list.sort(function(x,y){return y[0]-x[0];});
    list.forEach(function(o){var mid=node.splitText(o[0]);mid.splitText(o[1]-o[0]);var mk=el('mark','tm');mid.parentNode.insertBefore(mk,mid);mk.appendChild(mid);(gr[o[2]]=gr[o[2]]||[]).push(mk);});});
  groups=gr.filter(Boolean);groups.forEach(function(g){g.sort(function(a,b){return a.compareDocumentPosition(b)&4?-1:1;});});
  groups.sort(function(a,b){return a[0].compareDocumentPosition(b[0])&4?-1:1;});
  prev.disabled=next.disabled=groups.length<2;show(0,false,note);
}
function show(i,page,note){
  if(!groups.length)return;cur=(i+groups.length)%groups.length;
  body.querySelectorAll('mark.tm.cur').forEach(function(m){m.classList.remove('cur');});
  groups[cur].forEach(function(m){m.classList.add('cur');});
  var m0=groups[cur][0];
  stat.textContent=(cur+1)+' of '+groups.length+(note||'');
  var r2=m0.getBoundingClientRect();if(page||r2.top<90||r2.bottom>window.innerHeight-20)m0.scrollIntoView({block:'center'});
}
function go(page){var q=inp.value.trim();wasQ=q;if(q.length<2){clearMarks();prev.disabled=next.disabled=true;stat.textContent=q?'Keep typing\u2026':'Type a word or phrase to find it in the transcript.';return;}
  find(q);if(page&&groups.length){K.scrollIntoView({block:'start'});}}
inp.addEventListener('input',function(){clearTimeout(DEB);DEB=setTimeout(function(){go(false);},220);});
inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();if(groups.length&&inp.value.trim()===wasQ)show(cur+(e.shiftKey?-1:1),true);else{clearTimeout(DEB);go(true);}}});
next.addEventListener('click',function(){show(cur+1,true);});prev.addEventListener('click',function(){show(cur-1,true);});
try{var q0=new URLSearchParams(location.search).get('q');if(q0){inp.value=q0;go(true);}}catch(e){}
})();
