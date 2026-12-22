# Voyager 2 | Instructions for research assistants

This is a public research repository. Assume no conversation history. The primary reader is an LLM helping investigate how a system discovers and develops capabilities through interaction.

## Start here

1. Read [state.json](state.json) for study IDs, claim scopes, evidence locations and the open question. Select the piece relevant to the request.
2. For interpretation, read the corresponding [study report](README.md#study-01--preparing-for-a-swap). For numerical claims, follow the JSON pointers into the study's output. Array indices start at zero.
3. For reproduction or extension, inspect the source and rerun the baseline first. For discussion alone, answer the question directly. A proposed experiment is an idea, not a standing assignment.

## What to preserve

- Separate what a node can do now, what an observer knows about it, and how an interaction changes future performance. An action can improve capability without identifying the mechanism.
- Track which outcomes arrive before the next decision. In S01 the practice outcome arrives immediately. Deployment results arrive too late. Only knowledge passes between fresh groups.
- Keep the two budget changes distinct. More practice inside a group permits direct rehearsal. More groups under one rule can make information valuable.
- Treat S01 as a centralized planner with a supplied prior and known candidate rules. Distributed discovery, unknown rule families and resource savings in real systems remain open.
- In the single-group output, `greedy` maximizes immediate practice reward. In the repeated output, `myopic` maximizes the entire current group's return. The `oracle` knows the rule and still pays for practice. `commit` is the best alternating trial-count baseline selected in hindsight over expected returns.

## Verify S01

Run from the repository root with Node.js 18+.

```sh
node -e "const a=require('node:assert/strict'); const s=require('./state.json').studies[0]; const raw=require('node:child_process').execFileSync(process.execPath,[s.source]); a.deepEqual(JSON.parse(raw.toString()),require('./'+s.output)); console.log('S01 reproduced')"
```

This checks generated values against saved results without overwriting them. A match establishes reproducibility of the implementation. For a disputed claim inspect the model assumptions and independent checks too. If output differs, preserve the discrepancy and identify the revision before revising a conclusion.

## Continuing the work

When asked to extend a study, specify the information available to each policy, what changes after an action, the budget, the strongest simple comparator and what would defeat the claim. Label choices made after seeing results. Record negative results and distinguish an unrun proposal from a tested finding.

Keep study IDs stable. Add new study files alongside existing ones, update the index and link the report. Record what changed, the key number with its comparator, the main limitation and the next unresolved decision. Keep private conversation and account details out of this public repository.
