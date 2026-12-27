import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {open} from './voyager.mjs';
const root=fileURLToPath(new URL('.',import.meta.url));
function fixture(t){
  const dir=mkdtempSync(join(tmpdir(),'voyager-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  for(const p of ['state.json','study01.mjs','results.json','study02.mjs','results02.json'])copyFileSync(join(root,p),join(dir,p));
  return dir;
}
test('routing examples, including explicit IDs and out-of-scope abstention',t=>{
  const v=open(fixture(t));
  for (const [q,want] of Object.entries({
    'which bit is worth keeping?':'S02.1',
    'why practice the weakest pair?':'S01.1','what would disprove B2?':'S01.1',
    'does a second opportunity help?':'S01.2','two practice slots':'S01.2',
    'when is information worth paying for?':'S01.3','why switch at five groups?':'S01.3',
    'where was feedback useless?':'S01.4','negative result':'S01.4',
    'resume':'Q01','what if the rule changes?':'Q01','test if past experience transfers':'Q01',
    'how do I reproduce study 1?':'S01','S01.2 despite weakest pair':'S01.2'
  })) assert.equal(v.ask(q).focus[0],want,q);
  assert.equal(v.ask('lunar geology').status,'no_match');
  assert.throws(()=>v.ask('S99'),/unknown ID/);
});
test('byte cap includes newline, preserves complete dependency closure or refuses',t=>{
  const v=open(fixture(t));
  for(const id of ['S01.1','S01.3','Q01','Q01 S01.1']){
    const min=v.ask(id,128).need;
    for(const b of [128,min-1,min,min+1,1400,2400,8000]){
      const x=v.ask(id,b);
      assert.ok(Buffer.byteLength(JSON.stringify(x)+'\n')<=b);
      if(b<min){assert.equal(x.need,min);continue;}
      assert.ok(x.records.M01);
      if(id.includes('Q01'))assert.equal(x.records.Q01.status,'proposed_unrun');
      if(id!=='S01.1')assert.ok(x.records.M02&&x.records['S01.3'].limit);
      for(const r of Object.values(x.records))if(r.claim)assert.ok(r.scope&&r.limit&&r.evidence.length);
    }
  }
  assert.throws(()=>v.ask('resume',NaN));
  assert.equal(v.ask('resume').records['S01.3']['/repeat/4'].optimal,25.98862);
  assert.equal(v.ask('S01.1').records['S01.1']['/cases/2'].t,.8);
});
test('persistent votes rerank a similar query without rewriting findings, pins or cold retrieval',t=>{
  const d=fixture(t),q='feedback example',v=open(d),next='feedback example case';
  const base=v.ask(next).focus[0],target=base==='S01.3'?'S01.4':'S01.3';
  const original=v.ask(target);
  v.learn(q,target,'useful');
  const w=open(d);
  assert.equal(w.ask(next).focus[0],target);
  assert.equal(w.ask(next,2400,true).focus[0],base);
  assert.deepEqual(w.ask(target).records[target],original.records[target]);
  assert.ok(!readFileSync(join(d,'.voyager/feedback.jsonl'),'utf8').includes('example'));
  w.learn(q,target,'miss');
  assert.equal(w.ask(next).focus[0],base);
  w.learn(q,target,'useful');
  writeFileSync(join(d,'state.json'),readFileSync(join(d,'state.json'),'utf8')+'\n');
  assert.equal(open(d).ask(next).focus[0],base);
});
test('rejects broken pointers, missing caveats, cycles and stale artifacts',t=>{
  const d=fixture(t),path=join(d,'state.json'),raw=readFileSync(path,'utf8');
  for(const [delta,error] of [[{requires:['Q01']},/cycle/],[{limit:''},/incomplete/],
    [{evidence:['/repeat/1234']},/missing/],[{requires:['M99']},/unknown/]]){
    const s=JSON.parse(raw);
    Object.assign(s.studies[0].claims[2],delta);
    writeFileSync(path,JSON.stringify(s));
    assert.throws(()=>open(d),error);
  }
  writeFileSync(path,raw);
  writeFileSync(join(d,'results.json'),'{}');
  assert.throws(()=>open(d),/stale/);
});
test('browser snapshot embeds the evidence and stays independent of feedback',t=>{
  const d=fixture(t),v=open(d),brief=v.brief();
  assert.equal(brief,readFileSync(join(root,'BRIEF.md'),'utf8'));
  const state=JSON.parse(readFileSync(join(d,'state.json'),'utf8'));
  const blocks=[...brief.matchAll(/```json\n(.*?)\n```/gs)];
  assert.equal(blocks.length,state.studies.length);
  for(const [i,s] of state.studies.entries()){
    const data=JSON.parse(readFileSync(join(d,s.output),'utf8'));
    const embedded=JSON.parse(blocks[i][1]);
    for(const a of s.assumptions)assert.ok(brief.includes(a.text));
    for(const c of s.claims){
      for(const field of [c.claim,c.scope,c.limit])assert.ok(brief.includes(field));
      for(const path of [...c.evidence,...c.controls??[]]){
        assert.deepEqual(embedded[path],path.slice(1).split('/').reduce((x,k)=>x[k],data));
      }
    }
  }
  for(const q of state.frontier)assert.ok(brief.includes(q.status)&&brief.includes(q.defeat));
  v.learn('private feedback','S01.1','miss');
  assert.equal(open(d).brief(),brief);
  writeFileSync(join(d,'BRIEF.md'),'obsolete');
  assert.throws(()=>open(d).verify(),/stale BRIEF/);
});

test('S02 agrees with S01 fixed and informed baselines',t=>{
  const d=fixture(t);
  const read=p=>JSON.parse(readFileSync(join(d,p),'utf8'));
  const {full,partial}=read('results02.json');
  for(const row of [full,partial]){
    const baseline=read('results.json').cases.find(c=>c.t===row.t && c.share===.5 && c.slots===1 && c.q===.1 && c.H===row.H);
    assert.equal(row.none,baseline.fixed);
    assert.equal(row.oracle,baseline.oracle);
  }
  assert.equal(full.pair,full.oracle);
  assert.ok(Math.abs((partial.pair-partial.none)/(partial.oracle-partial.none)-.25)<1e-10);
});
