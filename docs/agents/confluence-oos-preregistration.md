# Confluence study: out-of-sample pre-registration (two hypotheses)

Written 2026-12-08, after the in-sample study (PR #265, merged as `a0d2855`) and **before any out-of-sample (OOS) data exists in the research DB**. The time this file merges to `main` is the record that these rules came before the results.

**Run once. Report is final. No reruns, no parameter changes, no added hypotheses after seeing results.**

The only allowed rerun is after a crash that stops the run *before* it produces results. Then only the crash may be fixed: no change to logic or parameters. The fix is explained, and the user approves the rerun.

## What "looking" means

"Looking at" OOS data means any query or computation that touches OOS feature values, forward returns or labels. Row counts and min/max `bar_time` are allowed. Up to the merge of this file, the only OOS access was this check, run on 2026-12-08:

| Table | Rows from 2024-01-01 on | Last timestamp |
|---|---|---|
| `setup_features` (backfill, v1) | 0 | 2023-12-31 20:00 UTC |
| `feature_candles` 1h / 1d | 0 / 0 | 2023-12-31 23:00 / 2023-12-31 00:00 UTC |
| `external_series` (Deribit funding, Binance OI, F&G) | 0 | 2023-12-31 |

## Where every frozen number comes from

Every number below is copied from the in-sample files. None was taken from the request without checking.

- `docs/agents/confluence-study-in-sample.csv`: line 27 (`full,l_res_1w_atr,…`) and line 41 (`full,p_funding_8h,…`), columns named in the CSV header on line 9.
- `docs/agents/confluence-study-in-sample.md`: feature-bar table rows `l_res_1w_atr` and `p_funding_8h`, and the tercile table.
- `docs/agents/confluence-preregistration.md`: the 2026-11-16 rules and addendum points 2, 3, 8 and 12.
- `apps/api/src/agents/confluence/study/studyParams.ts`, `targets.ts`, `stats.ts`, `evaluate.ts`, `studyData.ts` at `a0d2855`: the code that produced those numbers.

| Value | Frozen | Source |
|---|---|---|
| H1 feature | `l_res_1w_atr` | CSV line 27; the only feature that qualified in-sample (report §1) |
| H1 in-sample IC₇d | +0.13685402263500387 | CSV line 27, `ic_7d` |
| H1 in-sample per-year IC₇d, 2019–2023 | +0.137, +0.281, +0.041, +0.160, +0.393 (5/5 positive) | CSV line 27, `year_ic_7d_*` |
| H1 cut, low / **high** | 5.198259492680183 / **11.842976685808145** | CSV line 27, `cut_low` / `cut_high` (report prints 11.8430) |
| H2 feature | `p_funding_8h` | CSV line 41. It is the funding feature with pooled IC₇d ≈ −0.074 and the same sign in all 5 years. `p_funding_avg_7d` is −0.042; `p_funding_rank_1y` is +0.001 with 1/4 years. |
| H2 in-sample IC₇d | −0.07385009989881036 | CSV line 41, `ic_7d` |
| H2 in-sample per-year IC₇d, 2019–2023 | −0.333, −0.096, −0.048, −0.180, −0.080 (5/5 negative) | CSV line 41, `year_ic_7d_*` |
| H2 cut, low / **high** | 4.455126084546645e-8 / **0.00005237302805438532** | CSV line 41, `cut_low` / `cut_high` |
| Horizon | 42 bars of 4h (7 days) | prereg JSON `targets.decisionHorizonBars` |
| Stop | 1.5 × ATR 14 (4h) | prereg JSON `targets.stopAtr`, `atrPeriod` |
| Stress costs | 10 bps fee + 10 bps slippage per side (5 + 5 × 2) | prereg JSON `feeBpsPerSide`, `slippageBpsPerSide`, `stressCostMultiplier`; `STUDY_COSTS.stress` |
| Bootstrap | moving blocks of (feature, return) pairs, block = 42 bars, 2,000 resamples | prereg JSON `significance`; addendum point 3 |
| Seed | 20261116 (the in-sample seed, used for both tests) | addendum JSON `bootstrapMethod.seed` |

## Data and window

- **Symbol and rows:** `BTC-USD`, `setup_features` rows with `feature_version = 1` and `origin = 'backfill'`. The 4h bars are the Coinbase 1h candles rolled up, loaded the same way as `studyData.ts` loads them. One decision per 4h bar, the same cadence as in-sample.
- **OOS window:** decision bars from **2024-01-01 00:00 UTC**. Window end (exclusive) is **2026-12-01 00:00 UTC**.
- **Which rows get a target:** the same rule as `holdWindowOk` in `targets.ts`. A row gets a target only if bars k+1 … k+42 are all present and consecutive, and bar k+42 closes strictly before the window end. So the last possible decision bar is **2026-11-23 16:00 UTC**. Nothing at or after 2026-12-01 is read.
- **Calendar years** use the decision bar's UTC year, as in-sample: 2024, 2025 and 2026 (partial, 2026-01-01 → 2026-11-23).
- **Sample for each hypothesis:** OOS rows with a non-null feature value and a target, as in `evaluate.ts`. NULL rows are dropped.

### The backfill does not reach the window yet

`cp_conf` stops at 2023-12-31 (see the table above). Before Stage 3, the backfill must be extended with the **same code and sources** as the in-sample backfill: Coinbase 1h/1d candles, Deribit funding, the Binance Vision OI archive and Fear & Greed. The feature code is unchanged since the in-sample rows were computed; the only later commit (`d5f34a7`) adds live-recorder functions. The proposal, **not done yet**:

```bash
# from apps/api, DATABASE_URL = postgresql://cp:cp@localhost:5435/cp_conf
pnpm agent:features:external-backfill --from 2024-01-01 --to 2026-12-01 --confirm-oos
pnpm agent:features:backfill          --from 2024-01-01 --to 2026-12-01 --confirm-oos
```

- `--from 2024-01-01` leaves every in-sample row untouched. Feature warm-up uses the stored history before that date, the same way the in-sample rows used theirs.
- Both commands print only counts, first/last time and NULL counts per column. They print no feature values, returns or labels.
- After the backfill, the only check allowed before the run is the row-count and min/max check above.
- The runner refuses to start unless `setup_features` and the 4h bars reach at least 2026-11-30 20:00 UTC (bar open), checked by count/max only.

## The hypotheses

| | H1: room to resistance helps longs | H2: crowded longs |
|---|---|---|
| Feature | `l_res_1w_atr` | `p_funding_8h` |
| Predicted IC sign | **positive** | **negative** |
| Tercile tested | high: value > 11.842976685808145 | high: value > 0.00005237302805438532 |
| Side | long | long |
| Prediction for the high tercile | long stress R **above** the base | long stress R **below** the base (longs worse) |

The high tercile follows addendum point 12: only a value strictly above the second cut is "high". A value equal to it is in the middle tercile.

## Target (reused unchanged from the in-sample study)

Addendum point 2, implemented in `targets.ts`:

- Decide at bar k's close and enter at bar k+1's open.
- **7-day return** = ln(close of bar k+42 ÷ open of bar k+1).
- **Long stress R**:
  - Stop = entry − 1.5 × ATR 14 (4h) at bar k, and 1R = 1.5 × ATR 14.
  - Bars k+1 … k+42 are walked in order. A bar that opens at or below the stop exits at its open. A low at or below the stop exits at the stop. Otherwise the exit is bar k+42's close.
  - Fills carry 10 bps slippage against the trade, and a 10 bps fee is charged on both legs' notional.
  - R = (exit fill − entry fill − fees) ÷ 1R.
- **Overlap:** labels overlap (one row every 4h, each with a 7-day label). This is handled as in-sample: every row is used, and the moving-block bootstrap with block = 42 bars accounts for the dependence. Criterion 4 counts independent windows separately.

## Primary test

- **IC** = Spearman correlation (average ranks for ties) between the feature and the 7-day return over the hypothesis's sample. This is `spearman()` in `stats.ts`.
- **One-sided bootstrap p in the predicted direction.** It uses the same resampling as `blockBootstrapP()`: moving blocks of 42 consecutive (feature, return) pairs, uniform start, with replacement, filled to n rows. There are B = 2,000 resamples from `mulberry32(20261116)`.
  - Resamples where either variable has zero variance are skipped but still count in the B + 1 denominator, as in-sample.
  - H1 (predicted positive): p = (1 + number of resampled ICs ≤ 0) ÷ (B + 1).
  - H2 (predicted negative): p = (1 + number of resampled ICs ≥ 0) ÷ (B + 1).
  - Both tests use the same seed. The generator restarts for each test, as in-sample.
- **Multiple testing:** Benjamini–Hochberg over these 2 p-values at q = 0.10, using `benjaminiHochberg()` in `stats.ts`. With p₍₁₎ ≤ p₍₂₎: adjusted p₍₂₎ = p₍₂₎, and adjusted p₍₁₎ = min(2 × p₍₁₎, p₍₂₎), capped at 1.

## PASS criteria (each hypothesis separately)

A hypothesis **PASSES only if all four hold**. Anything else is **FAIL**: no partial credit, no reinterpretation.

1. **Significance and sign:** the BH-adjusted one-sided p ≤ 0.10, **and** the pooled OOS IC has the predicted sign (H1 > 0, H2 < 0).
2. **Economic side:** the high tercile's mean long stress R is on the predicted side of the base. The base is the mean long stress R over the hypothesis's whole OOS sample (all rows with a value and a target, as in-sample `base`).
   - H1: high-tercile mean > base.
   - H2: high-tercile mean < base.
   - Equal fails.
3. **No reversal in more than 1 year:** compute the IC per calendar year (2024, 2025, 2026-partial).
   - A year is **reversed** if its IC is finite and has the strict opposite sign to the prediction (H1: IC < 0; H2: IC > 0). There is no magnitude tolerance.
   - A year with fewer than 2 rows, or an undefined IC, is not reversed, and it is reported as such.
   - Passes if at most 1 of the 3 years is reversed.
4. **Enough independent windows:** at least **30** non-overlapping 7-day windows in the high tercile.
   - Count them by walking the high-tercile rows with a target in `bar_time` order.
   - Count a row if its `bar_time` is at least 42 × 4h (7 days) after the last counted row. The first row always counts.

## Reported, not deciding

For each hypothesis the report lists:

- n rows; independent windows (the same greedy count over all sample rows and over the high tercile)
- pooled IC, raw one-sided p, BH-adjusted p
- per-year IC and n
- high-tercile n, mean long stress R, and base mean long stress R
- mean long R at base costs (high tercile and base)
- hit rate (share of 7-day returns > 0) in the high tercile vs the base
- low and middle tercile mean long stress R, using the frozen low cut for context
- PASS/FAIL per criterion, and the verdict

The final verdict is stated per hypothesis: "H1: PASS|FAIL, H2: PASS|FAIL". No combined score, and no other claim.

## Known before the run (facts from the in-sample files)

These are recorded so they can't be explained away after the run.

- **H1 was chosen after seeing in-sample results.** It was the only one of 45 features to qualify in-sample. Its BH-adjusted p was 0.081 in a 135-test family, just under 0.10. In the nested selection window (2019-05 → 2021-12) it did **not** qualify (adjusted p 0.405). This OOS test is the first honest test of it.
- **H2 did not qualify in-sample.** |IC₇d| 0.074 < 0.10, adjusted p 0.534.
- **H2's criterion 2 went the other way in-sample.** `p_funding_8h`'s high tercile had a long stress R of +0.2177 (CSV line 41, `high_long_r_stress`). The base was +0.1665 (the n-weighted mean of the three terciles' `*_long_r_stress`, n = 9,826). So in-sample, high-funding longs did *better* than the base on R, even though the IC is negative. At base costs it was +0.299 vs +0.251. The hit rate did go H2's way: 52.0% vs 52.8%.

## Runner requirements (Stage 2, for reference)

`pnpm agent:oos`:

- refuses to run without `--confirm-oos`
- refuses any DB other than the local `cp_conf`
- reads every value from a constants file, and a test checks it against the JSON block below
- asserts this file exists on `origin/main` and records its commit SHA
- refuses to overwrite `docs/agents/confluence-oos-result.md`

## Machine-readable copy

Stage 2's test compares the runner's constants with this block.

```json
{
  "oosPreregistration": "2026-12-08",
  "inSampleResultCommit": "a0d2855",
  "data": {
    "symbol": "BTC-USD",
    "featureVersion": 1,
    "origin": "backfill",
    "barSeconds": 14400
  },
  "window": {
    "start": "2024-01-01T00:00:00Z",
    "endExclusive": "2026-12-01T00:00:00Z",
    "lastDecisionBar": "2026-11-23T16:00:00Z",
    "requiredDataThrough": "2026-11-30T20:00:00Z",
    "years": [2024, 2025, 2026]
  },
  "target": {
    "horizonBars": 42,
    "return": "ln(close_k_plus_42 / open_k_plus_1)",
    "side": "long",
    "stopAtr": 1.5,
    "atrPeriod": 14,
    "costs": "stress",
    "feeBpsPerSide": 10,
    "slippageBpsPerSide": 10
  },
  "test": {
    "ic": "spearman",
    "bootstrap": "moving_blocks_of_pairs",
    "blockLength": 42,
    "resamples": 2000,
    "seed": 20261116,
    "pValue": "one_sided_percentile_plus_one",
    "correction": "benjamini_hochberg",
    "q": 0.10,
    "tests": 2
  },
  "hypotheses": [
    {
      "id": "H1",
      "feature": "l_res_1w_atr",
      "sign": 1,
      "cutLow": 5.198259492680183,
      "cutHigh": 11.842976685808145,
      "tercile": "high",
      "highTercileVsBase": "above"
    },
    {
      "id": "H2",
      "feature": "p_funding_8h",
      "sign": -1,
      "cutLow": 4.455126084546645e-8,
      "cutHigh": 0.00005237302805438532,
      "tercile": "high",
      "highTercileVsBase": "below"
    }
  ],
  "pass": {
    "maxAdjustedP": 0.10,
    "maxReversedYears": 1,
    "reversedYearMinRows": 2,
    "minIndependentHighWindows": 30,
    "independentWindowBars": 42
  }
}
```
