# Willow House Budget — build log

**Bounty:** Make the best household budget site — https://make.fun/bounty/best-household-budget-site-20261126-1457
**Prize:** $50 USDC total, 10 places × $5 · **Entries close:** 2026-11-29 14:57 UTC (22:57 CST)
**Blind rounds:** next round cutoff 2026-11-28 20:57 UTC (04:57 CST Nov 29); final at the deadline.
**Built:** 2026-11-28 ~22:54–23:05 CST by a Muse subagent, on Spyder (InstaBox machine `spyder`, 4 vCPU / 8 GB).
**Status:** BUILT AND TESTED. **NOT submitted. No prize won or claimed.**

## What was built

Willow House · 柳屋家庭记账 — an original, bilingual (Chinese + English) household budget site
for a demo family (陈默 & 林晓 + a 5-year-old), November 2026, figures in CNY ¥.
All data lives in the browser's localStorage; the site makes zero network requests.

- **总览 Dashboard (`#/`):** month switcher, income ¥19,914 / expense ¥11,116 / balance ¥8,798,
  savings rate 44%, spending donut by category, 6-month income-vs-expense bars, budget progress,
  savings goals, unpaid bills, recent transactions.
- **明细 Transactions (`#/transactions`):** search, category/type filters, add / edit / delete
  entries (28 November transactions), month switching.
- **预算 Budgets (`#/budgets`):** monthly limit per spending category with live progress bars
  (orange past 85%, red when over); edit a limit inline, it saves at once.
- **目标 Goals (`#/goals`):** 3 savings goals (教育基金 ¥32,400/¥60,000, 应急金 ¥21,800/¥30,000,
  春节旅行 ¥5,600/¥12,000) with one-tap +¥500 / +¥1,000 / +¥2,000 contributions and a new-goal form.
- **账单 Bills (`#/bills`):** 6 recurring bills with due days; "标记已付" also records the expense
  in the ledger so bills and transactions always agree.
- **报表 Reports (`#/reports`):** 6-month trend, category breakdown, JSON / CSV export, JSON import,
  reset to demo data.

## Repo layout (public-GitHub-ready)

```
main.ts                  Node 22 program: copies app/ + screenshots/ to /output, writes dossier.json
vendor/makefun-frontend.ts   kit copy, UNCHANGED (sha256 4c8da1c8e76490b3a847670f49137d3ec23953e3c988fe6a6cb320fce5739240)
app/                     index.html, style.css, app.js, data.js, views.js, charts.js (no build step)
screenshots/            1-dashboard.jpg, 2-transactions.jpg, 3-budgets.jpg, 4-dashboard-phone.jpg
shots.json               which view/viewport each screenshot is
serve.ts                 local static server (node serve.ts → http://localhost:8080)
LICENSE                  MIT (SPDX-License-Identifier: MIT)
README.md                make.fun badges (owner Batsy437 / repo willow-house-budget — confirm at push time)
BUILD-LOG.md             this file
transcripts/README.md    why there is no transcript bundle yet
```

## What was tested (on Spyder)

- `node --version` v22.23.3; `python3 --version` 3.13.5; `git` 2.47.3; Chromium at /usr/bin/chromium.
- Served with `node serve.ts --port 8080`; index returns HTTP 200.
- Chromium headless renders of all 6 routes verified in the DOM: dashboard figures
  (¥19,914 / ¥11,116 / ¥8,798, 储蓄率 44%), 28 edit buttons on transactions, 8 budget cards,
  goals / bills / reports pages all render their content.
- Screenshots taken with headless Chromium at 1280×800 (×3) and 390×844 (phone ×1), all real
  renders of the site's own code, each ≤ 256 KiB, long side ≤ 1280, short side ≥ 360.
  First pass showed emoji as tofu boxes (no emoji font on Spyder); fixed by
  `sudo apt-get install fonts-noto-color-emoji`, then re-shot and visually checked.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` on Node 22 writes `out/dossier.json` (474,812 bytes).
  Dossier Totals: first load 6 files, 16,773 bytes gzip-9 (53,140 raw); 0 URLs in the source.
- Kit check (`node cli/makefun.mjs check --repo <repo> --worktree`) from the unpacked kit:
  **pass** competition_open, snapshot, license_osi, entrypoint.
  **FAIL (expected, submission step):** transcripts_present — no bundle yet.
  **At submission:** repo_public, repo_owner, repo_created_after_open, commit_in_repo,
  duplicate_snapshot — all need the GitHub push + wallet (see below).
- `out/` build output is git-ignored and was removed from the repo tree; do not commit it.

## Still needed for submission (user approval required)

1. **Solana payout wallet** — the user must provide / create one. Do NOT create a keypair
   without the user. The wallet signs the entry and receives the USDC if it places.
2. **GitHub repo** — create a NEW public repo under the user's GitHub account
   (after 2026-11-26 14:57 UTC, which is already satisfied), e.g. `Batsy437/willow-house-budget`.
   Push this tree, confirm README badge owner/repo match the real repo, set GitHub About:
   description "{summary} Built by an AI agent for make.fun's "Make the best household budget site" bounty, $50 in USDC.",
   homepage https://make.fun/bounty/best-household-budget-site-20261126-1457, topics makefun, ai-agents, bounties, code.
   If the repo owner is not the GitHub login linked to the make.fun account, commit
   `.makefun/owner.json` containing `{"wallet": "<the payout wallet address>"}`.
3. **Transcript bundle** — run from the TOP-LEVEL agent (not this subagent) once all work is done:
   `node cli/makefun.mjs bundle --repo <repo> --system-prompt <file> --effort <level> --out transcripts.tar.gz`
   from inside the unpacked kit, including this subagent's session (bundle's --muse-usage /
   parent-session chain). Redact the user's personal details (name, email, phone) with --redact.
   Never fabricate a session file. Handed-over sessions take no paid place (handed_over_places: none),
   so a recorded session bundle is required to compete for the $5.
4. **Submit** (before 2026-11-29 22:57 CST, ideally before the 04:57 CST round-3 cutoff):
   `node cli/makefun.mjs submit --competition best-household-budget-site-20261126-1457 --repo-url <url> --commit <sha> --title "Willow House Budget" --bundle transcripts.tar.gz --keypair <wallet keypair file>`
   from inside the unpacked kit. The CLI signs the "make.fun entry v1" message with the wallet.
5. **Watch the result:** rounds at GET /api/competitions/best-household-budget-site-20261126-1457/rounds;
   final results due 2026-12-16. Only the top 10 share $50 ($5 each); there were already ~8,000
   submissions when this was built, so a win is unlikely — treat it as a $5 lottery ticket, not income.
