import type { Candle } from './types.js';

export interface IndicatorPoint {
  time: number;
  value: number;
}

export function toHeikinAshi(candles: Candle[]): Candle[] {
  if (candles.length === 0) return [];
  const result: Candle[] = [];
  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    const haClose = (c.open + c.high + c.low + c.close) / 4;
    const prev = result[i - 1];
    const haOpen = prev ? (prev.open + prev.close) / 2 : (c.open + c.close) / 2;
    const haHigh = Math.max(c.high, haOpen, haClose);
    const haLow = Math.min(c.low, haOpen, haClose);
    result.push({
      time: c.time,
      open: haOpen,
      high: haHigh,
      low: haLow,
      close: haClose,
      volume: c.volume,
    });
  }
  return result;
}

export function calcSMA(candles: Candle[], period = 20): IndicatorPoint[] {
  if (period <= 0 || candles.length < period) return [];
  const out: IndicatorPoint[] = [];
  let sum = 0;
  for (let i = 0; i < candles.length; i++) {
    sum += candles[i].close;
    if (i >= period) sum -= candles[i - period].close;
    if (i >= period - 1) {
      out.push({ time: candles[i].time, value: sum / period });
    }
  }
  return out;
}

export function calcEMA(candles: Candle[], period = 20): IndicatorPoint[] {
  if (period <= 0 || candles.length < period) return [];
  const k = 2 / (period + 1);
  let ema = 0;
  for (let i = 0; i < period; i++) ema += candles[i].close;
  ema /= period;
  const out: IndicatorPoint[] = [{ time: candles[period - 1].time, value: ema }];
  for (let i = period; i < candles.length; i++) {
    ema = candles[i].close * k + ema * (1 - k);
    out.push({ time: candles[i].time, value: ema });
  }
  return out;
}

export function calcRSI(candles: Candle[], period = 14): IndicatorPoint[] {
  if (candles.length <= period) return [];
  let gains = 0;
  let losses = 0;
  for (let i = 1; i <= period; i++) {
    const diff = candles[i].close - candles[i - 1].close;
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }
  let avgGain = gains / period;
  let avgLoss = losses / period;
  const out: IndicatorPoint[] = [];
  const firstRs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  out.push({ time: candles[period].time, value: avgLoss === 0 ? 100 : 100 - 100 / (1 + firstRs) });

  for (let i = period + 1; i < candles.length; i++) {
    const diff = candles[i].close - candles[i - 1].close;
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    const rsi = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
    out.push({ time: candles[i].time, value: rsi });
  }
  return out;
}

export function calcMACD(
  candles: Candle[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9,
): { macd: IndicatorPoint[]; signal: IndicatorPoint[]; histogram: IndicatorPoint[] } {
  const fast = calcEMA(candles, fastPeriod);
  const slow = calcEMA(candles, slowPeriod);
  const fastMap = new Map(fast.map((p) => [p.time, p.value]));
  const macdLine: IndicatorPoint[] = [];
  for (const s of slow) {
    const f = fastMap.get(s.time);
    if (f !== undefined) {
      macdLine.push({ time: s.time, value: f - s.value });
    }
  }
  if (macdLine.length < signalPeriod) {
    return { macd: macdLine, signal: [], histogram: [] };
  }
  const k = 2 / (signalPeriod + 1);
  let sig = 0;
  for (let i = 0; i < signalPeriod; i++) sig += macdLine[i].value;
  sig /= signalPeriod;
  const signal: IndicatorPoint[] = [{ time: macdLine[signalPeriod - 1].time, value: sig }];
  const histogram: IndicatorPoint[] = [
    { time: macdLine[signalPeriod - 1].time, value: macdLine[signalPeriod - 1].value - sig },
  ];
  for (let i = signalPeriod; i < macdLine.length; i++) {
    sig = macdLine[i].value * k + sig * (1 - k);
    signal.push({ time: macdLine[i].time, value: sig });
    histogram.push({ time: macdLine[i].time, value: macdLine[i].value - sig });
  }
  return { macd: macdLine, signal, histogram };
}

export function calcBollingerBands(
  candles: Candle[],
  period = 20,
  multiplier = 2,
): { upper: IndicatorPoint[]; middle: IndicatorPoint[]; lower: IndicatorPoint[] } {
  const upper: IndicatorPoint[] = [];
  const middle: IndicatorPoint[] = [];
  const lower: IndicatorPoint[] = [];
  if (candles.length < period) return { upper, middle, lower };
  for (let i = period - 1; i < candles.length; i++) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) sum += candles[j].close;
    const mean = sum / period;
    let sq = 0;
    for (let j = i - period + 1; j <= i; j++) sq += (candles[j].close - mean) ** 2;
    const std = Math.sqrt(sq / period);
    const time = candles[i].time;
    middle.push({ time, value: mean });
    upper.push({ time, value: mean + multiplier * std });
    lower.push({ time, value: mean - multiplier * std });
  }
  return { upper, middle, lower };
}

export function calcStochastic(
  candles: Candle[],
  kPeriod = 14,
  dPeriod = 3,
): { k: IndicatorPoint[]; d: IndicatorPoint[] } {
  const k: IndicatorPoint[] = [];
  if (candles.length < kPeriod) return { k, d: [] };
  for (let i = kPeriod - 1; i < candles.length; i++) {
    let hh = -Infinity;
    let ll = Infinity;
    for (let j = i - kPeriod + 1; j <= i; j++) {
      if (candles[j].high > hh) hh = candles[j].high;
      if (candles[j].low < ll) ll = candles[j].low;
    }
    const denom = hh - ll;
    const val = denom === 0 ? 50 : ((candles[i].close - ll) / denom) * 100;
    k.push({ time: candles[i].time, value: val });
  }
  const d: IndicatorPoint[] = [];
  for (let i = dPeriod - 1; i < k.length; i++) {
    let sum = 0;
    for (let j = i - dPeriod + 1; j <= i; j++) sum += k[j].value;
    d.push({ time: k[i].time, value: sum / dPeriod });
  }
  return { k, d };
}

export function calcATR(candles: Candle[], period = 14): IndicatorPoint[] {
  if (candles.length <= period) return [];
  const trs: number[] = [];
  for (let i = 1; i < candles.length; i++) {
    const c = candles[i];
    const p = candles[i - 1];
    trs.push(Math.max(c.high - c.low, Math.abs(c.high - p.close), Math.abs(c.low - p.close)));
  }
  let atr = trs.slice(0, period).reduce((a, b) => a + b, 0) / period;
  const out: IndicatorPoint[] = [{ time: candles[period].time, value: atr }];
  for (let i = period; i < trs.length; i++) {
    atr = (atr * (period - 1) + trs[i]) / period;
    out.push({ time: candles[i + 1].time, value: atr });
  }
  return out;
}

export function calcADX(
  candles: Candle[],
  period = 14,
): { adx: IndicatorPoint[]; plusDI: IndicatorPoint[]; minusDI: IndicatorPoint[] } {
  if (candles.length <= period * 2) return { adx: [], plusDI: [], minusDI: [] };
  const tr: number[] = [];
  const plusDM: number[] = [];
  const minusDM: number[] = [];
  for (let i = 1; i < candles.length; i++) {
    const cur = candles[i];
    const prev = candles[i - 1];
    tr.push(Math.max(cur.high - cur.low, Math.abs(cur.high - prev.close), Math.abs(cur.low - prev.close)));
    const up = cur.high - prev.high;
    const down = prev.low - cur.low;
    plusDM.push(up > down && up > 0 ? up : 0);
    minusDM.push(down > up && down > 0 ? down : 0);
  }
  let sTR = tr.slice(0, period).reduce((a, b) => a + b, 0);
  let sPlus = plusDM.slice(0, period).reduce((a, b) => a + b, 0);
  let sMinus = minusDM.slice(0, period).reduce((a, b) => a + b, 0);

  const plusDI: IndicatorPoint[] = [];
  const minusDI: IndicatorPoint[] = [];
  const dxList: IndicatorPoint[] = [];

  for (let i = period; i < tr.length; i++) {
    sTR = sTR - sTR / period + tr[i];
    sPlus = sPlus - sPlus / period + plusDM[i];
    sMinus = sMinus - sMinus / period + minusDM[i];
    const pdi = sTR === 0 ? 0 : (100 * sPlus) / sTR;
    const mdi = sTR === 0 ? 0 : (100 * sMinus) / sTR;
    const time = candles[i + 1].time;
    plusDI.push({ time, value: pdi });
    minusDI.push({ time, value: mdi });
    const denom = pdi + mdi;
    dxList.push({ time, value: denom === 0 ? 0 : (100 * Math.abs(pdi - mdi)) / denom });
  }

  if (dxList.length < period) return { adx: [], plusDI, minusDI };
  let adxVal = dxList.slice(0, period).reduce((a, b) => a + b.value, 0) / period;
  const adx: IndicatorPoint[] = [{ time: dxList[period - 1].time, value: adxVal }];
  for (let i = period; i < dxList.length; i++) {
    adxVal = (adxVal * (period - 1) + dxList[i].value) / period;
    adx.push({ time: dxList[i].time, value: adxVal });
  }
  return { adx, plusDI, minusDI };
}

export function calcCCI(candles: Candle[], period = 20): IndicatorPoint[] {
  if (candles.length < period) return [];
  const tp = candles.map((c) => (c.high + c.low + c.close) / 3);
  const out: IndicatorPoint[] = [];
  for (let i = period - 1; i < tp.length; i++) {
    const slice = tp.slice(i - period + 1, i + 1);
    const mean = slice.reduce((a, b) => a + b, 0) / period;
    const mad = slice.reduce((a, b) => a + Math.abs(b - mean), 0) / period;
    const val = mad === 0 ? 0 : (tp[i] - mean) / (0.015 * mad);
    out.push({ time: candles[i].time, value: val });
  }
  return out;
}

export function calcIchimoku(
  candles: Candle[],
  tenkanPeriod = 9,
  kijunPeriod = 26,
  senkouBPeriod = 52,
): {
  tenkan: IndicatorPoint[];
  kijun: IndicatorPoint[];
  senkouA: IndicatorPoint[];
  senkouB: IndicatorPoint[];
} {
  const midpoint = (endIdx: number, len: number): number | null => {
    if (endIdx < len - 1) return null;
    let hi = -Infinity;
    let lo = Infinity;
    for (let i = endIdx - len + 1; i <= endIdx; i++) {
      if (candles[i].high > hi) hi = candles[i].high;
      if (candles[i].low < lo) lo = candles[i].low;
    }
    return (hi + lo) / 2;
  };
  const tenkan: IndicatorPoint[] = [];
  const kijun: IndicatorPoint[] = [];
  const senkouA: IndicatorPoint[] = [];
  const senkouB: IndicatorPoint[] = [];
  for (let i = 0; i < candles.length; i++) {
    const time = candles[i].time;
    const t = midpoint(i, tenkanPeriod);
    const k = midpoint(i, kijunPeriod);
    const sb = midpoint(i, senkouBPeriod);
    if (t !== null) tenkan.push({ time, value: t });
    if (k !== null) kijun.push({ time, value: k });
    if (t !== null && k !== null) senkouA.push({ time, value: (t + k) / 2 });
    if (sb !== null) senkouB.push({ time, value: sb });
  }
  return { tenkan, kijun, senkouA, senkouB };
}

export function calcParabolicSAR(candles: Candle[], step = 0.02, maxStep = 0.2): IndicatorPoint[] {
  if (candles.length < 3) return [];
  let isUp = candles[1].close >= candles[0].close;
  let sar = isUp ? candles[0].low : candles[0].high;
  let ep = isUp ? candles[1].high : candles[1].low;
  let af = step;
  const out: IndicatorPoint[] = [{ time: candles[1].time, value: sar }];

  for (let i = 2; i < candles.length; i++) {
    const c = candles[i];
    sar = sar + af * (ep - sar);
    if (isUp) {
      sar = Math.min(sar, candles[i - 1].low, candles[i - 2].low);
      if (c.low < sar) {
        isUp = false;
        sar = ep;
        ep = c.low;
        af = step;
      } else if (c.high > ep) {
        ep = c.high;
        af = Math.min(maxStep, af + step);
      }
    } else {
      sar = Math.max(sar, candles[i - 1].high, candles[i - 2].high);
      if (c.high > sar) {
        isUp = true;
        sar = ep;
        ep = c.high;
        af = step;
      } else if (c.low < ep) {
        ep = c.low;
        af = Math.min(maxStep, af + step);
      }
    }
    out.push({ time: c.time, value: sar });
  }
  return out;
}

export function calcVWAP(candles: Candle[]): IndicatorPoint[] {
  let cumPV = 0;
  let cumV = 0;
  const out: IndicatorPoint[] = [];
  for (const c of candles) {
    const typical = (c.high + c.low + c.close) / 3;
    const vol = c.volume > 0 ? c.volume : 1;
    cumPV += typical * vol;
    cumV += vol;
    out.push({ time: c.time, value: cumPV / cumV });
  }
  return out;
}

export function calcFibonacciLevels(high: number, low: number, isUptrend = true) {
  const diff = high - low;
  const retracements = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1].map((ratio) => ({
    ratio,
    label: `${(ratio * 100).toFixed(1)}%`,
    price: isUptrend ? high - diff * ratio : low + diff * ratio,
  }));
  const extensions = [1.272, 1.618, 2.0, 2.618].map((ratio) => ({
    ratio,
    label: `${(ratio * 100).toFixed(1)}%`,
    price: isUptrend ? low + diff * ratio : high - diff * ratio,
  }));
  return { retracements, extensions };
}
