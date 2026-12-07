# Confluence factor study: in-sample result (2019-05-19 → 2023-12-31)

**Phase 3 verdict: NO EDGE FOUND**

The full in-sample selection admitted 1 evidence group(s), fewer than 3, so no scorecard was built (1 group(s) admitted < 3). Phase 3 is not proposed.

| Phase 3 check | Value | Pass |
|---|---|---|
| full: calls ≥ 30 | – | no |
| full: stress avg R > 0 | – | no |
| full: MAR ≥ 0.23 | – | no |
| nested: calls ≥ 10 | – | no |
| nested: avg R > 0 | – | no |

## The run

- Ran once, 2026-12-07T20:05:55Z, at commit `5c5d4af`, on the local research DB `cp_conf`.
- Rules: [confluence-preregistration.md](confluence-preregistration.md), the 2026-11-16 rules plus addendum points 1–14. Nothing was changed after the run.
- Window: 2019-05-19 → 2024-01-01 (exclusive). Nothing from 2024-01-01 on was read: the loader refuses it and the CLI checks the loaded data again.
- Data: 10121 feature rows and 18491 4h bars, 2019-05-19T00:00:00Z → 2023-12-31T20:00:00Z (bar open times).
- Bootstrap: moving blocks of length = horizon, 2000 resamples, seed 20261116. Benjamini–Hochberg at q = 0.1 over 135 tests (45 features × 3 horizons), separately for the full and the nested selection.
- Costs: 5 bps fee + 5 bps slippage per side (stress ×2). R = 7-day outcome with a 1.5 × ATR 14 stop.
- OI features are studied but excluded from the scorecard (the live OI overlap check failed, 2026-11-23).
- Runtime: 90.8 s.

## 1. Full in-sample (2019-05-19 → 2023-12-31)

Qualifying directional features: l_res_1w_atr. Qualifying gates: none.

**No scorecard:** 1 group(s) admitted < 3.

### Backtest of the scorecard

No backtest: no scorecard for the full in-sample.

### Feature bar, all 45 features

IC = Spearman with the forward log return; adj p = Benjamini–Hochberg-corrected bootstrap p. Same sign = years whose IC₇d has the pooled sign.

| Feature | Group | Role | Coverage (y) | Non-null | n | IC 1d | IC 3d | IC₇d | adj p 1d | adj p 3d | adj p 7d | Same sign | Qualified | Why not |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| t_w_sma20_dist | trend | directional | 4.62 | 100.0% | 9826 | +0.041 | +0.052 | +0.054 | 0.488 | 0.594 | 0.779 | 1/5 | no | \|IC7d\| 0.054 < 0.1; corrected p 0.779 > 0.1; same sign in 1 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| t_w_sma50_dist | trend | directional | 4.62 | 100.0% | 9826 | +0.021 | +0.019 | +0.008 | 0.740 | 0.954 | 1.000 | 1/5 | no | \|IC7d\| 0.008 < 0.1; corrected p 1.000 > 0.1; same sign in 1 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| t_w_sma200_dist | trend | directional | 4.62 | 100.0% | 9821 | -0.001 | -0.018 | -0.054 | 1.000 | 0.924 | 0.740 | 5/5 | no | \|IC7d\| 0.054 < 0.1; corrected p 0.740 > 0.1 |
| t_d_sma50_dist | trend | directional | 4.62 | 100.0% | 9826 | +0.033 | +0.058 | +0.070 | 0.534 | 0.581 | 0.643 | 2/5 | no | \|IC7d\| 0.070 < 0.1; corrected p 0.643 > 0.1; same sign in 2 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| t_d_sma200_dist | trend | directional | 4.62 | 100.0% | 9826 | +0.033 | +0.037 | +0.029 | 0.581 | 0.744 | 0.962 | 0/5 | no | \|IC7d\| 0.029 < 0.1; corrected p 0.962 > 0.1; same sign in 0 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| t_w_sma20_slope | trend | directional | 4.62 | 100.0% | 9826 | +0.024 | +0.015 | -0.001 | 0.656 | 0.973 | 1.000 | 4/5 | no | \|IC7d\| 0.001 < 0.1; corrected p 1.000 > 0.1 |
| t_w_sma50_slope | trend | directional | 4.62 | 100.0% | 9826 | +0.025 | +0.029 | +0.025 | 0.656 | 0.824 | 0.945 | 1/5 | no | \|IC7d\| 0.025 < 0.1; corrected p 0.945 > 0.1; same sign in 1 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| t_w_sma200_slope | trend | directional | 4.54 | 100.0% | 9673 | -0.002 | -0.025 | -0.063 | 1.000 | 0.845 | 0.656 | 5/5 | no | \|IC7d\| 0.063 < 0.1; corrected p 0.656 > 0.1 |
| t_d_sma50_slope | trend | directional | 4.62 | 100.0% | 9826 | +0.045 | +0.053 | +0.053 | 0.450 | 0.594 | 0.745 | 1/5 | no | \|IC7d\| 0.053 < 0.1; corrected p 0.745 > 0.1; same sign in 1 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| t_d_sma200_slope | trend | directional | 4.62 | 100.0% | 9826 | +0.021 | +0.011 | -0.002 | 0.737 | 1.000 | 1.000 | 4/5 | no | \|IC7d\| 0.002 < 0.1; corrected p 1.000 > 0.1; a year has the opposite sign with \|IC\| > 0.05 |
| m_rsi14_4h | momentum | directional | 4.62 | 100.0% | 9826 | -0.018 | +0.016 | +0.004 | 0.740 | 0.959 | 1.000 | 1/5 | no | \|IC7d\| 0.004 < 0.1; corrected p 1.000 > 0.1; same sign in 1 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| m_rsi14_1d | momentum | directional | 4.62 | 100.0% | 9826 | +0.026 | +0.046 | +0.044 | 0.594 | 0.594 | 0.812 | 2/5 | no | \|IC7d\| 0.044 < 0.1; corrected p 0.812 > 0.1; same sign in 2 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| m_macd_hist_atr_4h | momentum | directional | 4.62 | 100.0% | 9826 | -0.032 | +0.013 | +0.009 | 0.534 | 0.962 | 1.000 | 2/5 | no | \|IC7d\| 0.009 < 0.1; corrected p 1.000 > 0.1; same sign in 2 years < 4 |
| m_macd_hist_atr_1d | momentum | directional | 4.62 | 100.0% | 9826 | +0.003 | +0.025 | +0.019 | 1.000 | 0.824 | 1.000 | 1/5 | no | \|IC7d\| 0.019 < 0.1; corrected p 1.000 > 0.1; same sign in 1 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| l_sup_1d_atr | location | directional | 4.62 | 100.0% | 9826 | +0.005 | +0.050 | +0.056 | 1.000 | 0.581 | 0.656 | 2/5 | no | \|IC7d\| 0.056 < 0.1; corrected p 0.656 > 0.1; same sign in 2 years < 4 |
| l_res_1d_atr | location | directional | 4.62 | 100.0% | 9826 | +0.002 | +0.003 | +0.004 | 1.000 | 1.000 | 1.000 | 3/5 | no | \|IC7d\| 0.004 < 0.1; corrected p 1.000 > 0.1; same sign in 3 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| l_sup_1w_atr | location | directional | 4.62 | 100.0% | 9826 | -0.016 | -0.006 | -0.018 | 0.812 | 1.000 | 1.000 | 5/5 | no | \|IC7d\| 0.018 < 0.1; corrected p 1.000 > 0.1 |
| l_res_1w_atr | location | directional | 4.62 | 100.0% | 9826 | +0.039 | +0.073 | +0.137 | 0.472 | 0.388 | 0.081 | 5/5 | long high / short – | short: avg R -0.033 ≤ 0.10; short: edge 0.077R < 0.1R |
| l_room_long_r | location | directional | 4.62 | 100.0% | 9826 | +0.022 | +0.046 | +0.080 | 0.656 | 0.581 | 0.534 | 5/5 | no | \|IC7d\| 0.080 < 0.1; corrected p 0.534 > 0.1 |
| l_room_short_r | location | directional | 4.62 | 100.0% | 9826 | +0.003 | +0.044 | +0.050 | 1.000 | 0.594 | 0.693 | 3/5 | no | \|IC7d\| 0.050 < 0.1; corrected p 0.693 > 0.1; same sign in 3 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| l_pdh_atr | location | directional | 4.62 | 100.0% | 9826 | +0.038 | -0.001 | -0.001 | 0.472 | 1.000 | 1.000 | 1/5 | no | \|IC7d\| 0.001 < 0.1; corrected p 1.000 > 0.1; same sign in 1 years < 4 |
| l_pdl_atr | location | directional | 4.62 | 100.0% | 9826 | +0.030 | -0.005 | -0.016 | 0.534 | 1.000 | 0.924 | 2/5 | no | \|IC7d\| 0.016 < 0.1; corrected p 0.924 > 0.1; same sign in 2 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| l_pwh_atr | location | directional | 4.62 | 100.0% | 9826 | +0.001 | +0.001 | -0.000 | 1.000 | 1.000 | 1.000 | 1/5 | no | \|IC7d\| 0.000 < 0.1; corrected p 1.000 > 0.1; same sign in 1 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| l_pwl_atr | location | directional | 4.62 | 100.0% | 9826 | +0.004 | -0.005 | +0.002 | 1.000 | 1.000 | 1.000 | 4/5 | no | \|IC7d\| 0.002 < 0.1; corrected p 1.000 > 0.1 |
| v_atr_pct_4h | volatility | gate | 4.62 | 100.0% | 9826 | +0.036 | +0.043 | +0.042 | 0.534 | 0.643 | 0.824 | 5/5 | no | no tercile with both sides ≤ -0.1R in 4 years |
| v_atr_pct_1d | volatility | gate | 4.62 | 100.0% | 9826 | +0.013 | +0.012 | +0.006 | 0.868 | 0.993 | 1.000 | 4/5 | no | no tercile with both sides ≤ -0.1R in 4 years |
| v_atr_pct_rank_1y | volatility | gate | 4.62 | 100.0% | 9826 | +0.060 | +0.090 | +0.121 | 0.081 | 0.157 | 0.270 | 5/5 | no | no tercile with both sides ≤ -0.1R in 4 years |
| v_adx_4h | volatility | gate | 4.62 | 100.0% | 9826 | +0.036 | +0.056 | +0.064 | 0.534 | 0.534 | 0.581 | 4/5 | no | no tercile with both sides ≤ -0.1R in 4 years |
| v_adx_1d | volatility | gate | 4.62 | 100.0% | 9826 | +0.023 | +0.040 | +0.049 | 0.656 | 0.656 | 0.744 | 4/5 | no | no tercile with both sides ≤ -0.1R in 4 years |
| v_di_diff_4h | volatility | directional | 4.62 | 100.0% | 9826 | -0.014 | +0.020 | -0.004 | 0.824 | 0.915 | 1.000 | 4/5 | no | \|IC7d\| 0.004 < 0.1; corrected p 1.000 > 0.1; a year has the opposite sign with \|IC\| > 0.05 |
| v_di_diff_1d | volatility | directional | 4.62 | 100.0% | 9826 | +0.033 | +0.056 | +0.052 | 0.534 | 0.534 | 0.740 | 2/5 | no | \|IC7d\| 0.052 < 0.1; corrected p 0.740 > 0.1; same sign in 2 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| p_funding_8h | positioning | directional | 4.62 | 100.0% | 9826 | -0.028 | -0.031 | -0.074 | 0.581 | 0.744 | 0.534 | 5/5 | no | \|IC7d\| 0.074 < 0.1; corrected p 0.534 > 0.1 |
| p_funding_avg_7d | positioning | directional | 4.62 | 100.0% | 9826 | -0.010 | -0.029 | -0.042 | 0.934 | 0.812 | 0.779 | 5/5 | no | \|IC7d\| 0.042 < 0.1; corrected p 0.779 > 0.1 |
| p_funding_rank_1y | positioning | directional | 3.67 | 100.0% | 7877 | -0.002 | +0.015 | +0.001 | 1.000 | 0.959 | 1.000 | 1/4 | no | \|IC7d\| 0.001 < 0.1; corrected p 1.000 > 0.1; same sign in 1 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| p_oi_usd | positioning | directional (OI) | 3.33 | 100.0% | 7145 | -0.113 | -0.189 | -0.287 | 0.045 | 0.045 | 0.045 | 3/4 | no | a year has the opposite sign with \|IC\| > 0.05 |
| p_oi_chg_24h | positioning | directional (OI) | 3.33 | 99.9% | 7142 | -0.033 | -0.014 | -0.003 | 0.581 | 0.895 | 1.000 | 3/4 | no | \|IC7d\| 0.003 < 0.1; corrected p 1.000 > 0.1 |
| p_oi_chg_7d | positioning | directional (OI) | 3.31 | 99.9% | 7124 | -0.016 | +0.010 | -0.002 | 0.852 | 0.993 | 1.000 | 2/4 | no | \|IC7d\| 0.002 < 0.1; corrected p 1.000 > 0.1; same sign in 2 years < 3 |
| f_cvd_proxy_24h | flow | directional | 4.62 | 99.7% | 9796 | -0.032 | -0.005 | +0.015 | 0.534 | 1.000 | 0.952 | 2/5 | no | \|IC7d\| 0.015 < 0.1; corrected p 0.952 > 0.1; same sign in 2 years < 4 |
| f_cvd_proxy_7d | flow | directional | 4.62 | 100.0% | 9826 | +0.012 | +0.025 | +0.034 | 0.895 | 0.844 | 0.867 | 2/5 | no | \|IC7d\| 0.034 < 0.1; corrected p 0.867 > 0.1; same sign in 2 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| e_hours_to_fomc | events | gate | 4.62 | 100.0% | 9826 | -0.011 | -0.008 | -0.005 | 0.924 | 1.000 | 1.000 | 3/5 | no | no tercile with both sides ≤ -0.1R in 4 years |
| e_hours_since_fomc | events | gate | 4.62 | 100.0% | 9826 | +0.019 | +0.024 | +0.013 | 0.744 | 0.845 | 1.000 | 3/5 | no | no tercile with both sides ≤ -0.1R in 4 years |
| e_hours_to_cpi | events | gate | 4.62 | 100.0% | 9826 | -0.028 | -0.041 | -0.040 | 0.594 | 0.656 | 0.779 | 2/5 | no | no tercile with both sides ≤ -0.1R in 4 years |
| e_hours_since_cpi | events | gate | 4.62 | 100.0% | 9826 | +0.030 | +0.045 | +0.049 | 0.581 | 0.594 | 0.685 | 3/5 | no | no tercile with both sides ≤ -0.1R in 4 years |
| s_fng | sentiment | directional | 4.62 | 100.0% | 9826 | +0.043 | +0.055 | +0.059 | 0.472 | 0.581 | 0.737 | 2/5 | no | \|IC7d\| 0.059 < 0.1; corrected p 0.737 > 0.1; same sign in 2 years < 4; a year has the opposite sign with \|IC\| > 0.05 |
| s_fng_chg_7d | sentiment | directional | 4.62 | 100.0% | 9826 | +0.004 | +0.020 | +0.013 | 1.000 | 0.887 | 0.973 | 2/5 | no | \|IC7d\| 0.013 < 0.1; corrected p 0.973 > 0.1; same sign in 2 years < 4; a year has the opposite sign with \|IC\| > 0.05 |

### IC₇d by year

| Feature | 2019 | 2020 | 2021 | 2022 | 2023 |
|---|---|---|---|---|---|
| t_w_sma20_dist | -0.086 | -0.007 | +0.062 | -0.300 | -0.159 |
| t_w_sma50_dist | -0.198 | +0.034 | -0.015 | -0.238 | -0.256 |
| t_w_sma200_dist | -0.203 | -0.040 | -0.067 | -0.197 | -0.249 |
| t_d_sma50_dist | -0.214 | +0.075 | +0.092 | -0.182 | -0.027 |
| t_d_sma200_dist | -0.080 | -0.006 | -0.021 | -0.247 | -0.236 |
| t_w_sma20_slope | -0.003 | +0.036 | -0.048 | -0.028 | -0.261 |
| t_w_sma50_slope | -0.214 | +0.167 | -0.020 | -0.080 | -0.100 |
| t_w_sma200_slope | -0.086 | -0.037 | -0.103 | -0.180 | -0.184 |
| t_d_sma50_slope | -0.036 | -0.074 | +0.108 | -0.199 | -0.062 |
| t_d_sma200_slope | -0.104 | +0.160 | -0.074 | -0.133 | -0.359 |
| m_rsi14_4h | -0.093 | +0.009 | -0.014 | -0.077 | -0.005 |
| m_rsi14_1d | -0.200 | +0.103 | +0.049 | -0.180 | -0.031 |
| m_macd_hist_atr_4h | +0.075 | -0.003 | -0.045 | -0.036 | +0.091 |
| m_macd_hist_atr_1d | -0.144 | +0.189 | -0.014 | -0.040 | -0.030 |
| l_sup_1d_atr | -0.044 | -0.003 | +0.039 | -0.004 | +0.146 |
| l_res_1d_atr | -0.123 | +0.079 | -0.073 | +0.123 | +0.180 |
| l_sup_1w_atr | -0.064 | -0.190 | -0.053 | -0.033 | -0.171 |
| l_res_1w_atr | +0.137 | +0.281 | +0.041 | +0.160 | +0.393 |
| l_room_long_r | +0.074 | +0.126 | +0.034 | +0.154 | +0.252 |
| l_room_short_r | -0.131 | +0.021 | +0.030 | -0.002 | +0.119 |
| l_pdh_atr | +0.032 | +0.002 | +0.014 | +0.033 | -0.019 |
| l_pdl_atr | +0.006 | -0.022 | +0.027 | +0.052 | -0.028 |
| l_pwh_atr | +0.209 | -0.048 | +0.062 | +0.055 | +0.031 |
| l_pwl_atr | +0.164 | -0.036 | +0.051 | +0.044 | +0.067 |
| v_atr_pct_4h | +0.120 | +0.154 | +0.104 | +0.087 | +0.028 |
| v_atr_pct_1d | +0.163 | +0.053 | +0.108 | +0.206 | -0.027 |
| v_atr_pct_rank_1y | +0.136 | +0.203 | +0.096 | +0.091 | +0.088 |
| v_adx_4h | +0.057 | +0.115 | +0.064 | -0.093 | +0.115 |
| v_adx_1d | +0.087 | +0.032 | +0.002 | -0.011 | +0.016 |
| v_di_diff_4h | -0.071 | +0.053 | -0.015 | -0.070 | -0.037 |
| v_di_diff_1d | -0.234 | +0.115 | +0.091 | -0.179 | -0.040 |
| p_funding_8h | -0.333 | -0.096 | -0.048 | -0.180 | -0.080 |
| p_funding_avg_7d | -0.212 | -0.058 | -0.048 | -0.167 | -0.153 |
| p_funding_rank_1y | – | +0.006 | -0.016 | -0.189 | -0.100 |
| p_oi_usd | – | +0.402 | -0.193 | -0.230 | -0.370 |
| p_oi_chg_24h | – | -0.018 | -0.001 | -0.068 | +0.014 |
| p_oi_chg_7d | – | -0.155 | +0.037 | +0.010 | -0.163 |
| f_cvd_proxy_24h | -0.028 | +0.005 | -0.025 | -0.035 | +0.031 |
| f_cvd_proxy_7d | -0.076 | -0.087 | +0.017 | +0.051 | -0.070 |
| e_hours_to_fomc | -0.116 | -0.111 | +0.125 | +0.034 | -0.058 |
| e_hours_since_fomc | +0.155 | +0.130 | -0.113 | -0.060 | +0.041 |
| e_hours_to_cpi | +0.022 | +0.065 | -0.207 | +0.020 | -0.019 |
| e_hours_since_cpi | +0.032 | -0.001 | +0.176 | -0.024 | +0.018 |
| s_fng | -0.159 | +0.079 | +0.062 | -0.186 | -0.226 |
| s_fng_chg_7d | -0.048 | +0.039 | +0.089 | -0.080 | -0.151 |

### 7-day R and hit rate by tercile (directional features)

L / S R = average long / short R after base costs. Hit L / S = share of rows whose 7-day return is > 0 / < 0.

| Feature | Cuts | low n | low L / S R | mid L / S R | high L / S R | base L / S R | low hit L / S | high hit L / S | base hit L / S |
|---|---|---|---|---|---|---|---|---|---|
| t_w_sma20_dist | -0.0847 · 0.1712 | 3367 | -0.081 / -0.112 | +0.512 / +0.035 | +0.335 / -0.253 | +0.251 / -0.110 | 51.4% / 48.6% | 57.6% / 42.4% | 52.8% / 47.2% |
| t_w_sma50_dist | 0.0270 · 0.2804 | 3332 | +0.279 / -0.042 | +0.254 / -0.143 | +0.217 / -0.147 | +0.251 / -0.110 | 53.8% / 46.2% | 54.6% / 45.4% | 52.8% / 47.2% |
| t_w_sma200_dist | 0.2504 · 0.7830 | 3330 | +0.455 / -0.277 | +0.189 / -0.082 | +0.107 / +0.030 | +0.251 / -0.110 | 56.2% / 43.8% | 49.4% / 50.6% | 52.8% / 47.2% |
| t_d_sma50_dist | -0.0406 · 0.0964 | 3363 | -0.162 / -0.051 | +0.596 / +0.149 | +0.339 / -0.418 | +0.251 / -0.110 | 51.9% / 48.1% | 59.8% / 40.2% | 52.8% / 47.2% |
| t_d_sma200_dist | -0.0678 · 0.2032 | 3357 | +0.122 / -0.037 | +0.374 / -0.087 | +0.261 / -0.208 | +0.251 / -0.110 | 52.7% / 47.3% | 55.6% / 44.4% | 52.8% / 47.2% |
| t_w_sma20_slope | -0.0231 · 0.0592 | 3359 | +0.303 / -0.186 | +0.293 / -0.066 | +0.154 / -0.076 | +0.251 / -0.110 | 55.4% / 44.6% | 51.4% / 48.6% | 52.8% / 47.2% |
| t_w_sma50_slope | 0.0022 · 0.0483 | 3363 | +0.256 / -0.062 | +0.331 / -0.247 | +0.167 / -0.028 | +0.251 / -0.110 | 49.4% / 50.6% | 53.1% / 46.9% | 52.8% / 47.2% |
| t_w_sma200_slope | 0.0208 · 0.0392 | 3274 | +0.479 / -0.256 | +0.131 / -0.039 | +0.131 / -0.012 | +0.249 / -0.103 | 54.2% / 45.8% | 50.5% / 49.5% | 52.6% / 47.4% |
| t_d_sma50_slope | -0.0162 · 0.0393 | 3335 | +0.010 / -0.202 | +0.512 / +0.175 | +0.234 / -0.306 | +0.251 / -0.110 | 53.4% / 46.6% | 56.5% / 43.5% | 52.8% / 47.2% |
| t_d_sma200_slope | 0.0007 · 0.0195 | 3316 | +0.528 / -0.023 | +0.065 / -0.208 | +0.154 / -0.100 | +0.251 / -0.110 | 55.0% / 45.0% | 51.0% / 49.0% | 52.8% / 47.2% |
| m_rsi14_4h | 45.3418 · 56.7704 | 3298 | +0.014 / -0.177 | +0.002 / -0.073 | +0.739 / -0.079 | +0.251 / -0.110 | 56.0% / 44.0% | 52.8% / 47.2% | 52.8% / 47.2% |
| m_rsi14_1d | 45.6792 · 58.4423 | 3358 | -0.170 / -0.108 | +0.466 / -0.001 | +0.472 / -0.221 | +0.251 / -0.110 | 53.0% / 47.0% | 55.8% / 44.2% | 52.8% / 47.2% |
| m_macd_hist_atr_4h | -0.0877 · 0.0919 | 3268 | +0.056 / -0.078 | +0.220 / -0.156 | +0.477 / -0.096 | +0.251 / -0.110 | 53.9% / 46.1% | 51.2% / 48.8% | 52.8% / 47.2% |
| m_macd_hist_atr_1d | -0.0831 · 0.1088 | 3218 | +0.161 / -0.197 | +0.092 / +0.091 | +0.500 / -0.229 | +0.251 / -0.110 | 53.4% / 46.6% | 56.7% / 43.3% | 52.8% / 47.2% |
| l_sup_1d_atr | 2.3736 · 4.9242 | 3272 | +0.004 / +0.015 | +0.177 / -0.187 | +0.571 / -0.159 | +0.251 / -0.110 | 53.0% / 46.9% | 54.4% / 45.6% | 52.8% / 47.2% |
| l_res_1d_atr | 2.9355 · 6.2127 | 3278 | +0.357 / -0.092 | +0.277 / -0.201 | +0.120 / -0.040 | +0.251 / -0.110 | 50.7% / 49.3% | 52.3% / 47.7% | 52.8% / 47.2% |
| l_sup_1w_atr | 5.6665 · 12.3224 | 3300 | +0.098 / -0.158 | +0.287 / -0.075 | +0.368 / -0.097 | +0.251 / -0.110 | 53.9% / 46.1% | 52.3% / 47.7% | 52.8% / 47.2% |
| l_res_1w_atr | 5.1983 · 11.8430 | 3212 | -0.012 / -0.033 | +0.155 / -0.090 | +0.593 / -0.203 | +0.251 / -0.110 | 46.0% / 54.0% | 61.1% / 38.9% | 52.8% / 47.2% |
| l_room_long_r | 1.5419 · 3.6802 | 3267 | +0.259 / -0.084 | +0.198 / -0.102 | +0.293 / -0.144 | +0.251 / -0.110 | 49.3% / 50.7% | 56.9% / 43.1% | 52.8% / 47.2% |
| l_room_short_r | 1.1939 · 2.8954 | 3269 | -0.012 / -0.070 | +0.141 / -0.070 | +0.621 / -0.190 | +0.251 / -0.110 | 52.5% / 47.5% | 55.3% / 44.7% | 52.8% / 47.2% |
| l_pdh_atr | 0.6431 · 1.5264 | 3262 | +0.413 / -0.144 | +0.237 / -0.126 | +0.102 / -0.060 | +0.251 / -0.110 | 51.5% / 48.5% | 55.0% / 45.0% | 52.8% / 47.2% |
| l_pdl_atr | -1.7087 · -0.7856 | 3263 | +0.536 / -0.079 | +0.151 / -0.207 | +0.067 / -0.046 | +0.251 / -0.110 | 52.7% / 47.3% | 53.5% / 46.5% | 52.8% / 47.2% |
| l_pwh_atr | 1.5310 · 4.7536 | 3256 | +0.585 / -0.151 | +0.165 / -0.119 | +0.005 / -0.061 | +0.251 / -0.110 | 50.2% / 49.8% | 53.4% / 46.6% | 52.8% / 47.2% |
| l_pwl_atr | -5.7239 · -2.5375 | 3249 | +0.563 / -0.123 | +0.135 / -0.073 | +0.059 / -0.134 | +0.251 / -0.110 | 51.7% / 48.3% | 57.1% / 42.9% | 52.8% / 47.2% |
| v_di_diff_4h | -6.9292 · 6.2472 | 3294 | +0.010 / -0.206 | +0.019 / -0.058 | +0.728 / -0.065 | +0.251 / -0.110 | 56.1% / 43.9% | 51.9% / 48.1% | 52.8% / 47.2% |
| v_di_diff_1d | -6.1972 · 8.3387 | 3365 | -0.048 / -0.139 | +0.432 / +0.049 | +0.380 / -0.238 | +0.251 / -0.110 | 52.5% / 47.5% | 54.5% / 45.5% | 52.8% / 47.2% |
| p_funding_8h | 0.0000 · 0.0001 | 3324 | +0.214 / -0.227 | +0.240 / -0.069 | +0.299 / -0.031 | +0.251 / -0.110 | 57.5% / 42.5% | 52.0% / 48.0% | 52.8% / 47.2% |
| p_funding_avg_7d | 0.0000 · 0.0001 | 3340 | +0.387 / -0.302 | +0.230 / -0.024 | +0.129 / +0.002 | +0.251 / -0.110 | 53.6% / 46.4% | 51.6% / 48.4% | 52.8% / 47.2% |
| p_funding_rank_1y | 0.3658 · 0.6847 | 2646 | +0.126 / -0.226 | +0.303 / -0.171 | +0.529 / -0.168 | +0.318 / -0.188 | 55.1% / 44.8% | 55.0% / 45.0% | 53.9% / 46.1% |
| p_oi_usd | 2076145787.4795 · 2867019124.3629 | 2367 | +0.857 / -0.432 | +0.421 / -0.254 | -0.365 / +0.236 | +0.303 / -0.149 | 62.2% / 37.8% | 40.5% / 59.5% | 53.9% / 46.1% |
| p_oi_chg_24h | -0.0140 · 0.0208 | 2366 | +0.226 / -0.140 | +0.383 / -0.133 | +0.300 / -0.173 | +0.303 / -0.149 | 54.8% / 45.2% | 52.9% / 47.1% | 53.9% / 46.1% |
| p_oi_chg_7d | -0.0228 · 0.0644 | 2347 | +0.039 / -0.191 | +0.586 / -0.086 | +0.284 / -0.166 | +0.303 / -0.148 | 54.5% / 45.5% | 52.2% / 47.8% | 53.8% / 46.2% |
| f_cvd_proxy_24h | -0.0358 · 0.0754 | 3277 | +0.048 / -0.075 | +0.271 / -0.150 | +0.426 / -0.106 | +0.248 / -0.110 | 53.1% / 46.9% | 52.2% / 47.8% | 52.7% / 47.2% |
| f_cvd_proxy_7d | -0.0039 · 0.0421 | 3326 | +0.134 / -0.037 | +0.187 / -0.137 | +0.432 / -0.158 | +0.251 / -0.110 | 51.7% / 48.3% | 53.2% / 46.8% | 52.8% / 47.2% |
| s_fng | 33.0000 · 55.0000 | 3474 | +0.264 / -0.089 | +0.206 / +0.075 | +0.281 / -0.323 | +0.251 / -0.110 | 52.3% / 47.7% | 57.3% / 42.7% | 52.8% / 47.2% |
| s_fng_chg_7d | -2.0000 · 3.0000 | 3793 | +0.123 / -0.130 | +0.478 / -0.030 | +0.185 / -0.165 | +0.251 / -0.110 | 51.3% / 48.7% | 51.9% / 48.1% | 52.8% / 47.2% |

### Gates by year

Average R (long / short) per tercile and year. A gate qualifies on a tercile where both are ≤ −0.10R in enough years.

| Gate | Year | low L / S | mid L / S | high L / S |
|---|---|---|---|---|
| v_atr_pct_4h | 2019 | -0.91 / +1.34 | +0.31 / -0.24 | -0.32 / -0.26 |
| v_atr_pct_4h | 2020 | +1.08 / -0.24 | +0.83 / -0.52 | +0.31 / -0.40 |
| v_atr_pct_4h | 2021 | -0.69 / +0.66 | +0.06 / +0.03 | +0.04 / -0.16 |
| v_atr_pct_4h | 2022 | -0.41 / -0.05 | -0.45 / +0.58 | -0.27 / -0.09 |
| v_atr_pct_4h | 2023 | +1.13 / -0.29 | +0.39 / -0.60 | +0.45 / -0.69 |
| v_atr_pct_1d | 2019 | -1.11 / +3.47 | -0.60 / +0.46 | +0.01 / -0.26 |
| v_atr_pct_1d | 2020 | +0.97 / -0.71 | +0.73 / -0.05 | +0.44 / -0.42 |
| v_atr_pct_1d | 2021 | – / – | -0.21 / -0.01 | +0.18 / -0.13 |
| v_atr_pct_1d | 2022 | -0.48 / +0.26 | -0.58 / +0.70 | -0.07 / -0.46 |
| v_atr_pct_1d | 2023 | +0.90 / -0.34 | +1.48 / -0.76 | – / – |
| v_atr_pct_rank_1y | 2019 | -1.07 / +0.56 | -0.25 / +0.55 | -0.09 / -0.24 |
| v_atr_pct_rank_1y | 2020 | +1.07 / -0.33 | +0.68 / -0.28 | +0.59 / -0.53 |
| v_atr_pct_rank_1y | 2021 | -0.08 / +0.09 | +0.22 / -0.15 | -0.05 / -0.11 |
| v_atr_pct_rank_1y | 2022 | -0.45 / +0.36 | -0.36 / +0.21 | -0.26 / -0.08 |
| v_atr_pct_rank_1y | 2023 | +1.16 / -0.15 | +0.76 / -0.48 | +0.80 / -0.69 |
| v_adx_4h | 2019 | -0.60 / +0.18 | +0.04 / +0.42 | -0.18 / -0.18 |
| v_adx_4h | 2020 | +0.63 / -0.51 | +0.80 / -0.11 | +0.82 / -0.57 |
| v_adx_4h | 2021 | -0.16 / -0.06 | +0.21 / -0.11 | +0.08 / -0.10 |
| v_adx_4h | 2022 | -0.30 / +0.24 | -0.15 / -0.06 | -0.71 / +0.47 |
| v_adx_4h | 2023 | +0.25 / -0.21 | +0.90 / -0.45 | +1.70 / -0.46 |
| v_adx_1d | 2019 | -0.15 / +0.78 | -0.31 / -0.16 | -0.39 / -0.27 |
| v_adx_1d | 2020 | +1.33 / -0.33 | +0.50 / -0.03 | +0.43 / -0.65 |
| v_adx_1d | 2021 | +0.31 / +0.43 | +0.26 / -0.22 | -0.46 / -0.23 |
| v_adx_1d | 2022 | -0.34 / +0.01 | -0.60 / +0.99 | -0.24 / -0.27 |
| v_adx_1d | 2023 | +2.05 / -0.09 | +0.63 / -0.63 | +0.33 / -0.37 |
| e_hours_to_fomc | 2019 | -0.01 / -0.21 | -0.37 / +0.28 | -0.41 / +0.38 |
| e_hours_to_fomc | 2020 | +2.05 / +0.00 | +0.15 / -0.46 | +0.17 / -0.68 |
| e_hours_to_fomc | 2021 | -0.06 / +0.08 | -0.36 / -0.18 | +0.55 / -0.15 |
| e_hours_to_fomc | 2022 | -0.30 / +0.21 | -0.68 / +0.07 | -0.19 / +0.35 |
| e_hours_to_fomc | 2023 | +0.87 / -0.53 | +1.62 / -0.50 | +0.36 / -0.08 |
| e_hours_since_fomc | 2019 | -0.34 / +0.57 | -0.57 / +0.00 | +0.19 / -0.08 |
| e_hours_since_fomc | 2020 | +0.24 / +0.00 | -0.10 / -0.35 | +2.42 / -0.95 |
| e_hours_since_fomc | 2021 | +0.55 / -0.09 | -0.42 / +0.14 | +0.01 / -0.31 |
| e_hours_since_fomc | 2022 | -0.15 / +0.31 | -0.54 / +0.14 | -0.46 / +0.20 |
| e_hours_since_fomc | 2023 | +0.40 / -0.51 | +2.11 / -0.06 | +0.38 / -0.54 |
| e_hours_to_cpi | 2019 | -0.47 / +0.24 | +0.30 / -0.09 | -0.65 / +0.34 |
| e_hours_to_cpi | 2020 | +0.26 / +0.06 | +1.10 / -0.77 | +0.95 / -0.49 |
| e_hours_to_cpi | 2021 | +0.42 / -0.32 | +0.09 / -0.46 | -0.40 / +0.54 |
| e_hours_to_cpi | 2022 | -0.53 / +0.63 | -0.15 / -0.39 | -0.47 / +0.39 |
| e_hours_to_cpi | 2023 | +1.49 / -0.50 | +0.18 / -0.57 | +1.08 / -0.06 |
| e_hours_since_cpi | 2019 | -0.67 / +0.77 | +0.16 / -0.42 | -0.37 / +0.23 |
| e_hours_since_cpi | 2020 | +0.92 / -0.49 | +1.02 / -0.74 | +0.36 / +0.04 |
| e_hours_since_cpi | 2021 | -0.29 / +0.52 | +0.26 / -0.52 | +0.16 / -0.27 |
| e_hours_since_cpi | 2022 | -0.51 / +0.39 | -0.16 / -0.49 | -0.48 / +0.73 |
| e_hours_since_cpi | 2023 | +0.99 / -0.02 | +0.35 / -0.74 | +1.45 / -0.39 |

## 2. Nested check (select 2019-05-19 → 2021-12-31, test 2022-01-01 → 2023-12-31)

Selection rules per addendum point 1: coverage ≥ 2 years, same sign 3/3 (OI 2/2), gate 3/3. Selection targets close before 2022-01-01.

Qualifying directional features: none. Qualifying gates: none.

**No scorecard:** 0 group(s) admitted < 3.

### Backtest on 2022 → 2023

No backtest: no scorecard for the nested check.

### Feature bar on the selection window

| Feature | Group | Role | Coverage (y) | Non-null | n | IC 1d | IC 3d | IC₇d | adj p 1d | adj p 3d | adj p 7d | Same sign | Qualified | Why not |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| t_w_sma20_dist | trend | directional | 2.62 | 100.0% | 5490 | +0.038 | +0.048 | +0.037 | 0.652 | 0.739 | 0.858 | 1/3 | no | \|IC7d\| 0.037 < 0.1; corrected p 0.858 > 0.1; same sign in 1 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| t_w_sma50_dist | trend | directional | 2.62 | 100.0% | 5490 | -0.005 | -0.023 | -0.055 | 0.932 | 0.858 | 0.793 | 2/3 | no | \|IC7d\| 0.055 < 0.1; corrected p 0.793 > 0.1; same sign in 2 years < 3 |
| t_w_sma200_dist | trend | directional | 2.62 | 100.0% | 5485 | -0.013 | -0.040 | -0.094 | 0.851 | 0.779 | 0.655 | 3/3 | no | \|IC7d\| 0.094 < 0.1; corrected p 0.655 > 0.1 |
| t_d_sma50_dist | trend | directional | 2.62 | 100.0% | 5490 | +0.035 | +0.061 | +0.068 | 0.684 | 0.652 | 0.747 | 2/3 | no | \|IC7d\| 0.068 < 0.1; corrected p 0.747 > 0.1; same sign in 2 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| t_d_sma200_dist | trend | directional | 2.62 | 100.0% | 5490 | +0.021 | +0.014 | -0.014 | 0.793 | 0.902 | 0.902 | 3/3 | no | \|IC7d\| 0.014 < 0.1; corrected p 0.902 > 0.1 |
| t_w_sma20_slope | trend | directional | 2.62 | 100.0% | 5490 | +0.006 | -0.023 | -0.069 | 0.905 | 0.858 | 0.739 | 2/3 | no | \|IC7d\| 0.069 < 0.1; corrected p 0.739 > 0.1; same sign in 2 years < 3 |
| t_w_sma50_slope | trend | directional | 2.62 | 100.0% | 5490 | -0.004 | -0.019 | -0.045 | 0.936 | 0.871 | 0.851 | 2/3 | no | \|IC7d\| 0.045 < 0.1; corrected p 0.851 > 0.1; same sign in 2 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| t_w_sma200_slope | trend | directional | 2.54 | 100.0% | 5337 | -0.020 | -0.061 | -0.121 | 0.793 | 0.655 | 0.498 | 3/3 | no | corrected p 0.498 > 0.1 |
| t_d_sma50_slope | trend | directional | 2.62 | 100.0% | 5490 | +0.041 | +0.048 | +0.044 | 0.621 | 0.739 | 0.832 | 1/3 | no | \|IC7d\| 0.044 < 0.1; corrected p 0.832 > 0.1; same sign in 1 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| t_d_sma200_slope | trend | directional | 2.62 | 100.0% | 5490 | +0.003 | -0.021 | -0.051 | 0.936 | 0.858 | 0.793 | 2/3 | no | \|IC7d\| 0.051 < 0.1; corrected p 0.793 > 0.1; same sign in 2 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| m_rsi14_4h | momentum | directional | 2.62 | 100.0% | 5490 | -0.024 | +0.011 | +0.013 | 0.739 | 0.905 | 0.902 | 1/3 | no | \|IC7d\| 0.013 < 0.1; corrected p 0.902 > 0.1; same sign in 1 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| m_rsi14_1d | momentum | directional | 2.62 | 100.0% | 5490 | +0.039 | +0.066 | +0.071 | 0.622 | 0.577 | 0.739 | 2/3 | no | \|IC7d\| 0.071 < 0.1; corrected p 0.739 > 0.1; same sign in 2 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| m_macd_hist_atr_4h | momentum | directional | 2.62 | 100.0% | 5490 | -0.065 | -0.027 | -0.005 | 0.169 | 0.793 | 0.932 | 2/3 | no | \|IC7d\| 0.005 < 0.1; corrected p 0.932 > 0.1; same sign in 2 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| m_macd_hist_atr_1d | momentum | directional | 2.62 | 100.0% | 5490 | +0.018 | +0.059 | +0.070 | 0.793 | 0.655 | 0.739 | 2/3 | no | \|IC7d\| 0.070 < 0.1; corrected p 0.739 > 0.1; same sign in 2 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| l_sup_1d_atr | location | directional | 2.62 | 100.0% | 5490 | -0.011 | +0.031 | +0.035 | 0.858 | 0.793 | 0.820 | 1/3 | no | \|IC7d\| 0.035 < 0.1; corrected p 0.820 > 0.1; same sign in 1 years < 3 |
| l_res_1d_atr | location | directional | 2.62 | 100.0% | 5490 | -0.019 | -0.036 | -0.059 | 0.793 | 0.779 | 0.793 | 2/3 | no | \|IC7d\| 0.059 < 0.1; corrected p 0.793 > 0.1; same sign in 2 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| l_sup_1w_atr | location | directional | 2.62 | 100.0% | 5490 | -0.047 | -0.040 | -0.045 | 0.405 | 0.739 | 0.793 | 3/3 | no | \|IC7d\| 0.045 < 0.1; corrected p 0.793 > 0.1 |
| l_res_1w_atr | location | directional | 2.62 | 100.0% | 5490 | +0.026 | +0.044 | +0.114 | 0.739 | 0.739 | 0.405 | 3/3 | no | corrected p 0.405 > 0.1 |
| l_room_long_r | location | directional | 2.62 | 100.0% | 5490 | +0.016 | +0.031 | +0.061 | 0.793 | 0.793 | 0.730 | 3/3 | no | \|IC7d\| 0.061 < 0.1; corrected p 0.730 > 0.1 |
| l_room_short_r | location | directional | 2.62 | 100.0% | 5490 | -0.022 | +0.017 | +0.014 | 0.779 | 0.881 | 0.893 | 2/3 | no | \|IC7d\| 0.014 < 0.1; corrected p 0.893 > 0.1; same sign in 2 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| l_pdh_atr | location | directional | 2.62 | 100.0% | 5490 | +0.042 | +0.023 | -0.001 | 0.405 | 0.793 | 0.973 | 0/3 | no | \|IC7d\| 0.001 < 0.1; corrected p 0.973 > 0.1; same sign in 0 years < 3 |
| l_pdl_atr | location | directional | 2.62 | 100.0% | 5490 | +0.048 | +0.019 | -0.014 | 0.405 | 0.793 | 0.858 | 1/3 | no | \|IC7d\| 0.014 < 0.1; corrected p 0.858 > 0.1; same sign in 1 years < 3 |
| l_pwh_atr | location | directional | 2.62 | 100.0% | 5490 | +0.011 | +0.013 | -0.004 | 0.851 | 0.893 | 0.973 | 1/3 | no | \|IC7d\| 0.004 < 0.1; corrected p 0.973 > 0.1; same sign in 1 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| l_pwl_atr | location | directional | 2.62 | 100.0% | 5490 | +0.011 | +0.003 | -0.005 | 0.858 | 0.951 | 0.973 | 1/3 | no | \|IC7d\| 0.005 < 0.1; corrected p 0.973 > 0.1; same sign in 1 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| v_atr_pct_4h | volatility | gate | 2.62 | 100.0% | 5490 | +0.053 | +0.066 | +0.070 | 0.405 | 0.564 | 0.743 | 3/3 | no | no tercile with both sides ≤ -0.1R in 3 years |
| v_atr_pct_1d | volatility | gate | 2.62 | 100.0% | 5490 | +0.026 | +0.027 | +0.020 | 0.739 | 0.793 | 0.902 | 3/3 | no | no tercile with both sides ≤ -0.1R in 3 years |
| v_atr_pct_rank_1y | volatility | gate | 2.62 | 100.0% | 5490 | +0.057 | +0.077 | +0.098 | 0.405 | 0.422 | 0.622 | 3/3 | no | no tercile with both sides ≤ -0.1R in 3 years |
| v_adx_4h | volatility | gate | 2.62 | 100.0% | 5490 | +0.051 | +0.081 | +0.104 | 0.405 | 0.405 | 0.405 | 3/3 | no | no tercile with both sides ≤ -0.1R in 3 years |
| v_adx_1d | volatility | gate | 2.62 | 100.0% | 5490 | +0.016 | +0.033 | +0.038 | 0.843 | 0.793 | 0.843 | 3/3 | no | no tercile with both sides ≤ -0.1R in 3 years |
| v_di_diff_4h | volatility | directional | 2.62 | 100.0% | 5490 | -0.011 | +0.029 | +0.018 | 0.858 | 0.793 | 0.893 | 1/3 | no | \|IC7d\| 0.018 < 0.1; corrected p 0.893 > 0.1; same sign in 1 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| v_di_diff_1d | volatility | directional | 2.62 | 100.0% | 5490 | +0.049 | +0.083 | +0.080 | 0.405 | 0.405 | 0.687 | 2/3 | no | \|IC7d\| 0.080 < 0.1; corrected p 0.687 > 0.1; same sign in 2 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| p_funding_8h | positioning | directional | 2.62 | 100.0% | 5490 | -0.034 | -0.053 | -0.114 | 0.655 | 0.668 | 0.405 | 3/3 | no | corrected p 0.405 > 0.1 |
| p_funding_avg_7d | positioning | directional | 2.62 | 100.0% | 5490 | -0.022 | -0.056 | -0.092 | 0.793 | 0.684 | 0.622 | 3/3 | no | \|IC7d\| 0.092 < 0.1; corrected p 0.622 > 0.1 |
| p_funding_rank_1y | positioning | directional | 1.67 | 100.0% | 3541 | +0.023 | +0.040 | +0.027 | 0.793 | 0.793 | 0.895 | 1/2 | no | coverage 1.67 years < 2; \|IC7d\| 0.027 < 0.1; corrected p 0.895 > 0.1; same sign in 1 years < 3 |
| p_oi_usd | positioning | directional (OI) | 1.33 | 100.0% | 2811 | -0.095 | -0.159 | -0.266 | 0.169 | 0.169 | 0.135 | 1/2 | no | coverage 1.33 years < 2; corrected p 0.135 > 0.1; same sign in 1 years < 2; a year has the opposite sign with \|IC\| > 0.05 |
| p_oi_chg_24h | positioning | directional (OI) | 1.33 | 99.9% | 2810 | -0.042 | -0.037 | -0.004 | 0.652 | 0.739 | 0.937 | 2/2 | no | coverage 1.33 years < 2; \|IC7d\| 0.004 < 0.1; corrected p 0.937 > 0.1 |
| p_oi_chg_7d | positioning | directional (OI) | 1.31 | 99.9% | 2792 | -0.009 | +0.057 | +0.031 | 0.902 | 0.739 | 0.843 | 1/2 | no | coverage 1.31 years < 2; \|IC7d\| 0.031 < 0.1; corrected p 0.843 > 0.1; same sign in 1 years < 2; a year has the opposite sign with \|IC\| > 0.05 |
| f_cvd_proxy_24h | flow | directional | 2.62 | 99.6% | 5465 | -0.047 | -0.028 | +0.005 | 0.405 | 0.747 | 0.932 | 1/3 | no | \|IC7d\| 0.005 < 0.1; corrected p 0.932 > 0.1; same sign in 1 years < 3 |
| f_cvd_proxy_7d | flow | directional | 2.62 | 100.0% | 5490 | +0.017 | +0.016 | +0.008 | 0.793 | 0.881 | 0.951 | 1/3 | no | \|IC7d\| 0.008 < 0.1; corrected p 0.951 > 0.1; same sign in 1 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| e_hours_to_fomc | events | gate | 2.62 | 100.0% | 5490 | +0.007 | +0.012 | +0.006 | 0.902 | 0.902 | 0.973 | 1/3 | no | no tercile with both sides ≤ -0.1R in 3 years |
| e_hours_since_fomc | events | gate | 2.62 | 100.0% | 5490 | +0.009 | +0.022 | +0.022 | 0.881 | 0.843 | 0.881 | 2/3 | no | no tercile with both sides ≤ -0.1R in 3 years |
| e_hours_to_cpi | events | gate | 2.62 | 100.0% | 5490 | -0.055 | -0.082 | -0.060 | 0.405 | 0.405 | 0.743 | 1/3 | no | no tercile with both sides ≤ -0.1R in 3 years |
| e_hours_since_cpi | events | gate | 2.62 | 100.0% | 5490 | +0.063 | +0.096 | +0.084 | 0.405 | 0.405 | 0.655 | 2/3 | no | no tercile with both sides ≤ -0.1R in 3 years |
| s_fng | sentiment | directional | 2.62 | 100.0% | 5490 | +0.054 | +0.072 | +0.071 | 0.405 | 0.564 | 0.739 | 2/3 | no | \|IC7d\| 0.071 < 0.1; corrected p 0.739 > 0.1; same sign in 2 years < 3; a year has the opposite sign with \|IC\| > 0.05 |
| s_fng_chg_7d | sentiment | directional | 2.62 | 100.0% | 5490 | +0.024 | +0.070 | +0.079 | 0.748 | 0.422 | 0.498 | 2/3 | no | \|IC7d\| 0.079 < 0.1; corrected p 0.498 > 0.1; same sign in 2 years < 3 |

### IC₇d by year (selection window)

| Feature | 2019 | 2020 | 2021 |
|---|---|---|---|
| t_w_sma20_dist | -0.086 | -0.007 | +0.049 |
| t_w_sma50_dist | -0.198 | +0.034 | -0.043 |
| t_w_sma200_dist | -0.203 | -0.040 | -0.091 |
| t_d_sma50_dist | -0.214 | +0.075 | +0.075 |
| t_d_sma200_dist | -0.080 | -0.006 | -0.028 |
| t_w_sma20_slope | -0.003 | +0.036 | -0.051 |
| t_w_sma50_slope | -0.214 | +0.167 | -0.054 |
| t_w_sma200_slope | -0.086 | -0.037 | -0.134 |
| t_d_sma50_slope | -0.036 | -0.074 | +0.087 |
| t_d_sma200_slope | -0.104 | +0.160 | -0.079 |
| m_rsi14_4h | -0.093 | +0.009 | -0.020 |
| m_rsi14_1d | -0.200 | +0.103 | +0.038 |
| m_macd_hist_atr_4h | +0.075 | -0.003 | -0.058 |
| m_macd_hist_atr_1d | -0.144 | +0.189 | +0.005 |
| l_sup_1d_atr | -0.044 | -0.003 | +0.040 |
| l_res_1d_atr | -0.123 | +0.079 | -0.044 |
| l_sup_1w_atr | -0.064 | -0.190 | -0.050 |
| l_res_1w_atr | +0.137 | +0.281 | +0.038 |
| l_room_long_r | +0.074 | +0.126 | +0.063 |
| l_room_short_r | -0.131 | +0.021 | +0.034 |
| l_pdh_atr | +0.032 | +0.002 | +0.021 |
| l_pdl_atr | +0.006 | -0.022 | +0.037 |
| l_pwh_atr | +0.209 | -0.048 | +0.064 |
| l_pwl_atr | +0.164 | -0.036 | +0.050 |
| v_atr_pct_4h | +0.120 | +0.154 | +0.078 |
| v_atr_pct_1d | +0.163 | +0.053 | +0.091 |
| v_atr_pct_rank_1y | +0.136 | +0.203 | +0.068 |
| v_adx_4h | +0.057 | +0.115 | +0.077 |
| v_adx_1d | +0.087 | +0.032 | +0.004 |
| v_di_diff_4h | -0.071 | +0.053 | -0.016 |
| v_di_diff_1d | -0.234 | +0.115 | +0.081 |
| p_funding_8h | -0.333 | -0.096 | -0.043 |
| p_funding_avg_7d | -0.212 | -0.058 | -0.052 |
| p_funding_rank_1y | – | +0.006 | -0.010 |
| p_oi_usd | – | +0.402 | -0.168 |
| p_oi_chg_24h | – | -0.018 | -0.009 |
| p_oi_chg_7d | – | -0.155 | +0.047 |
| f_cvd_proxy_24h | -0.028 | +0.005 | -0.039 |
| f_cvd_proxy_7d | -0.076 | -0.087 | +0.009 |
| e_hours_to_fomc | -0.116 | -0.111 | +0.137 |
| e_hours_since_fomc | +0.155 | +0.130 | -0.130 |
| e_hours_to_cpi | +0.022 | +0.065 | -0.209 |
| e_hours_since_cpi | +0.032 | -0.001 | +0.185 |
| s_fng | -0.159 | +0.079 | +0.049 |
| s_fng_chg_7d | -0.048 | +0.039 | +0.098 |

## 3. Trades

### Full in-sample

No full in-sample trades.

### Nested test (2022 → 2023)

No nested test trades.
