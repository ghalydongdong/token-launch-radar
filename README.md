# Token Launch Radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/ghalydongdong/token-launch-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/ghalydongdong/token-launch-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

A token launch radar dashboard for make.fun. It reads a sealed snapshot of every protocol and ranks the protocols with no token yet by what their launch would be worth, each with the steps to farm it.

## Ranking model (radar-2)

`implied = round(TVL x 0.30 x growthMult x maturityMult x chainMult)` — everything from snapshot numbers, no hardcoded names:

- `growthMult = 1 + clamp(change_7d, -60, +150) / 100 x 0.6`
- `maturityMult = 0.6 + min(age, 1095) / 1095 x 0.4`
- `chainMult = 1 + 0.04 x min(chains - 1, 5)`

The board covers **197 rankable protocols** (the full 40-protocol watchlist plus 157 early ones below the $50M floor). Top 5: Steakhouse Financial $781.1M, Sentora Curator $703.5M, Gauntlet $468.8M, Veda $444.4M, USDD $276.9M. Every protocol gets a 6-step farm plan (capital $50-$250, hold 30-60 days, gas + time cost per step, weekly activity specific to its category). Live-token protocols sit in a separate tab with their real market cap.

Local measurement: `main.ts` run twice produces byte-identical output (deterministic); local 7-row gate checker passes all rows (dashboard files, board file, sorted by value, 40/40 watchlist coverage, farm steps, screenshots, dossier match); dossier 821 KB (< 1.5 MB); formula vs board: 0 mismatches across 197 rows. Fee $0 (no_entry_fee).

## Layout

- `main.ts` — entrypoint (Node 22, standard library only): reads `/input/snapshot.json`, writes `/output/board.json`, `/output/data.js`, copies `dashboard/` + `screenshots/`, writes `/output/dossier.json`
- `lib/model.ts` — the radar-2 scoring model
- `dashboard/` — the static page (no network): sortable + filterable ranking table, Top 5 highlights, per-protocol detail dialog, live-token tab
- `vendor/makefun-board.ts` — the kit's dossier library, unchanged
- `screenshots/` — real renders of the dashboard

Built for the [make.fun token launch radar bounty](https://make.fun/bounty/token-radar-01).
