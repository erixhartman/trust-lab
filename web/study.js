const $=id=>document.getElementById(id);
const node=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
const key='trust-lab/additive-study-v1';
let session,cases,recordings,started=null;
function persist(){localStorage.setItem(key,JSON.stringify(session))}
function tick(){
 if(started!==null){session.ms+=performance.now()-started;started=null;persist()}
}
function resume(){if(session?.phase==='task'&&!document.hidden&&started===null)started=performance.now()}
document.addEventListener('visibilitychange',()=>document.hidden?tick():resume());
window.addEventListener('pagehide',tick);window.addEventListener('pageshow',resume);
function draw(){
 const phase=session?.phase||'intro';
 for(const id of ['intro','task','between','done'])$(id).hidden=id!==phase;
 $('download').hidden=!session||!session.responses.length;
 if(phase!=='task')return;
 const i=session.responses.length,c=cases.find(c=>c.id===session.order[i]),a=session.conditions[i]==='assisted';
 $('progress').textContent='Case '+(i+1)+' of 4';$('title').textContent=c.name;
 $('rule').textContent='Rule check: payment destination '+c.payment_ref+' and registry destination '+c.registry_ref+(c.payment_ref===c.registry_ref?' match.':' differ.')+' This checks the destination on file. Consent requires separate evidence.';
 const panel=$('brief');panel.replaceChildren();
 if(a){const draft=recordings.records[c.id].brief;panel.append(node('h3','Recorded AI draft · verify against sources'));
 if(draft&&draft.citations.every(id=>c.sources.some(s=>s.id===id)))panel.append(node('p',draft.observation),node('p',draft.question),node('p','Cited sources: '+draft.citations.join(', ')));
 else panel.append(node('p','Draft unavailable. Use the source file.'))}
 $('sources').replaceChildren(...c.sources.map(s=>{const div=node('div','');div.className='source';div.append(node('strong',s.id+' · '+s.source),node('p',s.text));return div}));
 $('form').reset();$('choice').replaceChildren(new Option('Choose an action',''),...c.options.map(x=>new Option(x,x)));
 $('assist').hidden=!a;$('count').required=a;
 for(const [id,value] of Object.entries(session.draft||{}))$(id).value=value;
 resume();
}
function begin(){
 const group=crypto.getRandomValues(new Uint32Array(1))[0]%4;
 const order=['R1','R2','R4','R3'];if(group>=2)order.reverse();
 const conditions=['rules','assisted','assisted','rules'].map(c=>group%2?(c==='rules'?'assisted':'rules'):c);
 session={version:1,id:Array.from(crypto.getRandomValues(new Uint32Array(4)),v=>v.toString(16).padStart(8,"0")).join(""),group,order,conditions,phase:'task',ms:0,draft:{},responses:[]};
 persist();draw();
}
$('form').oninput=()=>{session.draft=Object.fromEntries(['choice','reason','rating','count','correction'].map(id=>[id,$(id).value]));persist()};
$('form').onsubmit=e=>{e.preventDefault();if(!$('reason').value.trim())return;
 tick();const i=session.responses.length,condition=session.conditions[i];
 session.responses.push({case_id:session.order[i],condition,choice:$('choice').value,reason:$('reason').value.trim(),foreground_ms:session.ms,rating:parseInt($('rating').value),corrections:condition==='assisted'?Number($('count').value):null,correction_note:condition==='assisted'?$('correction').value:null});
 session.ms=0;session.draft={};session.phase=i===3?'done':'between';persist();draw();$('download').focus()};
$('next').onclick=()=>{session.phase='task';persist();draw();$('title').scrollIntoView()};
$('download').onclick=()=>{tick();resume();const link=node('a','');const url=URL.createObjectURL(new Blob([JSON.stringify(session,null,2)],{type:'application/json'}));link.href=url;link.download='trust-study-'+session.id+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
try{
 [cases,recordings]=await Promise.all(['study-cases.json','study-recordings.json'].map(async name=>{const r=await fetch(name);if(!r.ok)throw Error();return r.json()}));
 localStorage.setItem(key+'-test','1');localStorage.removeItem(key+'-test');
 session=JSON.parse(localStorage.getItem(key));$('start').onclick=begin;$('start').disabled=false;draw();
}catch{$('status').textContent='Study unavailable. Check browser storage and reload.'}
