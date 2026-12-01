import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {getLlama,LlamaChatSession} from 'node-llama-cpp';
import {packet,summarize,promptV1,baseline} from './protocol.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const [split,method,out,weights]=process.argv.slice(2);
if (!['dev','diagnostic','final'].includes(split) ||
    !['baseline','v1','v2'].includes(method) || !out || fs.existsSync(out)) throw Error('Specify split, method, new output file and optional GGUF path');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json')));
const filename='inputs/'+split+'.json';
const bytes=fs.readFileSync(path.join(root,filename));
if (hash(bytes)!==manifest[filename]) throw Error('Case hash mismatch');
const prompt=method==='v2'?fs.readFileSync(path.join(root,'runner/prompt-v2.txt'),'utf8'):promptV1;
const start=performance.now();
let llama,model,grammar,ctx,model_hash;
if(method!=='baseline'){
  model_hash=hash(fs.readFileSync(weights));
  if(model_hash!==fs.readFileSync(path.join(root,'runner/model.sha256'),'utf8').trim()) throw Error('Wrong weights');
  llama=await getLlama({gpu:false,build:'never'});
  model=await llama.loadModel({modelPath:weights,gpuLayers:0});
  ctx=await model.createContext({contextSize:1536,threads:4});
  grammar=await llama.createGrammarForJsonSchema({type:'object',properties:{
    relation:{enum:['match','conflict','missing','ambiguous']},
    references:{type:'array',items:{enum:['E1','E2','E3','E4','E5','E6']},minItems:1,maxItems:6}}});
}
const run={id:path.basename(out,'.json'),split,method,case_hash:hash(bytes),prompt:method==='baseline'?null:prompt,
  model_hash:model_hash??null,node:process.version,cpu:os.cpus()[0].model,threads:4,temperature:0,
  cold_start_ms:performance.now()-start,api_cost_cad:0,compute_cost:'unmeasured',records:[]};
for(const c of JSON.parse(bytes)){
  const input=packet(c), t=performance.now();
  const row={id:c.id};
  let sequence;
  try{
    let selection;
    if(method==='baseline') selection=baseline(input);
    else{
      sequence=ctx.getSequence();
      const session=new LlamaChatSession({contextSequence:sequence,systemPrompt:prompt});
      row.raw=await session.prompt(JSON.stringify(input),{grammar,temperature:0,maxTokens:72,seed:42});
      row.tokens=sequence.tokenMeter.getState();
      selection=JSON.parse(row.raw);
      if(selection.relation==='inventory')throw Error('Invalid model relation');
    }
    row.summary=summarize(input,selection);
  }catch(error){row.error=String(error)}
  finally{if(sequence)await sequence.dispose()}
  row.ms=performance.now()-t;
  run.records.push(row);
}
fs.writeFileSync(out,JSON.stringify(run,null,2)+'\n',{flag:'wx'});
if(llama) await llama.dispose();
