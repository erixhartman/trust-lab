const el=id=>document.getElementById(id);
function element(tag,text){const node=document.createElement(tag);node.textContent=text;return node}
const methods={baseline:'Deterministic rules',v1:'Original AI',v2:'Revised AI'};
function investigate(data){
 const picker=el('caseId'), method=el('method');
 for(const c of data.cases) picker.add(new Option(c.id+' · '+c.evidence.find(e=>e.source==='payment').record.reference_type,c.id));
 const initial=new URLSearchParams(location.search).get('case');
 picker.value=data.cases.some(c=>c.id===initial)?initial:'F-326';
 const choice=new URLSearchParams(location.search).get('method');if(Object.hasOwn(methods,choice))method.value=choice;
 function render(){
  const c=data.cases.find(c=>c.id===picker.value);
  el('question').textContent=c.question;
  el('sources').replaceChildren();
  for(const r of c.evidence){
   const div=element('div','');div.className='source';div.id=r.id;
   div.append(element('strong',r.id+' · '+r.source));
   if(typeof r.record==='string')div.append(element('p',r.record));
   else for(const [k,v] of Object.entries(r.record))div.append(element('p',k.replaceAll('_',' ')+': '+(v??'Unavailable')));
   el('sources').append(div);
  }
  const panel=el('brief'),result=c.methods[method.value]; panel.replaceChildren();
  const s=result.summary;
  if(!s || !s.claims.every(cl=>cl.evidence_ids.length && cl.evidence_ids.every(id=>c.evidence.some(e=>e.id===id)))){
   panel.append(element('p','Output withheld. The recorded response failed validation.'));
  }else{
   panel.append(element('h3',methods[method.value]+' · '+s.relation));
   for(const cl of s.claims){
    panel.append(element('p',cl.text));
    for(const id of cl.evidence_ids){
     const a=element('a',id);a.href='#'+id;panel.append(a);
    }
   }
   panel.append(element('h4','Evidence behind the finding'));
   for(const id of s.claims[0].evidence_ids){
    const r=c.evidence.find(e=>e.id===id);
    let excerpt=typeof r.record==='string'?r.record:Object.entries(r.record).map(([k,v])=>k.replaceAll('_',' ')+' '+(v??'unavailable')).join(' · ');
    panel.append(element('p',r.id+' · '+excerpt));
   }
   panel.append(element('p','Uncertainty: '+s.uncertainty),element('p','Reviewer question: '+s.human_question));
   if(s.missing_information.length)panel.append(element('p','Evidence needed: '+s.missing_information.join(' ')));
  }
  el('saved').textContent='';
  try{el('disposition').value=localStorage.getItem('cross-v2/'+c.id)||''}catch{el('disposition').value=''}
 }
 picker.onchange=method.onchange=render;
 el('record').onclick=()=>{try{localStorage.setItem('cross-v2/'+picker.value,el('disposition').value);el('saved').textContent='Saved in this browser.'}catch{el('saved').textContent='Browser storage unavailable.'}};
 render();
}
function evaluate(data){
 const m=data.metrics;
 el('verdict').textContent='Keep the rules as the default. They identified '+m['final-baseline'].correct+' of 15 findings correctly. The revised model identified '+m['final-v2'].correct+'.';
 for(const [key,label] of Object.entries(methods)){
  const r=m['final-'+key],row=el('results').insertRow();
  for(const value of [label,r.correct+'/'+r.n,r.valid+'/'+r.n,r.abstain+'/'+r.n,r.covered+'/'+r.needed,r.p50_ms.toFixed(1)+' / '+r.p95_ms.toFixed(1)+' ms'])row.insertCell().textContent=value;
 }
 const grid=el('paired');
 const header=grid.createTHead().insertRow();header.append(element('th','Method'));
 for(const c of data.cases)header.append(element('th',c.id.slice(2)));
 const body=grid.createTBody();
 for(const [key,label] of Object.entries(methods)){
  const row=body.insertRow();row.append(element('th',label));
  for(const c of data.cases){
   const ok=c.methods[key].summary?.relation===c.expected;
   const a=element('a',ok?'✓':'×');a.className=ok?'correct':'miss';
   a.href='investigation.html?case='+c.id+'&method='+key;
   a.setAttribute('aria-label',c.id+', '+label+', '+(ok?'correct':'incorrect'));row.insertCell().append(a);
  }
 }
 const c=data.cases.find(c=>c.methods.v2.summary?.relation!==c.expected && c.methods.baseline.summary?.relation===c.expected);
 if(c){el('example').textContent=c.id+' · Expected '+c.expected+'. Revised model: '+(c.methods.v2.summary?.relation??'invalid')+'. ';
 const a=element('a','Compare the brief with the original records →');a.href='investigation.html?case='+c.id+'&method=v2';el('example').append(a);}
 else el('example').textContent='No baseline-only win in this split.';
}
try{const response=await fetch('experiment.json');if(!response.ok)throw Error();const data=await response.json();if(el('method'))investigate(data);else evaluate(data)}catch{document.querySelector('main').prepend(element('p','The recorded experiment could not load. Please reload.'))}
