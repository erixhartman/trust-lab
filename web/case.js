const byId=id=>document.getElementById(id);
const node=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
async function json(path){const r=await fetch(path);if(!r.ok)throw Error(path);return r.json()}
function showSource(id){
 const details=byId(id);
 details.open=true;
 details.querySelector('summary').focus();
}
const packet=await json('payment-case.json');
for(const source of packet.sources){
 const details=node('details',''); details.id=source.id;
 details.append(node('summary',source.source+' · '+source.time),node('p',source.text));
 byId('sources').append(details);
}
for(const button of document.querySelectorAll('[data-source]'))button.onclick=()=>showSource(button.dataset.source);
const key='trust-lab/pay-184/evidence-request-v1';
const explanations=[
 'The audit identifies CR-42, and the policy names the original instruction and linked confirmation as the evidence needed. Requesting them leaves the case open.',
 'The mailing label could confirm where a tax slip went. The disputed change concerns where the payment went. Which record links a requester to CR-42?',
 'An onboarding check could document the worker’s identity at intake. The open question is whether someone authorized this particular change.'
];
let saved=null;try{saved=localStorage.getItem(key)}catch{}
for(const [i,option] of packet.options.entries()){
 const label=node('label','');const input=node('input','');input.type='radio';input.name='request';input.value=String(i);input.checked=saved===input.value;
 label.append(input,document.createTextNode(option));byId('choices').append(label);
 if(input.checked)byId('feedback').textContent=explanations[i];
}
byId('save').onclick=()=>{
 const selected=document.querySelector('[name=request]:checked');
 if(!selected){byId('feedback').textContent='Select an evidence request first.';return}
 let status='Saved. ';try{localStorage.setItem(key,selected.value)}catch{status='Recorded for this visit. '}
 byId('feedback').textContent=status+explanations[Number(selected.value)];
};
try{
 const result=await json('payment-model.json'), {option,citations}=result.parsed;
 if(!packet.options.includes(option)||!citations.length||!citations.every(id=>packet.sources.some(s=>s.id===id)))throw Error('Invalid recording');
 const panel=byId('model');panel.append(node('p',result.model+' selected “'+option+'”.'));
 panel.append(node('p',option===packet.options[0]?'Its selection agrees with the policy on this case.':'Its selection misses the policy’s requested evidence.'));
 if(!citations.includes('S7'))panel.append(node('p','Citation gap: the model omitted S7, the policy that specifically calls for the original instruction and confirmation. The audit explains where to look. The policy explains why.'));
 for(const id of citations){const button=node('button','Inspect '+id+' · '+packet.sources.find(s=>s.id===id).source);button.className='sourcebtn';button.onclick=()=>showSource(id);panel.append(button,' ')}
}catch{byId('model').textContent='Recorded output unavailable.'}
