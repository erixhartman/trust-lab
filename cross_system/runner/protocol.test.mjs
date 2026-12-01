import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {packet,summarize,baseline} from './protocol.mjs';
const cases=JSON.parse(fs.readFileSync(new URL('../inputs/dev.json',import.meta.url)));
test('pass only question and case records to either method',()=>{
 const enclosed={...cases[0],expected:'secret'};
 assert.deepEqual(Object.keys(packet(enclosed)),['question','evidence']);
 assert(!JSON.stringify(packet(enclosed)).includes('secret'));
});
test('reject invalid or repeated references and unknown actions',()=>{
 const input=packet(cases[0]);
 for(const sel of [{relation:'match',references:['X9']},{relation:'match',references:[]},{relation:'match',references:['E1','E1']},{relation:'release',references:['E1']},{relation:'match',references:['E1'],action:'pay'}])assert.throws(()=>summarize(input,sel));
});
test('baseline respects support attribution and cited narrative substitutions',()=>{
 assert.deepEqual(cases.map(c=>baseline(packet(c)).relation),['match','conflict','missing','ambiguous','match','match']);
});
