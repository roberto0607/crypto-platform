/**
 * SYNTHETIC out-of-sample data for the OOS tests. No database, no real
 * prices: trending random-walk 4h bars over a chosen span, and one feature
 * whose value is built from the bar's own 7-day forward return (planted),
 * from noise only, or from the negated return (wrong sign). The value is
 * centred on the frozen high cut, so roughly half the rows land in the high
 * tercile.
 */
import type { Candle } from "../../../../../indicators/shared";
import type { StudyData, StudyRow } from "../../studyData";
import { mulberry32 } from "../../stats";

const H4 = 14_400;

export type Signal = "planted" | "noise" | "reversed";

export interface SyntheticOpts {
  feature: string;
  cutHigh: number;
  signal: Signal;
  from?: string;
  toExclusive?: string;
  seed?: number;
}

export function syntheticOos(opts: SyntheticOpts): StudyData {
  const from = Date.parse(`${opts.from ?? "2024-01-01"}T00:00:00Z`) / 1000;
  const toExclusive = Date.parse(`${opts.toExclusive ?? "2026-12-01"}T00:00:00Z`) / 1000;
  const rng = mulberry32(opts.seed ?? 7);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());
  const n = (toExclusive - from) / H4;
  const h4: Candle[] = [];
  let p = 40_000;
  for (let i = 0; i < n; i++) {
    const drift = 0.001 * Math.sign(Math.sin(i / 150));
    const open = p;
    const close = open * Math.exp(drift + 0.004 * gauss());
    h4.push({ time: from + i * H4, open, high: Math.max(open, close) * 1.001, low: Math.min(open, close) * 0.999, close, volume: 1 });
    p = close;
  }
  const rows: StudyRow[] = [];
  for (let k = 0; k < n; k++) {
    const fwd = k + 42 < n ? Math.log(h4[k + 42]!.close / h4[k + 1]!.open) : 0;
    const z = opts.signal === "noise" ? gauss() : (opts.signal === "planted" ? 1 : -1) * fwd * 30 + 0.3 * gauss();
    rows.push({
      barTime: h4[k]!.time,
      k,
      year: new Date(h4[k]!.time * 1000).getUTCFullYear(),
      atr: h4[k]!.close * 0.006,
      values: { [opts.feature]: opts.cutHigh + z },
    });
  }
  return { window: { from, toExclusive }, h4, rows };
}
