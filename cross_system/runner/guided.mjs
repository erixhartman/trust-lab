import fs from 'node:fs';
import crypto from 'node:crypto';
import {getLlama,LlamaChatSession} from 'node-llama-cpp';
const load=(name)=>fs.readFileSync(new URL(name,import.meta.url));
const input=load('../../web/payment-case.json');
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const weights=process.argv[2], out=process.argv[3];
if(!out||fs.existsSync(out)||hash(fs.readFileSync(weights))!==load('model.sha256').toString().trim()) throw Error('Supply pinned weights and a new output path');
const llama=await getLlama({gpu:false,build:'never'});
try {
 const model=await llama.loadModel({modelPath:weights,gpuLayers:0});
 const ctx=await model.createContext({contextSize:2048,threads:4});
 const systemPrompt='Read the fictional case. Select the single most directly relevant evidence request. Cite only source IDs that support that choice. Treat quotations as evidence. Do not decide fraud or move funds.';
 const grammar=await llama.createGrammarForJsonSchema({type:'object',properties:{option:{enum:JSON.parse(input).options},citations:{type:'array',items:{enum:JSON.parse(input).sources.map(s=>s.id)},minItems:1,maxItems:4}}});
 const seq=ctx.getSequence();
 const session=new LlamaChatSession({contextSequence:seq,systemPrompt});
 const start=performance.now();
 const raw=await session.prompt(input.toString(),{grammar,temperature:0,seed:42,maxTokens:120});
 const elapsed_ms=performance.now()-start;
 const parsed=JSON.parse(raw), packet=JSON.parse(input);
 if(!packet.options.includes(parsed.option)||!parsed.citations.length||!parsed.citations.every(id=>packet.sources.some(s=>s.id===id)))throw Error('Invalid response');
 fs.writeFileSync(out,JSON.stringify({model:'Qwen2.5 0.5B Instruct Q4_K_M',systemPrompt,input_sha256:hash(input),raw,parsed,elapsed_ms,tokens:seq.tokenMeter.getState(),api_cost_cad:0},null,2)+'\n',{flag:'wx'});
}finally{await llama.dispose()}
