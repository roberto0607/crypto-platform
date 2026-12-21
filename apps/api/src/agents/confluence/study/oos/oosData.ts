/**
 * The OOS exam's data, the same way studyData.ts loads the in-sample data:
 * backfilled setup_features rows and the Coinbase 1h bars rolled up to 4h.
 * Only the window [start, endExclusive) of the pre-registration, and only
 * ATR plus the registered hypotheses' columns. Nothing closing after the
 * window's end is read.
 *
 * oosDataExtent reads max timestamps and counts only (no prices or feature
 * values), so the runner can refuse an incomplete backfill before it reads
 * any OOS value.
 */
import { pool } from "../../../../db/pool";
import { loadFeatureCandles } from "../../featureCandleRepo";
import { rollup4h } from "../../featureCandles";
import { FEATURE_COLUMNS } from "../../featureColumns";
import type { StudyData, StudyRow } from "../studyData";
import type { OosPreregistration } from "./oosParams";

const sec = (iso: string) => Date.parse(iso) / 1000;

export async function oosDataExtent(o: OosPreregistration): Promise<{ lastFeatureBar: number | null; lastH4Bar: number | null }> {
  const bar = o.data.barSeconds;
  const f = await pool.query<{ t: string | null }>(
    `SELECT extract(epoch FROM max(bar_time))::bigint::text AS t
       FROM setup_features WHERE symbol = $1 AND feature_version = $2 AND origin = $3`,
    [o.data.symbol, o.data.featureVersion, o.data.origin],
  );
  const c = await pool.query<{ t: string | null }>(
    `SELECT extract(epoch FROM max(ts))::bigint::text AS t FROM feature_candles WHERE symbol = $1 AND timeframe = '1h'`,
    [o.data.symbol],
  );
  const lastFeatureBar = f.rows[0]?.t ? Number(f.rows[0].t) : null;
  const last1h = c.rows[0]?.t ? Number(c.rows[0].t) : null;
  let lastH4Bar: number | null = null;
  if (last1h !== null) {
    // the 4h bucket of the last 1h bar counts only if all four of its hours are stored
    const bucket = Math.floor(last1h / bar) * bar;
    const n = await pool.query<{ n: string }>(
      `SELECT count(*)::text AS n FROM feature_candles
        WHERE symbol = $1 AND timeframe = '1h' AND ts >= to_timestamp($2::double precision) AND ts < to_timestamp($3::double precision)`,
      [o.data.symbol, bucket, bucket + bar],
    );
    lastH4Bar = Number(n.rows[0]!.n) === 4 ? bucket : bucket - bar;
  }
  return { lastFeatureBar, lastH4Bar };
}

export async function loadOosData(o: OosPreregistration): Promise<StudyData> {
  const from = sec(o.window.start);
  const toExclusive = sec(o.window.endExclusive);
  const bar = o.data.barSeconds;
  const known = new Set<string>(FEATURE_COLUMNS.map((c) => c.name));
  const cols = [...new Set(o.hypotheses.map((h) => h.feature))];
  for (const c of cols) if (!known.has(c)) throw new Error(`unknown feature column ${c}`);

  const h4 = rollup4h(await loadFeatureCandles(o.data.symbol, "1h", toExclusive)).filter((c) => c.time + bar <= toExclusive);
  const index = new Map(h4.map((c, i) => [c.time, i]));
  const { rows } = await pool.query(
    `SELECT extract(epoch FROM bar_time)::bigint::text AS t, atr14_4h, ${cols.join(", ")}
       FROM setup_features
      WHERE symbol = $1 AND feature_version = $2 AND origin = $3
        AND bar_time >= to_timestamp($4::double precision)
        AND bar_time + interval '4 hours' <= to_timestamp($5::double precision)
      ORDER BY bar_time`,
    [o.data.symbol, o.data.featureVersion, o.data.origin, from, toExclusive],
  );
  const out: StudyRow[] = [];
  for (const r of rows) {
    const barTime = Number(r.t);
    const k = index.get(barTime);
    if (k === undefined) continue; // no 4h candle for it (a gap in the 1h data)
    const values: Record<string, number | null> = {};
    for (const c of cols) values[c] = r[c] === null ? null : Number(r[c]);
    out.push({ barTime, k, year: new Date(barTime * 1000).getUTCFullYear(), atr: r.atr14_4h === null ? null : Number(r.atr14_4h), values });
  }
  return { window: { from, toExclusive }, h4, rows: out };
}
