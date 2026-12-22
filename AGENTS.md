# Voyager 2 | LLM entry point

**Browser-only readers** · [Single-file brief](https://raw.githubusercontent.com/bjoern-janson/voyager2/main/BRIEF.md) · [GitHub view](BRIEF.md). One read covers the question, assumptions, findings, controls, limits and untested proposal. No code or extra requests required.

Public repository. No prior conversation needed. Investigate how a system can discover useful configurations when testing changes the capabilities being tested.

## Start with the objective

Run from the root with Node.js 18+ and no packages. Send the resulting JSON to the model. For a fresh session use the first command. For a specific task prefer the second.

```sh
node voyager.mjs resume
node voyager.mjs ask "when is information worth paying for?" 1800
node voyager.mjs ask "S01.1" 2400 --cold
node voyager.mjs ask "S01.2 S01.3" 4000
```

- Budget = UTF-8 bytes including LF, default 2400, minimum 128. Exit 2 returns the minimum needed if a complete core will not fit. Retry with at least that amount. No token estimate is assumed.
- Read `focus` first. `records` includes required assumptions, limits and evidence pointers. Slash keys are values copied from the study output. Extra related records may appear. Request an ID directly to pin it. For `no_match`, choose an available ID or inspect the index. Never infer absence of evidence from retrieval failure.
- If execution is unavailable, read [state.json](state.json), follow `requires` recursively and resolve evidence and controls as zero-based JSON pointers in the study output. See the [report](README.md#study-01--preparing-for-a-swap) for derivations.
- A proposed experiment is not a standing assignment. Answer discussion questions directly. Keep private context out of the public record.

## Learn from an interaction

Only record a vote when there is a concrete judgment about retrieval quality. Use the same non-sensitive objective. The ID can be a missed claim or question. A vote rates usefulness for that task, never truth.

```sh
node voyager.mjs rate "feedback example" S01.4 useful
node voyager.mjs ask "feedback example case" 1800
node voyager.mjs ask "feedback example case" 1800 --cold
node voyager.mjs rate "feedback example" S01.4 miss
```

Votes persist in ignored `.voyager/feedback.jsonl` or a private directory set by `VOYAGER_HOME`. Hashed terms are guessable. Avoid private queries in votes. An opposite vote cancels a prior vote. Cold reads ignore all votes. Changing state.json retires earlier votes. For portable improvements, add reviewed terms to `routes` and a regression example to test.mjs. Never commit the local log.

## What to preserve

- Separate what a node can do now, what an observer knows about it, and how an interaction changes future performance. An action can improve capability without identifying the mechanism.
- Track which outcomes arrive before the next decision. In S01 the practice outcome arrives immediately. Deployment results arrive too late. Only knowledge passes between fresh groups.
- Keep the two budget changes distinct. More practice inside a group permits direct rehearsal. More groups under one rule can make information valuable.
- Treat S01 as a centralized planner with a supplied prior and known candidate rules. Distributed discovery, unknown rule families and resource savings in real systems remain open.
- In the single-group output, `greedy` maximizes immediate practice reward. In the repeated output, `myopic` maximizes the entire current group's return. The `oracle` knows the rule and still pays for practice. `commit` is the best alternating trial-count baseline selected in hindsight over expected returns.

## Verify S01

Run these commands in a trusted checkout. Verification executes the study code.

```sh
node --test test.mjs
node voyager.mjs verify
```

Opening the index checks required references, cycles, evidence locations and source/output fingerprints. Verification also compares fresh study output against saved JSON without rewriting it. A match does not establish scientific validity. Review disputed calculations separately.

## Continuing the work

When asked to extend a study, specify the information available to each policy, what changes after an action, the budget, the strongest simple comparator and what would defeat the claim. Label choices made after seeing results. Record negative results and distinguish an unrun proposal from a tested finding.

Keep study IDs stable. Add new study files alongside existing ones, update the index and link the report. Record what changed, the key number with its comparator, the main limitation and the next unresolved decision. Keep private conversation and account details out of this public repository.

For new evidence, add the source, output and SHA-256 fingerprints to the study. Use globally unique IDs like M03, S02.1 or Q02. Keep essential context in `requires`, optional neighbors in `related`, retrieval hints in `tags` or `routes`, and the default frontier in `interface.resume`. Keep assumptions small enough to fit with the claim. Update the index and evidence together. Run both checks and inspect a cold packet.

## Maintain the browser snapshot

After editing state or evidence, run `node voyager.mjs brief > BRIEF.md`, then `node --test test.mjs` and `node voyager.mjs verify`. Commit the generated snapshot with its sources. Keep study-specific explanations in the study's `brief` field. Review that prose against the experiment when assumptions change. The generator includes all indexed claims, limits, controls and questions, and copies each referenced result once. It ignores feedback. With no Node access, use the published snapshot directly.
