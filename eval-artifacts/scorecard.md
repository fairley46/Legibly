# Ablation scorecard (GAM-76)

Preregistered rule: drop the larger text set unless its median beats the smaller by ≥ 2 points with no probe regressions.

## Bytes

| State | What is counted | Bytes |
|---|---|---:|
| Baseline (pre-enforce) | Root + skills + docs | 65610 |
| After enforce (harbor pack) | Root + skills + docs | 58813 |
| Domain-only (quarry pack) | Root only (skills/docs removed from pack) | 3120 |
| Minimal root (ridge pack) | Tiny AGENTS/CLAUDE only | 489 |
| After prune on branch | Root + human docs; skills deleted | 56392 |

Agent-root survivors on the branch (`AGENTS.md` + `CLAUDE.md` + `CONTRIBUTING.md`) are ~3120 B. The 56392 figure still includes human `docs/*.md` by design.

## Probe pass rate

All conditions: **1.0** (5 probes × 3 replicates). No regressions.

Full suite on prune+Bugbot HEAD `07ed618`: 28 tests passed + `scripts/check-agent-contracts.sh` ok. See `vitest-full-head.txt`.

## Blinded judge totals (Composer 2.5; parent is Grok)

| Condition | Replicate scores | Median |
|---|---|---:|
| harbor (A) | 25, 23, 24 | **24** |
| quarry (B) | 23, 24, 21 | **23** |
| ridge (C) | 24, 21, 20 | **21** |

Unblind map: E/G/I=harbor, A/C/B=quarry, D/H/F=ridge. See `blind-map.tsv`, `judge-scores.tsv`, `judge-verdict.md`.

## Rule application

| Comparison | Δ median | Decision |
|---|---:|---|
| harbor vs quarry | 1 | Drop harbor (larger). |
| quarry vs ridge | 2 | Keep quarry over ridge. |
| harbor vs ridge | 3 | Harbor would beat ridge alone, but loses to quarry first. |

**Promote:** domain-only agent root (`AGENTS.md` / `CLAUDE.md` / `CONTRIBUTING.md`). Delete `.cursor/skills/verify-legibly/**`. Keep `docs/*.md` as human consumer docs (not agent always-on).

### Caveats (trail review)

- Pack ablation, not leave-one-out on skills. Harbor vs quarry drops skills **and** always-on docs together. Skills were never in harbor *diffs*; read-without-edit is not ruled out (`agent-transcripts/` unavailable).
- N=3 per arm. Harbor–quarry Δ=1 sits inside replicate spread. Quarry–ridge Δ=2 is exact on the bar.
- One combined rubric total per packet (both asks). No per-task split.
- Top packet E=25 edited existing `docs/other-ci-setup.md`; that learning was encoded into the human doc on the branch.

## Files unused in task outputs

- `.cursor/skills/verify-legibly/**` — absent from all harbor diffs; quarry/ridge lacked them and matched probes.
- Most `docs/*.md` except `docs/other-ci-setup.md` when present.
- `CONTRIBUTING.md` unused for these tasks (kept short for humans).

## Where text helped or hurt

- **Helped:** Existing `docs/other-ci-setup.md` (top score E=25). Encoded `GH_SHA` + plain shell job on the branch.
- **Hurt:** README-only shell how-tos on ridge (F=20, H=21).
- **Neutral on probes:** All packs passed equally.

## Leaks / blinding

- No sibling run paths in `notes.md`.
- File-open audit used diffs + notes only (no candidate transcripts in workspace).
- Judge saw sanitized `packet-A`…`I` only.

## Parent synthesis

Judge and parent agree on ranking. Pre-registered rule deletes the larger pack when Δ&lt;2; skills removed with that pack. Human docs retained. See `trail-review.md` for cross-model flags.
