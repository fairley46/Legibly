# GAM-76 audit trail review (Composer cross-model)

Reviewer: Composer (parent: Grok). Sources: `.audit/gam-76-no-prose.tsv`, `eval-artifacts/scorecard.md`, `eval-artifacts/PREREGISTER.md`, supporting artifacts.

## Flags

- **Weak evidence — “skills never opened”:** Inferred only from skills absent in `eval-artifacts/diffs/`; scorecard admits `agent-transcripts/` was unavailable. Read-without-edit is not ruled out.
- **Weak evidence — skill prune attribution:** Harbor vs quarry compares the whole harbor pack (shrunk root + skills + in-context docs), not skills alone. Δ median = 1 does not isolate verify-legibly as the loser.
- **Weak evidence — start decision:** TSV cites Linear GAM-76 only; no artifact link or scope sign-off in the trail.
- **Verification claimed without proof — enforce “tests green”:** Trail points at tests/script; `eval-artifacts/vitest-contract-pass.txt` covers one Vitest file at 12:49Z, not a logged full `npm test` on the final prune commit (`46839ab`).
- **Verification claimed without proof — ablation CI:** Row `12:50:35Z` says “waiting CI + candidates”; no later TSV row records CI green or candidate completion before prune.
- **Verification claimed without proof — blind judge:** Scorecard names “Composer 2.5” but `judge-scores.tsv` has no judge run id / model provenance; parent “synthesis” aligns with the same scorecard (not a second blind pass).
- **Risky — low-N subjective prune:** Three replicates per arm; harbor 24 vs quarry 23 (Δ=1) within replicate spread (ridge 20–24). Rule applied correctly but power is thin for deleting production skills.
- **Risky — promotion vs best outcome:** Highest packet **E=25** is harbor-r1 editing existing `docs/other-ci-setup.md`; promoted policy is quarry-style root with human docs kept but not always-on—quality upside from harbor context is not re-validated under the shipped layout.
- **Risky — borderline quarry vs ridge:** Δ median = 2 exactly (23 vs 21); one rubric point would flip “keep quarry over ridge.”
- **Gap — task design vs scoring:** PREREGISTER lists two tasks and “3 replicates per condition per task”; only nine runs and one five-criterion total per packet—no per-task scores, so a weak shell-ci path can hide behind a strong Vitest path (or vice versa).
- **Gap — bytes table misread:** “After prune 56392” counts repo text including human `docs/*`; quarry “3120” is agent-root-only. Skim reads as failed shrink; root on branch is ~3120 B while docs remain by design.
- **Gap — trail completeness:** No TSV row between “awaiting composer-2.5 blinded judge scores” and prune; judge completion is implied only via `scorecard.md`.
- **Gap — internal audit drift:** `.audit/inventory-root-summary.md` still says GitLab/Bitbucket commit-back are unchecked; `scripts/check-agent-contracts.sh` on branch greps all three CI YAMLs.

## Strong / consistent

- Medians in scorecard match `judge-scores.tsv` + `blind-map.tsv`.
- `probe-summary.tsv`: all nine runs pass all five probes (1.0).
- `PREREGISTER.md` timestamp (`fa5cedf`, 12:49:57Z) precedes ablation launch (12:50:35Z) and PR #6 open (12:50:05Z).
- Post-prune root byte total (~3120 B) matches quarry promotion intent; skill tree removed from repo.