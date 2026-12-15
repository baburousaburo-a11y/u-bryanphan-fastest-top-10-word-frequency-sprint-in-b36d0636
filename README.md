# u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/baburousaburo-a11y/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/baburousaburo-a11y/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/reward.svg)

Fast Node top-10 word frequency: single byte scan with FNV-1a hashing into a custom open-addressing table (no per-token string allocation), then partial top-10 selection ordered by count descending, word ascending.

Run: `node main.ts` — reads the single `/input/<id>.in`, writes `/output/<id>.out` (`MAKEFUN_INPUT_DIR`/`MAKEFUN_OUTPUT_DIR` override the dirs); with no input file it reads stdin and writes stdout.
