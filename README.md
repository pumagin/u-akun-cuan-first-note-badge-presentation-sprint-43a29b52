# FIRST NOTE Badge Presentation Sprint

[![make.fun](https://make.fun/badge/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52.svg)](https://make.fun/c/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52)
[![Rank](https://make.fun/badge/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52/pumagin/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52/rank.svg)](https://make.fun/c/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52)
[![Reward](https://make.fun/badge/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52/pumagin/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52/reward.svg)](https://make.fun/c/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52)

Entry for the [FIRST NOTE Badge Presentation Sprint](https://make.fun/c/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52) on make.fun.

## What it does

`main.ts` renders the FIRST NOTE stamp from the Detail Passport section of the
SYMPHONY Prelude profile as a clean 1024×1024 PNG (`/output/entry.png`), using
only the Node standard library — its own tiny bitmap font and its own PNG
encoder, no dependencies and no network.

The stamp shows, all verified on-chain:

- **Name:** ginmoney.ai (Binance Agent ID)
- **Prelude Pass:** #830
- **Badge:** FIRST NOTE, token #537, earned by checking in once on Soundcheck
  (BNB Chain, check-in tx `0x9ad21d89…b3f2`, block 137581157)
- **Personal 8-note melody:** C4 (1) · C4 (1) · G5 (1) · E5 (1) · G5 (1) ·
  E4 (1) · A5 (½) · E4 (½), drawn on a five-line staff with each note's
  pitch, name and duration labelled.

## Run

```sh
node main.ts
# writes out/entry.png (1024x1024, well under 1 MiB)
```

`MAKEFUN_OUTPUT_DIR` is honoured: unset → `<repo>/out`, absolute → used
as-is, relative → resolved against the repo root. The output directory is
never deleted.

## License

MIT — see [LICENSE](LICENSE).

---
Referral: `z9221bm1`
