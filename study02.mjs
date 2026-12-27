// One external bit before the single S01 practice slot. Node 18+, no packages.
import assert from 'node:assert/strict';

const arms = ['A1', 'A2', 'B1', 'B2'];
const prior = [9, 9, 2]; // operator, tool, pair-only, in twentieths
const dot = (a,b) => a.reduce((sum,x,i) => sum + x*b[i], 0);

function assess(H, percent) {
  // Scores in thousandths. Each branch uses joint masses in 1/200 units.
  function score(a,w) {
    function rate(x, trained) {
      if (trained.includes(x)) return 900;
      if (w < 2 && trained.some(y => x[w] === y[w])) return 200 + 7*percent;
      return 200;
    }
    const trained = ['A1', a];
    return rate(a,['A1']) + H*(rate('A2',trained) + rate('B1',trained));
  }
  const rows = arms.map(a => prior.map((_,w) => score(a,w)));
  const best = weights => Math.max(...rows.map(row => dot(row,weights)));
  const oracle = 10*dot(prior,prior.map((_,w) => Math.max(...rows.map(row => row[w]))));
  // Optimize separately after each answer. Likelihoods in tenths.
  function value(yes) {
    const positive = prior.map((p,w) => p*yes[w]);
    const negative = prior.map((p,w) => p*(10-yes[w]));
    return best(positive) + best(negative);
  }
  const masks = Array.from({length:8},(_,m) =>
    value(prior.map((_,w) => (m & (1<<w)) ? 10 : 0)));
  const noisy = prior.map((_,i) => value(prior.map((_,w) => w===i ? 9 : 2)));
  for (const [m,v] of masks.entries()) {
    assert.equal(v,masks[7-m]);
    assert.ok(v >= masks[0] && v <= oracle);
  }
  assert.equal(masks[1],oracle);
  assert.equal(masks[2],oracle);
  assert.equal(masks[4] < oracle,H>1 && percent>0 && percent<100);
  if (H>1 && percent===100) assert.ok(masks[0]<oracle);
  for (const v of noisy) assert.ok(v>=masks[0] && v<=oracle);
  // Fixed policy for the operator question, including ties at the endpoints.
  assert.equal(10*dot(prior,[rows[2][0],rows[1][1],rows[1][2]]),oracle);
  const scale = x => x/200000;
  return {H,t:percent/100,none:scale(masks[0]),operator:scale(masks[1]),
    tool:scale(masks[2]),pair:scale(masks[4]),oracle:scale(oracle),noisy:noisy.map(scale)};
}

let settings = 0;
for (let h=1; h<=10; h++) {
  for (let t=0; t<=100; t++) {
    assess(h,t);
    settings++;
  }
}
const full = assess(3,100), partial = assess(3,80);
assert.deepEqual(full.noisy,[5.285,5.285,5.243]);
assert.deepEqual(partial.noisy,[4.8608,4.8608,4.5878]);
assert.deepEqual([partial.none,partial.pair,partial.oracle],[4.508,4.634,5.012]);
console.log(JSON.stringify({full,partial,grid:{settings,encodings:8*settings}},null,2));
