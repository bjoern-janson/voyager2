// Node.js 18+, no dependencies. Exhaustive finite horizon, no sampling.
const arms = ["A1","A2","B1","B2"];
const sum = a => a.reduce((x,y) => x+y,0);
const dot = (a,b) => sum(a.map((x,i) => x*b[i]));
const near = (x,y) => { if (Math.abs(x-y)>1e-9 || !Number.isFinite(x+y)) throw Error([x,y]); };
const winners = xs => arms.filter((_,i) => Math.abs(xs[i]-Math.max(...xs))<1e-9);
const round = x => +x.toFixed(6);

// Worlds 0 and 1 transfer via the letter and digit respectively. World 2 is pair-only.
function rates(a, used, transfer) {
  return [0,1,2].map(w => {
    if (used.includes(a)) return .9;
    if (w<2 && used.some(b => a[w]===b[w])) return .2+.7*transfer;
    return .2;
  });
}
function solve(q,H,slots,t=1,share=.5) {
  const prior = [(1-q)*share,(1-q)*(1-share),q];
  // Unnormalized belief masses include the probability of reaching this history.
  function plan(p, used, n, feedback) {
    if (!n) return {value:H*sum(["A2","B1"].map(a => dot(p,rates(a,used,t))))};
    const values = arms.map(a => {
      const r = rates(a,used,t), next = [...used,a];
      const now = dot(p,r);
      if (!feedback) return now+plan(p,next,n-1,false).value;
      const branch = win => p.map((x,i) => x*(win?r[i]:1-r[i]));
      return now+plan(branch(true),next,n-1,true).value+plan(branch(false),next,n-1,true).value;
    });
    return {value:Math.max(...values),first:winners(values),values};
  }
  const flex = p => plan(p,["A1"],slots,true);
  const a = flex(prior), fixed = plan(prior,["A1"],slots,false);
  const oracle = dot(prior,prior.map((_,i)=>flex(prior.map((_,j)=>+(i===j))).value));
  const greedy = .9*slots + H*(.4+.7*t*(1-q));
  if (greedy>fixed.value+1e-9 || fixed.value>a.value+1e-9 || a.value>oracle+1e-9)
    throw Error("policy ordering");
  // Independent check by enumerating every fixed sequence in each world.
  function enumerate(seq) {
    if (seq.length<slots) return Math.max(...arms.map(x=>enumerate([...seq,x])));
    return dot(prior,[0,1,2].map(w=>{
      const seen = new Set(["A1"]);
      function score(x) {
        if (seen.has(x)) return .9;
        if (w===0 && (x[0]==="A" || seen.has("B1") || seen.has("B2"))) return .2+.7*t;
        if (w===1 && (x[1]==="1" || seen.has("A2") || seen.has("B2"))) return .2+.7*t;
        return .2;
      }
      let total=0;
      for (const x of seq) {total+=score(x);seen.add(x);}
      return total+H*(score("A2")+score("B1"));
    }));
  }
  near(fixed.value,enumerate([]));
  if (slots===1) {
    near(a.value,fixed.value);
    const c=t*(1-q);
    near(a.values[3]-a.values[0],.7*(H*c-1));
    near(a.values[3]-Math.max(a.values[1],a.values[2]),.7*(H*(c-1)+(H-1)*c*Math.min(share,1-share)));
  }
  return {q,H,slots,t,share,first:a.first,byFirst:a.values.map(round),greedy:round(greedy),
    fixed:round(fixed.value),adaptive:round(a.value),oracle:round(oracle)};
}
const cases = [[.1,3,1],[.1,3,2],[.1,3,1,.8],[.1,3,1,1,.9],[.5,3,1],[.1,1,1],[.1,3,1,0]];
const grid=[];
for (const q of [0,.1,.25,.5,.75,1])
 for (const H of [1,2,3,5,10])
  for (const t of [0,.5,.75,.9,1])
   for (const share of [.5,.75,.9,1])
    for (const n of [1,2,3]) grid.push(solve(q,H,n,t,share));

// Fresh 2x2 blocks, same hidden world. Only practice outcomes arrive in time.
const prior=[.45,.45,.10];
const likelihood = arms.map(a=>rates(a,["A1"],1));
const payoff = arms.map((a,i)=>prior.map((_,w)=>likelihood[i][w]+
  3*(rates("A2",["A1",a],1)[w]+rates("B1",["A1",a],1)[w])));
function repeated(N, mode) {
  const memo=new Map();
  function visit(n,c) {
    if (!n) return {value:0};
    const key=[n,...c].join(",");
    if (memo.has(key)) return memo.get(key);
    const raw=prior.map((p,w)=>c.reduce((x,k,j)=>{
      const r=likelihood[1+Math.floor(j/2)][w];
      return x*(j%2?1-r:r)**k;
    },p));
    const belief=raw.map(x=>x/sum(raw));
    const pay=payoff.map(v=>dot(v,belief));
    if (typeof mode==="number" && N-n>=mode) return {value:n*Math.max(...pay)};
    const scores=arms.map((a,i)=>{
      if (i===0 || i===3) return pay[i]+visit(n-1,c).value;
      const r=dot(likelihood[i],belief);
      const child=j=>visit(n-1,c.map((x,k)=>x+(k===j?1:0))).value;
      return pay[i]+r*child(2*i-2)+(1-r)*child(2*i-1);
    });
    let best=winners(mode==="myopic"?pay:scores);
    if (typeof mode==="number") best=[arms[1+(N-n)%2]];
    const result={value:scores[arms.indexOf(best[0])],first:best};
    memo.set(key,result);
    return result;
  }
  return visit(N,[0,0,0,0]);
}
const repeat=[];
for (let n=1;n<=12;n++) {
  const a=repeated(n,"optimal"), b=repeated(n,"myopic");
  const etc=Array.from({length:n+1},(_,k)=>repeated(n,k).value);
  if (a.value+1e-8<Math.max(...etc,b.value)||a.value>5.39*n+1e-8) throw Error("repeat bounds");
  near(b.value,5.18*n);
  repeat.push({n,first:a.first,myopic:round(b.value),bestK:etc.indexOf(Math.max(...etc)),
    commit:round(Math.max(...etc)),optimal:round(a.value),oracle:round(5.39*n)});
}
// Independent check: unnormalized recursive tree, explicit world payoffs.
// Rows A1,A2,B1,B2. Columns letter,digit,pair-only.
const utility=[[4.2,4.2,2.1],[4.2,5.6,3.5],[5.6,4.2,3.5],[5.6,5.6,1.4]];
const chance=[[.9,.9,.9],[.9,.2,.2],[.2,.9,.2],[.2,.2,.2]];
function tree(p,n) {
  if (!n) return {value:0};
  const v=utility.map((row,i)=>{
    const yes=p.map((x,j)=>x*chance[i][j]);
    return dot(row,p)+tree(yes,n-1).value+tree(p.map((x,j)=>x-yes[j]),n-1).value;
  });
  return {value:Math.max(...v),first:winners(v)};
}
for (let n=1;n<=6;n++) {
  const x=tree(prior,n);
  near(x.value,repeated(n,"optimal").value);
  if (x.first.join()!==repeat[n-1].first.join()) throw Error("decision mismatch");
}
const afterA2=[true,false].map(success=>({
  success, next:tree(prior.map((x,w)=>x*(success?chance[1][w]:1-chance[1][w])),4).first
}));
const summary = [1,2,3].map(slots=>{
  const rows=grid.filter(x=>x.slots===slots);
  return {slots,cases:rows.length,uniqueB2:rows.filter(x=>x.first.join()==="B2").length,
    feedbackWins:rows.filter(x=>x.adaptive-x.fixed>1e-5).length};
});
console.log(JSON.stringify({cases:cases.map(x=>solve(...x)),summary,repeat,afterA2},null,2));
