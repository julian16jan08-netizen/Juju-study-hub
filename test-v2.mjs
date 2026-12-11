import assert from 'node:assert/strict';
import {normalize,recordMCQ,shuffle,mastered,mcqFields} from './core.mjs';
import fs from 'node:fs';
const raw=JSON.parse(fs.readFileSync(process.argv[2]||'../Immunology_MCQ_240.json','utf8'));
const ds=normalize(raw);assert.deepEqual(ds.map(d=>d.cards.length),[78,86,76]);
for(const c of ds.flatMap(d=>d.cards)){assert.equal(c.options[c.correctIndex],c.a);assert.equal(new Set(c.options).size,4);assert.equal(c.explanations.length,4);assert.equal(c.type,'mcq');assert.equal(recordMCQ(c,false).mistake,true);assert.equal(recordMCQ(c,true).correctCount,1);assert.deepEqual(shuffle([0,1,2,3]).sort(),[0,1,2,3])}
assert.equal(normalize([{q:'old',a:'answer'}])[0].cards[0].q,'old');
console.log('240 MCQs and legacy import validated');
