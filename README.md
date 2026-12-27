# Voyager 2

**Browser-only readers** · [Single-file brief](https://raw.githubusercontent.com/bjoern-janson/voyager2/main/BRIEF.md) · [GitHub view](BRIEF.md). One read covers the question, assumptions, findings, controls, limits and untested proposal. No code or extra requests required.

**How can a system find out what its parts can do together when the act of testing them changes what they can do?**

A successful pairing can conceal where a capability lives. It might travel with either participant or belong to the relationship. Even a perfect record of that pairing can leave the alternatives unresolved. The practical question is when resolving them would change the next allocation enough to pay for the experiment.

## LLM interface

```sh
node voyager.mjs resume
node voyager.mjs ask "what would disprove B2?" 1800
node voyager.mjs ask "why switch at five groups?" 1800
node voyager.mjs ask "what if the rule changes?" 2400
```

Pass one objective and a UTF-8 byte budget. The compiler selects a focus, brings along its dependencies, then packs evidence, controls and related records as space allows. It refuses to truncate the required core. It emits JSON without calling a model or network service. Explicit IDs override ranking.

[Agent workflow](AGENTS.md) · [Knowledge graph](state.json) · [Compiler](voyager.mjs) · [Routing and integrity tests](test.mjs) · [Planner](study01.mjs) · [Evidence](results.json)

**Retrieval model.** Distinct matching words contribute the reciprocal of the number of matching candidates. Curated phrase matches add two. Local votes add signed word-set Jaccard similarity scaled by 1.25, capped in total at ±1.25 per candidate. This ranks relevance only. Feedback is optional and local. The tests exercise chosen examples and failure handling, without estimating quality on unseen objectives. The compiler reads all indexed artifacts locally, so the byte limit controls model input, not disk reads.

**Current boundary.** S01 separates preparing a configuration from learning how it works. The value of learning depends on having later decisions that can use the evidence. Q01 asks how far that evidence travels when the mechanism changes between groups.

## When experience changes what gets experienced next

Conceptual note from bjarki · 2026-12-25 · Untested extension

A burn from a hot stove might leave several traces at once. Someone may remember the event, anticipate pain and begin to notice the stove’s color or shape on unfamiliar appliances. If those cues prompt avoidance, the person may never encounter a cool surface that would challenge the association.

**Experience can change which evidence becomes available to correct it.** A learner recalibrates what it notices, acts on those cues and thereby selects its next experiences. Two learners in the same kitchen can end up with different evidence about which surfaces are dangerous.

In S01, practice changes capability even when the job fails. The outcome can also change the planner’s next choice. The model fixes which cues the planner can observe and how it interprets them. What happens if an outcome can change those too?

One way to separate these effects would be to give two simulated learners the same initial experience, then let one choose encounters while the other receives a balanced sample. Vary color and shape independently of heat. With equal encounter budgets, test both on the same unfamiliar combinations. Does avoidance reduce immediate harm while preserving a mistaken association with a harmless cue?

**[Study 02 · Which bit is worth keeping?](which-bit.md)** With one free answer before practice, all three binary questions recover the full value of knowing the rule at full transfer. At 80% transfer, asking whether any benefit travels recovers 25% of that gain. Asking whether it follows the operator recovers 100%. The sensor is hypothetical. [Run the enumeration](study02.mjs) · [Results](results02.json)

## Study 01 · Preparing for a swap

Exploratory synthetic study, 2026-12-22. The originating question came from bjarki. The model, calculations and interpretation are assistant-generated. We inspected results while refining the question. No empirical or priority claim.

**Finding.** In one small system, practicing the weakest pair gives the highest expected output and conveys zero information about transfer. With a second practice opportunity, direct rehearsal eliminates the entire benefit of knowing the mechanism. With repeated fresh groups instead, the preferred first action changes at five groups. These are consequences of the specified rules.

### Four possible interactions

Think of two operators A and B and two tools 1 and 2. A1 has already practiced. A swap will require A2 and B1 to each handle three jobs. Before then, allocate **one** practice job to any pair. Every success counts equally, including practice. The six deployment jobs use a frozen configuration, as if dispatched simultaneously. No new nodes or extra practice jobs.

A fresh pair succeeds with probability 0.20. After practice it succeeds with probability 0.90, regardless of the practice outcome. The practice job itself uses the pre-practice rate. Exactly one hidden rule governs the group.

| Where practice carries over | Prior | After A1, who else benefits? | After B2, who else benefits? |
|---|---:|---|---|
| Operator | 45% | A2 | B1 |
| Tool | 45% | B1 | A2 |
| Pair alone | 10% | Neither | Neither |

Only directly practiced pairs spread benefits. By default transfer closes the full gap. Outcomes are independent conditional on the rule and practice history. The percentages are assumptions chosen for this experiment.

### One opportunity

| Practice | Expected practice successes | Expected deployment successes | Total out of 7 |
|---|---:|---:|---:|
| A1 | 0.900 | 3.090 | 3.990 |
| A2 | 0.515 | 4.245 | 4.760 |
| B1 | 0.515 | 4.245 | 4.760 |
| B2 | 0.200 | 4.980 | **5.180** |

B2 covers whichever side A1 left unprepared in both transferable worlds. Its own practice outcome has the same distribution in all three worlds. Repeating A1 also gives no information. A2 and B1 provide evidence about the mechanism, but there is no further decision in this group.

A planner told the rule gets 5.39 on average. **The maximum value of learning the rule in advance is 0.21**, even though switching from immediate output maximization to B2 is worth 1.19. Most of the gain comes from using the structure already known. The fixed schedule and the informed planner both pay for practice.

### Where the result breaks

Let H be jobs per deployed pair, t the fraction of the 0.70 gap closed by indirect transfer, q the pair-only probability, and s the operator share conditional on transfer. Write c = t(1 − q). Subtracting the expected totals gives

- B2 minus A1 = 0.70 × (Hc − 1).
- B2 minus the better direct rehearsal = 0.70 × [H(c − 1) + (H − 1)c min(s, 1 − s)].

For H = 3 and s = 0.5, B2 wins outright exactly when c > 0.75. At t = 0.8 with the original prior, direct rehearsal wins 4.508 to 4.424. Changing s alone to 0.9 at full transfer makes B1 win 5.264 to 5.18. If deployment itself teaches after the first job, later jobs become constant across choices and the comparison reduces to H = 1. The advantage disappears.

**Two practice jobs.** Rehearse A2 and B1. At full transfer, one of these jobs starts cold in each transferable world and both start cold in the pair-only world. Even an informed planner must pay at least one cold start to cover a missing operator or tool, or two to cover two missing pairs. Skipping that cost leaves at least one cold deployment job per uncovered requirement. Direct rehearsal attains the bound of 6.43 expected successes out of eight. This argument assumes H ≥ 1 and full transfer.

The [enumeration](study01.mjs) crosses six q values, five horizons, five transfer strengths and four operator shares for each of one, two and three slots. B2 was uniquely optimal first in 36/600, 0/600 and 0/600 cases respectively. Using practice feedback never improved on the best fixed schedule in that grid. Grid frequencies have no population interpretation.

### When does evidence pay?

Give each of N fresh groups one practice slot. All share the same hidden rule, with no transfer of skill between groups. All practice outcomes arrive immediately. Deployment results arrive after every allocation is locked. The planner can learn only from practice. Each policy gets 7N jobs.

| Groups | Best first practice | Maximize each group's total | Best fixed trial count then commit | Adaptive optimum | Rule known |
|---:|---|---:|---:|---:|---:|
| 1 | B2 | 5.18 | 5.18 | 5.18 | 5.39 |
| 4 | B2 | 20.72 | 20.72 | 20.72 | 21.56 |
| 5 | A2 or B1 | 25.90 | 25.90 | 25.98862 | 26.95 |
| 12 | A2 or B1 | 62.16 | 62.895 | 63.584342 | 64.68 |

The trial baseline alternates A2 and B1 for k groups, then takes the best remaining action under the updated probabilities for all later groups. We give it the best k from 0 through N in advance. It does not cover every possible fixed probe sequence.

At five groups, start with A2. After success, choose B2 next. After failure, try A2 again on the next fresh group. Failure makes it more likely that A2 needs direct practice. The key advantage is the ability to decide **whether to keep experimenting** after seeing the outcome. The five-group gain is just 0.08862 expected successes across 35 jobs. At twelve it is 1.424342 over repeating B2, or about 2.29%.

If the rule is independently redrawn for each fresh group, the posterior for the next group always resets to the prior. Feedback then has exactly zero value. If deployment outcomes arrive early, B2 can also become informative. Its informational blindness depends on what the system can observe.

### Reproduce

Run `node study01.mjs` with Node.js 18+ and compare its JSON output to [results.json](results.json). No dependencies, randomness or network access. The program enumerates outcomes using floating-point arithmetic, checks the one-slot identities and fixed schedules independently, and cross-checks the repeated planner against a separate decision tree through six groups. Values are rounded to six decimals. A failed check throws.

Only interaction slots are budgeted. Planning compute, communication and memory are unpriced. The planner is centralized and knows the possible rules and their prior. This is a deliberately small upper bound on the value of information in a specified model. It does not establish a general discovery algorithm or estimate human potential.

### Related work

- [Liemhetcharat & Veloso, Allocating Training Instances to Learning Agents that Improve Coordination for Team Formation](https://www.cs.cmu.edu/~mmv/papers/14arms-LiemhetcharatVeloso.pdf) studies limited practice for improving pairs. The question here is where improvement travels after a swap.
- [Genalti et al., Graph-Triggered Rising Bandits](https://proceedings.mlr.press/v235/genalti24a.html) models actions that advance other actions. The three worlds above induce three possible transfer graphs, with direct practice and partial transfer distinguished in the sensitivity checks.
- [Galozy & Nowaczyk, Information-gathering in latent bandits](https://doi.org/10.1016/j.knosys.2022.110099) studies actions that reveal a hidden state. Here the most informative and most productive choices can diverge.
- [Calibrating cross-training to meet demand mix variation and employee absence](https://www.sciencedirect.com/science/article/pii/S0377221715006700) gives an operational analogue for preparing alternative assignments.

### Next test

Relax the assumption that one rule persists everywhere. Compare a planner that pools evidence, one that resets, and one that learns how often rules change. Vary persistence and feedback delay independently, charge for observations, and report losses from pooling unrelated groups. Drop the claim of useful adaptation if a fixed schedule or simple trial policy matches it after costs.
