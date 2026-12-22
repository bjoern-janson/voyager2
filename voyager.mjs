import {readFileSync, mkdirSync, appendFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve,dirname,join} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const home=dirname(fileURLToPath(import.meta.url));
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=x=>JSON.stringify(x)+'\n';
const bytes=x=>Buffer.byteLength(json(x));
const terms=s=>[...new Set(s.toLowerCase().match(/[\p{L}\d]+/gu)??[])]
  .filter(w=>!('i the a an is are to of at for do when does and it in on how what why that with if can did which by we this where be than should'.split(' ').includes(w)));
function check(ok,msg){if(!ok) throw Error(msg)}
function point(obj,p){
  check(typeof p==='string' && p.startsWith('/'),'invalid pointer');
  for(const key of p.slice(1).split('/')){
    const k=key.replaceAll('~1','/').replaceAll('~0','~');
    check(obj!=null && Object.hasOwn(obj,k),'missing evidence '+p);
    obj=obj[k];
  }
  return obj;
}

export function open(root=home,dir=process.env.VOYAGER_HOME||join(root,'.voyager')){
  const read=p=>readFileSync(join(root,p),'utf8');
  const raw=read('state.json'), state=JSON.parse(raw);
  check(state.schema_version===2,'unknown state schema');
  const nodes=new Map(),outputs=new Map(), file=join(dir,'feedback.jsonl');
  function add(row,kind,study){
    check(/^[A-Z]\d+(\.\d+)?$/.test(row.id)&&!nodes.has(row.id),'invalid or duplicate ID '+row.id);
    nodes.set(row.id,{...row,kind,study});
  }
  for(const s of state.studies){
    add(s,'study');
    for(const k of ['source','output']){
      check(/^[\w.-]+$/.test(s[k])&&sha(read(s[k]))===s.sha256[k],'stale '+s.id+' '+k);
    }
    const data=JSON.parse(read(s.output));
    outputs.set(s.id,data);
    for(const a of s.assumptions) add(a,'assumption',s);
    for(const c of s.claims){
      check(c.claim&&c.limit&&c.scope&&c.evidence?.length&&c.requires?.length,'incomplete claim '+c.id);
      for(const p of [...c.evidence,...c.controls??[]]) point(data,p);
      add(c,'claim',s);
    }
  }
  for(const q of state.frontier){
    check(q.question&&q.status&&q.defeat,'incomplete frontier '+q.id);
    add(q,'question');
  }
  function get(id){check(nodes.has(id),'unknown ID '+id);return nodes.get(id)}
  function closure(id,out=new Set(),path=new Set()){
    check(!path.has(id),'cycle at '+id);
    if(out.has(id))return out;
    path.add(id);
    for(const d of get(id).requires??[]) closure(d,out,path);
    path.delete(id);out.add(id);return out;
  }
  for(const n of nodes.values()){
    closure(n.id);
    for(const r of n.related??[]) get(r);
  }
  state.interface.resume.forEach(get);
  for(const {target,terms} of state.routes){
    get(target);
    check(terms.length&&terms.every(x=>typeof x==='string'&&x.trim()),'invalid route');
  }
  const version=sha(raw).slice(0,16);
  const candidates=[...nodes.values()].filter(x=>['claim','question'].includes(x.kind));
  const vocab=new Map(candidates.map(x=>[x.id,terms([x.tags,x.claim,x.scope,x.question,x.limit].join(' '))]));
  const features=q=>terms(q).map(w=>sha(w).slice(0,16));
  function learn(q,id,vote){
    check(['claim','question'].includes(get(id).kind),'rate a claim or question');
    check(['useful','miss'].includes(vote),'expected useful or miss');
    const keys=features(q);
    check(keys.length>0,'empty objective');
    mkdirSync(dir,{recursive:true});
    appendFileSync(file,json({version,keys,id,vote}),{mode:0o600});
    return {saved:id,vote,version};
  }
  function history(){
    let data;
    try{data=readFileSync(file,'utf8')}catch(e){if(e.code==='ENOENT')return [];throw e}
    return data.trim().split('\n').filter(Boolean).map(s=>JSON.parse(s)).filter(x=>x.version===version);
  }
  function rank(q,cold){
    const words=terms(q), keys=features(q), past=cold?[]:history();
    const pins=[...new Set(q.toUpperCase().match(/\b[A-Z]\d+(?:\.\d+)?\b/g)??[])];
    // Actions A1, A2, B1 and B2 are also valid search words.
    const ids=pins.filter(id=>!['A1','A2','B1','B2'].includes(id));
    ids.forEach(get);
    if(q.trim().toLowerCase()==='resume')ids.push(...state.interface.resume);
    const normalized=' '+q.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ';
    const hits=state.routes.filter(r=>r.terms.some(t=>normalized.includes(' '+t.toLowerCase()+' '))).map(r=>r.target);
    if(!ids.length && hits.length===1 && get(hits[0]).kind==='study') ids.push(hits[0]);
    const scores=candidates.map(({id})=>{
      const matches=words.filter(w=>vocab.get(id).includes(w));
      const lexical=matches.reduce((v,w)=>v+1/[...vocab.values()].filter(a=>a.includes(w)).length,0);
      let bonus=0;
      for(const event of past.filter(x=>x.id===id)){
        const overlap=keys.filter(k=>event.keys.includes(k)).length;
        if(overlap)bonus+=(event.vote==='useful'?1:-1)*overlap/(keys.length+event.keys.length-overlap);
      }
      return {id,matches,score:lexical+(hits.includes(id)?2:0)+Math.max(-1.25,Math.min(1.25,bonus*1.25))};
    }).filter(x=>x.matches.length||x.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
    return {ids,scores};
  }
  function compact(n){
    if(n.kind==='study')return {status:n.status,report:n.report,verify:state.interface.verify,output:n.output,claims:n.claims.map(x=>x.id),run:n.run};
    if(n.kind==='assumption')return {assumption:n.text};
    if(n.kind==='question')return {status:n.status,question:n.question,defeat:n.defeat,protocol:n.protocol};
    return {status:n.study.status,scope:n.scope,claim:n.claim,limit:n.limit,
      evidence:n.evidence.map(p=>n.study.output+'#'+p),controls:n.controls?.map(p=>n.study.output+'#'+p)};
  }
  function ask(q,budget=2400,cold=false){
    check(Number.isSafeInteger(budget)&&budget>=128,'budget must be integer >=128 bytes');
    check(q.trim(),'empty objective');
    const {ids,scores}=rank(q,cold);
    const focus=ids.length?ids:scores.slice(0,1).map(x=>x.id);
    if(!focus.length){
      const fallback={status:'no_match',available:candidates.map(x=>x.id)};
      return bytes(fallback)<=budget?fallback:{status:'no_match'};
    }
    const packet={version,focus,records:{}};
    function insert(id){
      for(const d of closure(id)){
        if(packet.records[d])continue;
        const n=get(d);
        packet.records[d]=compact(n);
        if(n.study){
          const s=n.study;
          packet.studies??={};
          packet.studies[s.id]={units:s.units,unpriced:s.costs_excluded,run:s.run};
        }
      }
    }
    focus.forEach(insert);
    if(bytes(packet)>budget)return {status:'budget_too_small',need:bytes(packet)};
    function optional(obj,key,value){
      obj[key]=value;
      if(bytes(packet)>budget)delete obj[key];
    }
    function expand(id){
      const n=get(id), record=packet.records[id];
      if(n.kind==='question')optional(record,'design',{vary:n.vary,compare:n.compare});
      if(n.kind!=='claim')return;
      const data=outputs.get(n.study.id);
      for(const p of [...n.evidence,...n.controls??[]])optional(record,p,point(data,p));

    }
    Object.keys(packet.records).reverse().forEach(expand);
    for(const [id,s] of Object.entries(packet.studies??{})) optional(s,'legend',get(id).legend);
    const neighbors=focus.flatMap(id=>get(id).related??[]);
    const more=[...new Set([...scores.map(x=>x.id),...neighbors])].filter(id=>!packet.records[id]);
    for(const id of more){
      const prior=structuredClone(packet);
      insert(id);
      if(bytes(packet)>budget){
        packet.records=prior.records;
        if(prior.studies)packet.studies=prior.studies;else delete packet.studies;
      }else expand(id);
    }
    optional(packet,'follow',more.filter(id=>!packet.records[id]));

    return packet;
  }
  // Static, deterministic and independent of the local feedback log.
  function brief(){
    const lines=['# Voyager 2 | Single-file research brief','',
      state.question,'',
      'This snapshot contains the model, selected numerical evidence, limits and open work. No execution or other files are needed to review it. State fingerprint '+version+'.',''];
    lines.push('Repository interface: an objective selects records using word overlap, curated phrases and optional local votes. Explicit IDs override ranking. Required assumptions and limits travel with findings or the request fails its byte budget. Votes affect retrieval only. Routing tests cover selected examples. Performance on unseen tasks is unknown.','');
    for(const s of state.studies){
      const data=outputs.get(s.id);
      lines.push('## '+s.id+' | '+s.status,'',
        'Units: '+s.units+'. Charged: '+s.costs_charged.join(', ')+'. Unpriced: '+s.costs_excluded.join(', ')+'.','');
      if(s.brief)lines.push(s.brief,'');
      for(const a of s.assumptions)lines.push('- '+a.id+' | '+a.text);
      lines.push('',s.legend,'',Object.entries(s.parameters).map(([k,v])=>k+' = '+v).join(' · '),'');
      const refs=new Set();
      for(const c of s.claims){
        const paths=[...c.evidence,...c.controls??[]];
        paths.forEach(p=>refs.add(p));
        lines.push('### '+c.id+' | '+c.scope,'',c.claim+' '+c.limit,'',
          'Requires '+c.requires.join(', ')+'. Evidence '+c.evidence.join(', ')+
          (c.controls?.length?' · Controls '+c.controls.join(', '):''),'');
      }
      lines.push('### Selected output from '+s.output,'','```json',
        JSON.stringify(Object.fromEntries([...refs].map(p=>[p,point(data,p)])),null,0),
        '```','','Reproduction: '+s.run+' · Output SHA-256: '+s.sha256.output,'');
    }
    for(const q of state.frontier)lines.push('## '+q.id+' | '+q.status,'',q.question,'',
      'Depends on '+q.requires.join(', ')+'. Vary '+q.vary.join(', ')+'. Compare '+q.compare.join(' / ')+'.',
      'Defeat condition: '+q.defeat,'');
    return lines.join('\n');
  }
  function verify(){
    check(read('BRIEF.md').replaceAll('\r\n','\n')===brief(),'stale BRIEF.md');
    for(const s of state.studies){
      check(s.source.endsWith('.mjs'),'unsupported executable');
      const actual=execFileSync(process.execPath,[join(root,s.source)],{cwd:root,timeout:120000});
      assert.deepStrictEqual(JSON.parse(actual.toString()),outputs.get(s.id));
    }
    return {verified:state.studies.map(x=>x.id),version,nodes:nodes.size};
  }
  return {ask,learn,brief,verify};
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const [cmd='resume',...args]=process.argv.slice(2);
    const v=open();
    let result;
    if(cmd==='brief')result=v.brief();
    else if(cmd==='verify')result=v.verify();
    else if(cmd==='rate')result=v.learn(...args);
    else if(cmd==='resume')result=v.ask('resume',Number(args[0]??2400));
    else if(cmd==='ask')result=v.ask(args[0]??'',Number(args[1]??2400),args[2]==='--cold');
    else throw Error('resume [bytes] | ask "objective" [bytes] [--cold] | rate "objective" ID useful|miss | brief | verify');
    process.stdout.write(cmd==='brief'?result:json(result));
    if(result.status==='budget_too_small')process.exitCode=2;
  }catch(e){console.error(json({error:e.message.slice(0,300)}));process.exitCode=1}
}
