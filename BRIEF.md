# Voyager 2 | Single-file research brief

How can a system discover useful configurations when testing changes the capabilities being tested?

This snapshot contains the model, selected numerical evidence, limits and open work. No execution or other files are needed to review it. State fingerprint e7437987b857415c.

Repository interface: an objective selects records using word overlap, curated phrases and optional local votes. Explicit IDs override ranking. Required assumptions and limits travel with findings or the request fails its byte budget. Votes affect retrieval only. Routing tests cover selected examples. Performance on unseen tasks is unknown.

## S01 | exploratory_synthetic

Units: expected successes, including practice. Charged: practice opportunities. Unpriced: planning, communication, storage.

Two operators A/B can use tools 1/2. Allocate practice before a forced swap. Maximize expected total successes by enumerating the finite decision tree. Direct practice improves the practiced pair. In the operator world, partial or full benefit also travels to the same operator's other tool. In the tool world it travels to the same tool's other operator. In the pair-only world nothing travels. Indirect benefits do not propagate further. Each outcome is a conditionally independent Bernoulli draw.

B2 practices both previously unused components and covers whichever side A1 missed when transfer is full. Observing B2 alone cannot distinguish the worlds. A2 or B1 can reveal the rule probabilistically. Only the repeated experiment shares a hidden rule across groups. These calculations come from a centralized planner in a toy model. They do not measure real systems, LLM performance or general discovery ability.

- M01 | A1 practiced. A fresh pair succeeds with probability .2, practiced .9. A practice job scores before improving the pair even on failure. Then A2 and B1 each do H frozen jobs. Defaults H=3, full transfer via operator/tool/pair only with probabilities .45/.45/.10.
- M02 | Fresh groups share one rule. Only practice outcomes arrive before later allocations. Skills stay local. The planner knows the prior.

byFirst order A1,A2,B1,B2. greedy optimizes practice alone, myopic the current group, commit alternates probes then commits with best k, oracle knows the rule.

q = prior probability of pair-only transfer · H = frozen jobs per deployed pair · slots = practice jobs per group · t = fraction of the performance gap closed by indirect transfer · share = operator fraction conditional on transfer · n = fresh groups sharing one rule

### S01.1 | one group, one practice slot, default prior and full transfer

B2 maximizes total output despite the lowest immediate return. Its practice outcome carries zero information about the rule. B2 loses under weaker transfer or a skewed prior. With H=3 and equal operator/tool odds conditional on transfer, it wins outright iff t(1-q) > 0.75.

Requires M01. Evidence /cases/0 · Controls /cases/2, /cases/3

### S01.2 | two practice slots, default parameters

Direct rehearsal matches the informed planner. The grid is finite. No feedback gain in these cases is not a general impossibility result.

Requires M01. Evidence /cases/1, /summary

### S01.3 | one practice slot per fresh group, common hidden rule, deployment feedback withheld, 1 to 12 groups

The first informative choice becomes optimal at five groups. Independent redraws eliminate the benefit of carrying evidence across groups. This follows analytically and is not a simulated result.

Requires M01, M02. Evidence /repeat/3, /repeat/4, /afterA2, /repeat/11

### S01.4 | one group, 1 to 3 slots, 600 grid settings per slot count

Practice feedback never beat the best fixed schedule on this grid. Finite grid only. Repeated groups share information across decisions.

Requires M01. Evidence /summary

### Selected output from results.json

```json
{"/cases/0":{"q":0.1,"H":3,"slots":1,"t":1,"share":0.5,"first":["B2"],"byFirst":[3.99,4.76,4.76,5.18],"greedy":3.99,"fixed":5.18,"adaptive":5.18,"oracle":5.39},"/cases/2":{"q":0.1,"H":3,"slots":1,"t":0.8,"share":0.5,"first":["A2","B1"],"byFirst":[3.612,4.508,4.508,4.424],"greedy":3.612,"fixed":4.508,"adaptive":4.508,"oracle":5.012},"/cases/3":{"q":0.1,"H":3,"slots":1,"t":1,"share":0.9,"first":["B1"],"byFirst":[3.99,4.256,5.264,5.18],"greedy":3.99,"fixed":5.264,"adaptive":5.264,"oracle":5.39},"/cases/1":{"q":0.1,"H":3,"slots":2,"t":1,"share":0.5,"first":["A2","B1"],"byFirst":[6.08,6.43,6.43,6.22],"greedy":4.89,"fixed":6.43,"adaptive":6.43,"oracle":6.43},"/summary":[{"slots":1,"cases":600,"uniqueB2":36,"feedbackWins":0},{"slots":2,"cases":600,"uniqueB2":0,"feedbackWins":0},{"slots":3,"cases":600,"uniqueB2":0,"feedbackWins":0}],"/repeat/3":{"n":4,"first":["B2"],"myopic":20.72,"bestK":0,"commit":20.72,"optimal":20.72,"oracle":21.56},"/repeat/4":{"n":5,"first":["A2","B1"],"myopic":25.9,"bestK":0,"commit":25.9,"optimal":25.98862,"oracle":26.95},"/afterA2":[{"success":true,"next":["B2"]},{"success":false,"next":["A2"]}],"/repeat/11":{"n":12,"first":["A2","B1"],"myopic":62.16,"bestK":1,"commit":62.895,"optimal":63.584342,"oracle":64.68}}
```

Reproduction: node study01.mjs · Output SHA-256: 7dc04b9eed272bdb789dba95da87ec2e1fa45daba71d885b49d6d87ec322febf

## S02 | exploratory_synthetic

Units: expected successes including practice. Charged: one practice slot. Unpriced: signal acquisition, planning, storage, communication.

Ask whether transfer follows the operator. Practice B1 for yes and A2 for no. This policy is optimal for every H ≥ 1 and t from zero to one. With H > 1 and strictly partial transfer, the operator and tool worlds have different unique best actions, so grouping them loses value. See which-bit.md for the proof.

- M03 | Use M01 with known H and t. An external answer arrives before practice without changing skills. A noisy detector says yes with probability .9 in its named world and .2 otherwise.

none uses the best fixed choice. operator, tool and pair indicate the named world. oracle knows the rule. noisy uses the same three detectors in that order.

H = jobs per deployed pair · t = fraction of indirect transfer

### S02.1 | One group, one practice slot, free binary answer before practice

At full transfer every nonconstant truthful binary question about the rule matches exact knowledge. At H=3 and t=0.8 the pair-only question captures 25% of the available gain. The operator and tool questions each capture 100%. The planner knows t. Noise breaks equivalence even at full transfer. No feasible sensor is established.

Requires M01, M03. Evidence /full, /partial · Controls /grid

### Selected output from results02.json

```json
{"/full":{"H":3,"t":1,"none":5.18,"operator":5.39,"tool":5.39,"pair":5.39,"oracle":5.39,"noisy":[5.285,5.285,5.243]},"/partial":{"H":3,"t":0.8,"none":4.508,"operator":5.012,"tool":5.012,"pair":4.634,"oracle":5.012,"noisy":[4.8608,4.8608,4.5878]},"/grid":{"settings":1010,"encodings":8080}}
```

Reproduction: node study02.mjs · Output SHA-256: 3d3fc63da90128fcddcc8f9cf24c31eb35e240e78729ee0fbf7f3321a048aad3

## Q01 | proposed_unrun

When does pooling evidence across groups cost more than it saves?

Depends on S01.3. Vary persistence of the hidden rule, feedback delay, observation cost. Compare reset each group / assume a shared rule / fixed trial count then commit / infer persistence online.
Defeat condition: No net gain over the best eligible simple policy after costs.
