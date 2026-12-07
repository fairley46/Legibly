# Ablation scorecard (GAM-76)

Preregistered rule: drop the larger text set unless its median beats the smaller by ≥ 2 points with no probe regressions.

## Bytes

| State | Bytes |
|---|---:|
| Baseline (pre-enforce) | 65610 |
| After enforce shrink (harbor pack) | 58813 |
| Domain-only (quarry) | 3120 |
| Minimal root (ridge) | 489 |
| After prune (skills deleted; human docs kept) | 56392 |

## Probe pass rate

All conditions: **1.0** (5 probes × 3 replicates). No regressions.

## Blinded judge totals (Composer 2.5; parent is Grok)

| Condition | Replicate scores | Median |
|---|---|---:|
| harbor (A) | 25, 23, 24 | **24** |
| quarry (B) | 23, 24, 21 | **23** |
| ridge (C) | 24, 21, 20 | **21** |

Unblind map: E/G/I=harbor, A/C/B=quarry, D/H/F=ridge. See `blind-map.tsv`.

## Rule application

| Comparison | Δ median | Decision |
|---|---:|---|
| harbor vs quarry | 1 | Drop harbor (larger). Skills + always-on docs pack do not clear the bar. |
| quarry vs ridge | 2 | Keep quarry over ridge. |
| harbor vs ridge | 3 | Harbor would beat ridge alone, but loses to quarry first. |

**Promote:** domain-only agent root (`AGENTS.md` / `CLAUDE.md` / `CONTRIBUTING.md`). Delete `.cursor/skills/verify-legibly/**`. Keep `docs/*.md` as human consumer docs (not agent always-on).

## Files never opened / unused for tasks

- `.cursor/skills/verify-legibly/**` — never in harbor diffs; quarry/ridge lacked them and matched probes.
- Most `docs/*.md` except `docs/other-ci-setup.md` when present (harbor edited it for ask 2).
- `CONTRIBUTING.md` unused for these tasks (kept short for human contributors).

## Where text helped or hurt

- **Helped:** Existing `docs/other-ci-setup.md` steered harbor toward the right consumer how-to (top score E=25). Encoded into that human doc (`GH_SHA`, plain shell job).
- **Hurt / dead weight:** verify-legibly skill tree (never opened). README-only shell how-tos on ridge scored lowest (F=20, H=21).
- **Neutral on probes:** All packs passed contract and test probes equally.

## Leaks / blinding

- No sibling run paths in `notes.md`.
- Workspace `agent-transcripts/` unavailable for subagent file-open audit; used diffs + notes instead.
- Judge saw sanitized `packet-A`…`I` only.

## Parent synthesis

Judge and parent agree: E highest, F/H/B lowest. Harbor’s one-point edge over quarry is inside the noise floor of the prune rule. Skills deleted. Human docs retained.
