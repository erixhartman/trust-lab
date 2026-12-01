const sections = [
  {label:'Policy simulator', pages:[['index.html','Simulator']]},
  {label:'Investigations', pages:[['case.html','Guided payout case'],['investigation.html','Benchmark cases']]},
  {label:'Evaluation', pages:[['evaluation.html','Model results'],['study.html','Reviewer study']]}
];
const current = location.pathname.split('/').pop() || 'index.html';
const active = sections.find(section=>section.pages.some(([url])=>url===current)) || sections[0];
const header=document.querySelector('header');
function link(url,label,state){
  const a=document.createElement('a');
  a.href=url;
  a.textContent=label;
  if(state) a.setAttribute('aria-current',state);
  return a;
}
const mast=document.createElement('div');
mast.className='wrap mast';
const brand=link('./','Trust Lab');
brand.className='brand';
const nav=document.createElement('nav');
nav.setAttribute('aria-label','Main navigation');
for(const section of sections){
  const url=section.pages[0][0];
  nav.append(link(url,section.label,section===active?(current===url?'page':'location'):null));
}
mast.append(brand,nav);
header.replaceChildren(mast);
if(active.pages.length>1){
  const sub=document.createElement('nav');
  sub.className='wrap subnav';
  sub.setAttribute('aria-label',active.label);
  for(const [url,label] of active.pages)sub.append(link(url,label,url===current?'page':null));
  header.append(sub);
}
