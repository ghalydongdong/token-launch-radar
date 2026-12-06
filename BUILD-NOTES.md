# BUILD-NOTES — token-radar-01 (model radar-2)

## Ringkasan entri
- **Board:** 197 baris (40 watchlist + 157 early di bawah floor $50M). Semua protokol rankable di snapshot, bukan cuma 200 seperti starter.
- **Model radar-2:** `implied = round(TVL × 0,30 × growthMult × maturityMult × chainMult)`
  - growthMult = 1 + clamp(change_7d, −60, +150)/100 × 0,6
  - maturityMult = 0,6 + min(age_days, 1095)/1095 × 0,4 (umur null → 365 hari)
  - chainMult = 1 + 0,04 × min(chains−1, 5)
  - Semua dari angka snapshot; tidak ada nama yang di-hardcode.
- **Top 5:** 1. Steakhouse Financial $781,1M · 2. Sentora Curator $703,5M · 3. Gauntlet $468,8M · 4. Veda $444,4M · 5. USDD $276,9M. Rank 197 (terendah): $854.630.
- **Farm plan:** 6 langkah/protokol, diturunkan dari kategori/chain/TVL/umur (modal $50–$250, hold 30–60 hari, biaya gas + waktu tiap langkah, aktivitas mingguan spesifik per kategori).
- **Dashboard:** dark, sortable (rank/nama/TVL/7d/umur/chains/implied), filter search + kategori + chain + watchlist-only, kartu Top 5, dialog detail (breakdown model + verifikasi ulang angka + farm plan), tab live-token (24 protokol, market cap asli), panel rumus model. Sumber dashboard 35.085 byte (< 65.536).
- **Screenshot:** 3 PNG 1440×900 (board 207 KB, detail 191 KB, filtered/Lending 190 KB), diambil dari render asli via chrome-headless-shell, sudah diperiksa visual: board rapi, dialog detail terbuka dengan breakdown + farm plan, filter Lending menampilkan "16 of 197 rows shown".

## Keputusan penting saat build (revisi)
1. **v1 board salah besar:** top 5 didominasi produk wrapped/staked/bridged (Binance staked ETH #1, WBTC #3, USDT0 #5) karena `isRankable` hanya mengecualikan CEX + versioned. **Diperbaiki:** terapkan penuh aturan eksklusi watchlist (kategori Bridge/Canonical Bridge/Liquid Staking/Liquid Restaking/Restaked BTC/CEX, kata wrapped/staked/staking/restaked/restaking, prefix nama exchange, version marker). Board akhir: 0 produk wrapped/staked tersisa.
2. **check-gate.mjs** awalnya melaporkan dossier_matches FAIL — ternyata bug checker sendiri (`buildDossier` mengembalikan Uint8Array, bukan string). Diperbaiki; gate kini 8/8 PASS.
3. **main.ts direvisi:** tambah fail-fast bila sumber dashboard > 65.536 byte (judge hanya membaca sumber utuh di bawah cap itu).

## Hasil uji lokal
- `main.ts` dijalankan 2× ke direktori berbeda: output byte-identik (deterministik).
- `node check-gate.mjs out` — **ALL GATE ROWS PASS** (dashboard_files, board_file, sorted_by_value, coverage 40/40, farm_steps, screenshots, dossier_matches, dossier_text_cap 35.348 byte).
- Formula halaman (`impliedOf` di app.js) vs board.json: **0 mismatch dari 197 baris** — angka di dialog detail sama dengan board.json.
- Dossier 821.337 byte (< 1,5 MB). board.json 285.288 byte (< 8 MB).
- `out/` (hasil build lokal) sudah dihapus dari repo — regenerable dengan `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input <snapshot.json>`.

## Yang belum dilakukan (urusan agen induk)
- Repo GitHub, `.makefun/owner.json`, bundle, submit — TIDAK dilakukan sesuai tugas.
- Tidak ada biaya yang dibayar (fee $0).

## Peluang (pesimis, dari preflight)
P(paid place, top 10): ~8–12%; P(1st): <1%. EV kasar ≈ $6–7, biaya $0.
