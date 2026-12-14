import assert from 'node:assert/strict';
import {VERSION,classify,encode,decode,presentedOrder,isLegacyRecord} from '../assets/engine.js';
import {questionAt} from '../assets/questions.js';
import {portraits} from '../assets/portraits.js';

const token=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
const reached=new Map();
let checked=0;

for(let seed=0;seed<3;seed++)for(let bits=0;bits<64;bits++){
  const answers=Array.from({length:6},(_,i)=>(bits>>i)&1);
  const result=classify(answers,seed);
  assert.ok(portraits.some(portrait=>portrait.id===result.id));
  assert.equal(result.path.length,6);
  assert.ok(!('candidates' in result));
  reached.set(result.id,(reached.get(result.id)||0)+1);

  const record={answers,seed};
  assert.deepEqual(decode(encode(record)),record);
  assert.equal(classify(decode(encode(record)).answers,seed).id,result.id);
  const payload=JSON.parse(Buffer.from(encode(record),'base64url').toString());
  assert.deepEqual(Object.keys(payload).sort(),['a','s','v']);

  for(let index=0;index<6;index++){
    const question=questionAt(index,answers,seed);
    assert.equal(question.keys.length,2);
    assert.notEqual(question.keys[0],question.keys[1]);
    assert.ok(question.a&&question.b);
    assert.deepEqual([...presentedOrder(index,seed)].sort(),[0,1]);
  }

  const first=questionAt(0,answers,seed),second=questionAt(1,answers,seed),third=questionAt(2,answers,seed);
  assert.ok(!second.keys.includes(first.keys[answers[0]]));
  assert.ok(third.keys.includes(first.keys[answers[0]]));
  assert.ok(third.keys.includes(second.keys[answers[1]]));
  assert.equal(result.primary,third.keys[answers[2]]);
  checked++;
}

assert.equal(reached.size,24);
assert.deepEqual([...new Set(reached.values())],[8]);

const rankings=[['time','message','life'],['time','life','message'],['message','time','life'],['message','life','time'],['life','time','message'],['life','message','time']];
for(const ranking of rankings)for(let seed=0;seed<3;seed++){
  const answers=[];
  for(let index=0;index<3;index++){
    const question=questionAt(index,answers,seed);
    answers.push(ranking.indexOf(question.keys[0])<ranking.indexOf(question.keys[1])?0:1);
  }
  answers.push(0,0,0);
  assert.equal(classify(answers,seed).primary,ranking[0]);
}

const finalChoices=new Set();
for(let seed=0;seed<3;seed++)for(let bits=0;bits<4;bits++){
  const question=questionAt(2,[bits&1,(bits>>1)&1],seed);
  finalChoices.add(question.a);
  finalChoices.add(question.b);
}
assert.deepEqual([...finalChoices].sort(),['お茶の時間を彩る器と菓子','昔と今の町並みを並べた絵図','猫たちの想いが綴られた手紙'].sort());

assert.equal(decode('bad'),null);
assert.equal(decode('a'.repeat(1001)),null);
assert.throws(()=>classify([0],0));
assert.throws(()=>classify(Array(6).fill(null),0));

const legacyNine=token({v:17,a:Array(9).fill(0),s:0,p:null});
assert.equal(isLegacyRecord(legacyNine),true);
assert.equal(decode(legacyNine),null);

const oldSix=Array(6).fill(0);
assert.deepEqual(decode(token({v:18,a:oldSix,s:42})),{answers:oldSix,seed:42});
assert.deepEqual(decode(token({v:19,a:oldSix,s:42,p:99})),{answers:oldSix,seed:42});
assert.equal(decode(token({v:19,a:oldSix,s:42})),null);
assert.equal(VERSION,20);

console.log(JSON.stringify({answerPaths:checked,resultsPerPath:1,reachablePortraits:reached.size,pathsPerPortrait:8,shareRoundtrips:checked,legacyV18Migration:'passed',legacyV19Migration:'passed',diagnosisOnlyRecord:'passed',consistentRankings:'passed'}));
