# Which bit is worth keeping?

**Liquid Wood Labs · 27 December 2026 · Study 02 · Exploratory extension of Voyager 2 S01**

A rule can be impossible to identify and still easy to act on. In this example, a single binary answer can be as valuable as the entire rule. Which question works depends on the strength of transfer.

## The physical precedent

In [Hexcore 3066](https://github.com/bjoern-janson/hexcore/blob/d41c487a34292313ca15a71100c0d4a99352a137/research/autonomous/experiments/3066-native-minimal-incompatible-late-family/README.md), four of eight docks must be left free. A job accepts any of four docks. There are 70 possible jobs. Every free layout fails on exactly one job, the one whose acceptable docks are all occupied. Every 69-job subset therefore has a safe layout, while the full family does not.

[Study 3067](https://github.com/bjoern-janson/hexcore/blob/d41c487a34292313ca15a71100c0d4a99352a137/research/autonomous/experiments/3067-native-minimum-physical-scope-before-lock/README.md) gives a constructive solution when the actual request exists before placement. Ask whether dock 1 is acceptable. If yes, leave it free. If no, occupy it. In the latter case four acceptable docks and four free ones must overlap among the remaining seven. Either answer leaves 35 jobs possible. Identifying the exact job would take seven fixed-length binary digits. A single physical answer guarantees success. The timing matters.

## A second example with different stakes

[Voyager 2](https://github.com/bjoern-janson/voyager2) starts with A1 trained. Choose one practice pairing before deploying A2 and B1 for H jobs each. Practice counts toward total successes. A trained pairing succeeds with probability 0.9, a cold pairing with 0.2. Indirect benefit closes a known fraction t of that gap through a common operator or a common tool. In the third world practice helps only the exact pairing. Prior probabilities are 0.45, 0.45 and 0.10. Deployment does not teach.

**Extension.** Before choosing practice, supply a free, truthful answer to one yes/no question about the hidden world. It cannot change anyone's skill. The planner knows t, H, the prior and the signal model. These are hypothetical signals. The original model does not supply this sensor.

With H = 3 and t = 1, the world-specific expected totals are

| World | A1 | A2 | B1 | B2 |
|---|---:|---:|---:|---:|
| Operator | 4.2 | 4.2 | **5.6** | **5.6** |
| Tool | 4.2 | **5.6** | 4.2 | **5.6** |
| Pair only | 2.1 | **3.5** | **3.5** | 1.4 |

Every two rows share a best action. All three have none in common. Every nonconstant deterministic binary encoding splits the rows into a singleton and a pair. The planner can act optimally in each group. This proves that every such encoding earns the full-information value, and no constant encoding does. The conclusion holds for any strictly positive prior in this table.

## The result that survives weaker transfer

| Answer available | t = 1 | t = 0.8 |
|---|---:|---:|
| None | 5.180 | 4.508 |
| Does improvement travel at all? | 5.390 | 4.634 |
| Does it follow the operator? | 5.390 | 5.012 |
| Does it follow the tool? | 5.390 | 5.012 |
| Exact rule | 5.390 | 5.012 |

The operator question supports a fixed policy across the entire range. Practice B1 for yes and A2 for no. The tool question reverses those actions. At 80% transfer the broad question earns (4.634 − 4.508)/(5.012 − 4.508) = 25% of the available improvement.

**Proof.** In the operator world, B1 beats or ties A1, A2 and B2 by the following respective margins, obtained by subtracting expected practice and deployment totals.

- 0.7(H − 1)
- 0.7t(H − 1)
- 0.7H(1 − t)

All are nonnegative for H ≥ 1 and 0 ≤ t ≤ 1. Exchange A2 and B1 in the tool world. In the pair-only world A2 and B1 tie for best. For H > 1 and strictly partial transfer, the operator and tool worlds have different unique optima. Merging them necessarily loses value when both have positive probability. At t = 1 the shared optimum B2 returns. At t = 0 or H = 1 a common optimum also exists.

## What breaks when the signal is noisy?

As a separate sensitivity check, a detector answers yes 90% of the time in its designated world and 20% otherwise. The planner optimizes conditional on each reply. The pair detector tests for pair-only directly. This particular error model need not describe a real sensor.

| Detector | t = 1 | t = 0.8 |
|---|---:|---:|
| Operator or tool | 5.285 | 4.8608 |
| Pair only | 5.243 | 4.5878 |

Even full transfer no longer makes the tests equivalent. At t = 0.8 the operator detector can cost at most 0.3528 expected successes before its advantage over no signal disappears. The pair detector can cost only 0.0798. These are ceilings for additive costs. A probe that changes training must be modeled explicitly.

## Why keep this result?

[Future Sufficiency](https://github.com/bjoern-janson/future-sufficiency) asks which distinctions compression can safely discard. Here three encodings appear equally good in the original environment. Two remain sufficient under weaker transfer and one fails. A baseline-only test gives no reason to prefer the robust encodings.

A useful follow-up would require the signal to come from an available observation. Specify its timing, training effect and price. Compare against the best fixed action under the same budget. If no feasible detector pays for itself, the practical claim fails while the information bound survives.

## Verification and limits

The signal comparison and noise settings were explored after seeing S01. Run `node study02.mjs` to regenerate [the results](results02.json) or `node voyager.mjs verify` to check both studies. The [enumerator](study02.mjs) uses integer scores and probability weights until final display. It checks all eight binary encodings, including the two constants, for H from 1 through 10 and t from 0 through 1 in steps of 0.01. The proof covers intermediate t values.

The Hexcore examples were checked against pinned descriptions. Their simulations were not rerun here. Whether a real observation can deliver the signal cheaply enough remains open. No priority claim is made.
