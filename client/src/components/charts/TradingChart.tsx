import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarSeries,
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  LineSeries,
  createChart,
  type IChartApi,
  type IPriceLine,
  type ISeriesApi,
  type Time,
} from 'lightweight-charts';
import {
  calcADX,
  calcATR,
  calcBollingerBands,
  calcCCI,
  calcEMA,
  calcFibonacciLevels,
  calcIchimoku,
  calcMACD,
  calcParabolicSAR,
  calcRSI,
  calcSMA,
  calcStochastic,
  calcVWAP,
  toHeikinAshi,
  type Asset,
  type Candle,
  type ChartDrawing,
  type DataFreshness,
  type Position,
  type Quote,
  type Timeframe,
} from '@meridian/shared';
import {
  Activity,
  Camera,
  Circle,
  Eraser,
  Maximize2,
  Minimize2,
  Minus,
  MousePointer,
  MoveUpRight,
  Palette,
  Sliders,
  Square,
  TrendingUp,
  Type,
} from 'lucide-react';
import { apiFetch } from '../../lib/api.js';
import { useAuth } from '../../contexts/AuthContext.js';

export type IndicatorId =
  | 'sma'
  | 'ema'
  | 'bollinger'
  | 'vwap'
  | 'ichimoku'
  | 'psar'
  | 'fibonacci'
  | 'rsi'
  | 'macd'
  | 'stochastic'
  | 'atr'
  | 'adx'
  | 'cci';

export interface ActiveIndicatorConfig {
  id: IndicatorId;
  enabled: boolean;
  label: string;
  pane: 'main' | 'sub';
  params: Record<string, number>;
}

const DEFAULT_INDICATORS: ActiveIndicatorConfig[] = [
  { id: 'ema', enabled: false, label: 'EMA (Moyenne Mobile Exp.)', pane: 'main', params: { period: 20 } },
  { id: 'sma', enabled: false, label: 'SMA (Moyenne Mobile Simple)', pane: 'main', params: { period: 50 } },
  { id: 'bollinger', enabled: false, label: 'Bandes de Bollinger', pane: 'main', params: { period: 20, stdDev: 2 } },
  { id: 'vwap', enabled: false, label: 'VWAP (Prix Moyen Pondéré Volume)', pane: 'main', params: { dummy: 1 } },
  { id: 'ichimoku', enabled: false, label: 'Ichimoku Kinko Hyo', pane: 'main', params: { tenkan: 9, kijun: 26, senkouB: 52 } },
  { id: 'psar', enabled: false, label: 'Parabolic SAR', pane: 'main', params: { step: 0.02, max: 0.2 } },
  { id: 'fibonacci', enabled: false, label: 'Fibonacci Auto (Retracements)', pane: 'main', params: { lookback: 80 } },
  { id: 'rsi', enabled: false, label: 'RSI (Relative Strength Index)', pane: 'sub', params: { period: 14 } },
  { id: 'macd', enabled: false, label: 'MACD', pane: 'sub', params: { fast: 12, slow: 26, signal: 9 } },
  { id: 'stochastic', enabled: false, label: 'Stochastique', pane: 'sub', params: { k: 14, d: 3 } },
  { id: 'atr', enabled: false, label: 'ATR (Average True Range)', pane: 'sub', params: { period: 14 } },
  { id: 'adx', enabled: false, label: 'ADX & DMI (+DI / -DI)', pane: 'sub', params: { period: 14 } },
  { id: 'cci', enabled: false, label: 'CCI (Commodity Channel Index)', pane: 'sub', params: { period: 20 } },
];

type DrawingTool = ChartDrawing['toolType'] | 'cursor';

const DRAWING_TOOLS: Array<{ id: DrawingTool; label: string; icon: React.ReactNode; clicksNeeded: number }> = [
  { id: 'cursor', label: 'Curseur / Navigation', icon: <MousePointer className="w-3.5 h-3.5" />, clicksNeeded: 0 },
  { id: 'hline', label: 'Ligne horizontale', icon: <Minus className="w-3.5 h-3.5" />, clicksNeeded: 1 },
  { id: 'vline', label: 'Ligne verticale', icon: <span className="text-xs font-bold">|</span>, clicksNeeded: 1 },
  { id: 'trendline', label: 'Ligne de tendance', icon: <TrendingUp className="w-3.5 h-3.5" />, clicksNeeded: 2 },
  { id: 'ray', label: 'Rayon', icon: <MoveUpRight className="w-3.5 h-3.5" />, clicksNeeded: 2 },
  { id: 'channel', label: 'Canal parallèle', icon: <span className="text-[10px] font-bold">∥</span>, clicksNeeded: 2 },
  { id: 'rectangle', label: 'Rectangle', icon: <Square className="w-3.5 h-3.5" />, clicksNeeded: 2 },
  { id: 'circle', label: 'Cercle', icon: <Circle className="w-3.5 h-3.5" />, clicksNeeded: 2 },
  { id: 'arrow', label: 'Flèche', icon: <MoveUpRight className="w-3.5 h-3.5 text-amber-400" />, clicksNeeded: 2 },
  { id: 'support_zone', label: 'Zone de support', icon: <span className="text-[10px] font-bold text-emerald-400">SUP</span>, clicksNeeded: 2 },
  { id: 'resistance_zone', label: 'Zone de résistance', icon: <span className="text-[10px] font-bold text-red-400">RES</span>, clicksNeeded: 2 },
  { id: 'fib_retracement', label: 'Retracement Fibonacci', icon: <span className="text-[10px] font-bold text-amber-300">FibR</span>, clicksNeeded: 2 },
  { id: 'fib_extension', label: 'Extension Fibonacci', icon: <span className="text-[10px] font-bold text-purple-300">FibE</span>, clicksNeeded: 2 },
  { id: 'text', label: 'Texte / Annotation', icon: <Type className="w-3.5 h-3.5" />, clicksNeeded: 1 },
];

interface TradingChartProps {
  asset: Asset;
  candles: Candle[];
  timeframe: Timeframe;
  onTimeframeChange: (tf: Timeframe) => void;
  liveQuote?: Quote;
  freshness?: DataFreshness;
  source?: string;
  openPositions?: Position[];
  onChartSnapshot?: (dataUrl: string) => void;
  onPricePicked?: (price: number) => void;
  height?: number;
  compact?: boolean;
  isReplayMode?: boolean;
}

export function TradingChart({
  asset,
  candles,
  timeframe,
  onTimeframeChange,
  liveQuote,
  freshness,
  source,
  openPositions = [],
  onChartSnapshot,
  onPricePicked,
  height = 500,
  compact = false,
  isReplayMode = false,
}: TradingChartProps) {
  const { user, profile } = useAuth();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const mainSeriesRef = useRef<ISeriesApi<'Candlestick' | 'Bar' | 'Line'> | null>(null);
  const volSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const priceLinesRef = useRef<IPriceLine[]>([]);
  const overlaySvgRef = useRef<SVGSVGElement | null>(null);

  const [chartType, setChartType] = useState<'candles' | 'bars' | 'line' | 'heikin_ashi'>(
    profile?.chartPreferences?.chartType || 'candles',
  );
  const [upColor, setUpColor] = useState(profile?.chartPreferences?.upColor || '#10b981');
  const [downColor, setDownColor] = useState(profile?.chartPreferences?.downColor || '#ef4444');
  const [showGrid, setShowGrid] = useState(profile?.chartPreferences?.showGrid ?? true);
  const [showVolume, setShowVolume] = useState(profile?.chartPreferences?.showVolume ?? true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [indicators, setIndicators] = useState<ActiveIndicatorConfig[]>(DEFAULT_INDICATORS);
  const [showIndicatorsMenu, setShowIndicatorsMenu] = useState(false);
  const [showStyleMenu, setShowStyleMenu] = useState(false);

  const [activeTool, setActiveTool] = useState<DrawingTool>('cursor');
  const [drawings, setDrawings] = useState<ChartDrawing[]>([]);
  const [draftPoints, setDraftPoints] = useState<Array<{ time: number; price: number }>>([]);
  const [svgTick, setSvgTick] = useState(0); // forces SVG redraw on pan/zoom/resize

  const [hoverHud, setHoverHud] = useState<{
    o: number;
    h: number;
    l: number;
    c: number;
    v: number;
    timeLabel: string;
  } | null>(null);

  // Load saved drawings from backend for authenticated users
  useEffect(() => {
    if (!user || isReplayMode) {
      setDrawings([]);
      return;
    }
    void apiFetch<ChartDrawing[]>(
      `/trading/drawings?symbol=${encodeURIComponent(asset.symbol)}&timeframe=${encodeURIComponent(timeframe)}`,
    )
      .then(setDrawings)
      .catch(() => {});
  }, [user, asset.symbol, timeframe, isReplayMode]);

  const displayCandles = useMemo(() => {
    if (chartType === 'heikin_ashi') return toHeikinAshi(candles);
    return candles;
  }, [candles, chartType]);

  // Build / rebuild chart cleanly when structural chart options or active indicators change
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const isLight = document.documentElement.classList.contains('light');
    const bgColor = isLight ? '#ffffff' : '#05070a';
    const textColor = isLight ? '#475569' : '#94a3b8';
    const gridColor = showGrid
      ? isLight
        ? 'rgba(15, 23, 42, 0.05)'
        : 'rgba(148, 163, 184, 0.055)'
      : 'transparent';

    const subPanesCount = indicators.filter((ind) => ind.enabled && ind.pane === 'sub').length;
    const totalHeight = compact ? height : height + subPanesCount * 115;

    const chart = createChart(el, {
      width: el.clientWidth,
      height: totalHeight,
      layout: {
        background: { type: ColorType.Solid, color: bgColor },
        textColor,
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: gridColor },
        horzLines: { color: gridColor },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: 'rgba(56, 189, 248, 0.45)', width: 1 },
        horzLine: { color: 'rgba(56, 189, 248, 0.45)', width: 1 },
      },
      rightPriceScale: {
        borderColor: isLight ? '#cbd5e1' : 'rgba(148, 163, 184, 0.14)',
        autoScale: true,
      },
      timeScale: {
        borderColor: isLight ? '#cbd5e1' : 'rgba(148, 163, 184, 0.14)',
        timeVisible: true,
        secondsVisible: timeframe === '1s' || timeframe === '1m',
      },
      localization: {
        priceFormatter: (p: number) => p.toFixed(asset.decimals),
      },
    });
    chartRef.current = chart;

    let mainSeries: ISeriesApi<'Candlestick' | 'Bar' | 'Line'>;
    if (chartType === 'line') {
      mainSeries = chart.addSeries(LineSeries, {
        color: '#3b82f6',
        lineWidth: 2,
      });
      mainSeries.setData(displayCandles.map((c) => ({ time: c.time as Time, value: c.close })));
    } else if (chartType === 'bars') {
      mainSeries = chart.addSeries(BarSeries, {
        upColor,
        downColor,
      });
      mainSeries.setData(
        displayCandles.map((c) => ({
          time: c.time as Time,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        })),
      );
    } else {
      mainSeries = chart.addSeries(CandlestickSeries, {
        upColor,
        downColor,
        borderUpColor: upColor,
        borderDownColor: downColor,
        wickUpColor: upColor,
        wickDownColor: downColor,
      });
      mainSeries.setData(
        displayCandles.map((c) => ({
          time: c.time as Time,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        })),
      );
    }
    mainSeriesRef.current = mainSeries;

    // Volume overlay
    if (showVolume && displayCandles.length > 0) {
      const volSeries = chart.addSeries(HistogramSeries, {
        priceFormat: { type: 'volume' },
        priceScaleId: '',
      });
      volSeries.priceScale().applyOptions({
        scaleMargins: { top: 0.82, bottom: 0 },
      });
      volSeries.setData(
        displayCandles.map((c) => ({
          time: c.time as Time,
          value: c.volume,
          color: c.close >= c.open ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.25)',
        })),
      );
      volSeriesRef.current = volSeries;
    } else {
      volSeriesRef.current = null;
    }

    // Main-pane overlay indicators
    for (const ind of indicators.filter((x) => x.enabled && x.pane === 'main')) {
      if (ind.id === 'ema') {
        const s = chart.addSeries(LineSeries, { color: '#3b82f6', lineWidth: 2, title: `EMA(${ind.params.period})` });
        s.setData(calcEMA(displayCandles, ind.params.period).map((p) => ({ time: p.time as Time, value: p.value })));
      } else if (ind.id === 'sma') {
        const s = chart.addSeries(LineSeries, { color: '#f59e0b', lineWidth: 2, title: `SMA(${ind.params.period})` });
        s.setData(calcSMA(displayCandles, ind.params.period).map((p) => ({ time: p.time as Time, value: p.value })));
      } else if (ind.id === 'bollinger') {
        const bb = calcBollingerBands(displayCandles, ind.params.period, ind.params.stdDev);
        chart.addSeries(LineSeries, { color: '#a855f7', lineWidth: 1, title: 'BB Sup' }).setData(
          bb.upper.map((p) => ({ time: p.time as Time, value: p.value })),
        );
        chart.addSeries(LineSeries, { color: '#c084fc', lineWidth: 1, lineStyle: 2, title: 'BB Mid' }).setData(
          bb.middle.map((p) => ({ time: p.time as Time, value: p.value })),
        );
        chart.addSeries(LineSeries, { color: '#a855f7', lineWidth: 1, title: 'BB Inf' }).setData(
          bb.lower.map((p) => ({ time: p.time as Time, value: p.value })),
        );
      } else if (ind.id === 'vwap') {
        chart.addSeries(LineSeries, { color: '#06b6d4', lineWidth: 2, title: 'VWAP' }).setData(
          calcVWAP(displayCandles).map((p) => ({ time: p.time as Time, value: p.value })),
        );
      } else if (ind.id === 'ichimoku') {
        const ich = calcIchimoku(displayCandles, ind.params.tenkan, ind.params.kijun, ind.params.senkouB);
        chart.addSeries(LineSeries, { color: '#ef4444', lineWidth: 1, title: 'Tenkan' }).setData(
          ich.tenkan.map((p) => ({ time: p.time as Time, value: p.value })),
        );
        chart.addSeries(LineSeries, { color: '#3b82f6', lineWidth: 1, title: 'Kijun' }).setData(
          ich.kijun.map((p) => ({ time: p.time as Time, value: p.value })),
        );
        chart.addSeries(LineSeries, { color: 'rgba(16,185,129,0.7)', lineWidth: 1, lineStyle: 2, title: 'Senkou A' }).setData(
          ich.senkouA.map((p) => ({ time: p.time as Time, value: p.value })),
        );
        chart.addSeries(LineSeries, { color: 'rgba(239,68,68,0.7)', lineWidth: 1, lineStyle: 2, title: 'Senkou B' }).setData(
          ich.senkouB.map((p) => ({ time: p.time as Time, value: p.value })),
        );
      } else if (ind.id === 'psar') {
        const sar = calcParabolicSAR(displayCandles, ind.params.step, ind.params.max);
        chart.addSeries(LineSeries, { color: '#eab308', lineWidth: 1, lineStyle: 3, title: 'PSAR' }).setData(
          sar.map((p) => ({ time: p.time as Time, value: p.value })),
        );
      } else if (ind.id === 'fibonacci' && displayCandles.length > 10) {
        const slice = displayCandles.slice(-Math.min(displayCandles.length, ind.params.lookback || 80));
        const hi = Math.max(...slice.map((c) => c.high));
        const lo = Math.min(...slice.map((c) => c.low));
        const fib = calcFibonacciLevels(hi, lo, slice[slice.length - 1].close >= slice[0].open);
        for (const lvl of fib.retracements) {
          mainSeries.createPriceLine({
            price: lvl.price,
            color: lvl.ratio === 0.618 || lvl.ratio === 0.5 ? '#f59e0b' : 'rgba(245, 158, 11, 0.45)',
            lineWidth: 1,
            lineStyle: 2,
            axisLabelVisible: true,
            title: `Fib ${lvl.label}`,
          });
        }
      }
    }

    // Sub-pane oscillator indicators
    for (const ind of indicators.filter((x) => x.enabled && x.pane === 'sub')) {
      const pane = chart.addPane();
      if (ind.id === 'rsi') {
        const s = pane.addSeries(LineSeries, { color: '#a855f7', lineWidth: 2, title: `RSI(${ind.params.period})` });
        s.setData(calcRSI(displayCandles, ind.params.period).map((p) => ({ time: p.time as Time, value: p.value })));
        s.createPriceLine({ price: 70, color: 'rgba(239,68,68,0.6)', lineWidth: 1, lineStyle: 2, axisLabelVisible: false, title: '70' });
        s.createPriceLine({ price: 30, color: 'rgba(16,185,129,0.6)', lineWidth: 1, lineStyle: 2, axisLabelVisible: false, title: '30' });
      } else if (ind.id === 'macd') {
        const m = calcMACD(displayCandles, ind.params.fast, ind.params.slow, ind.params.signal);
        pane.addSeries(HistogramSeries, { title: 'Hist' }).setData(
          m.histogram.map((p) => ({
            time: p.time as Time,
            value: p.value,
            color: p.value >= 0 ? 'rgba(16,185,129,0.6)' : 'rgba(239,68,68,0.6)',
          })),
        );
        pane.addSeries(LineSeries, { color: '#3b82f6', lineWidth: 2, title: 'MACD' }).setData(
          m.macd.map((p) => ({ time: p.time as Time, value: p.value })),
        );
        pane.addSeries(LineSeries, { color: '#f97316', lineWidth: 1, title: 'Signal' }).setData(
          m.signal.map((p) => ({ time: p.time as Time, value: p.value })),
        );
      } else if (ind.id === 'stochastic') {
        const st = calcStochastic(displayCandles, ind.params.k, ind.params.d);
        pane.addSeries(LineSeries, { color: '#38bdf8', lineWidth: 2, title: '%K' }).setData(
          st.k.map((p) => ({ time: p.time as Time, value: p.value })),
        );
        pane.addSeries(LineSeries, { color: '#f43f5e', lineWidth: 1, title: '%D' }).setData(
          st.d.map((p) => ({ time: p.time as Time, value: p.value })),
        );
      } else if (ind.id === 'atr') {
        pane.addSeries(LineSeries, { color: '#f59e0b', lineWidth: 2, title: `ATR(${ind.params.period})` }).setData(
          calcATR(displayCandles, ind.params.period).map((p) => ({ time: p.time as Time, value: p.value })),
        );
      } else if (ind.id === 'adx') {
        const adx = calcADX(displayCandles, ind.params.period);
        pane.addSeries(LineSeries, { color: '#eab308', lineWidth: 2, title: 'ADX' }).setData(
          adx.adx.map((p) => ({ time: p.time as Time, value: p.value })),
        );
        pane.addSeries(LineSeries, { color: '#10b981', lineWidth: 1, title: '+DI' }).setData(
          adx.plusDI.map((p) => ({ time: p.time as Time, value: p.value })),
        );
        pane.addSeries(LineSeries, { color: '#ef4444', lineWidth: 1, title: '-DI' }).setData(
          adx.minusDI.map((p) => ({ time: p.time as Time, value: p.value })),
        );
      } else if (ind.id === 'cci') {
        pane.addSeries(LineSeries, { color: '#22d3ee', lineWidth: 2, title: `CCI(${ind.params.period})` }).setData(
          calcCCI(displayCandles, ind.params.period).map((p) => ({ time: p.time as Time, value: p.value })),
        );
      }
    }

    chart.timeScale().fitContent();

    chart.subscribeCrosshairMove((param) => {
      if (!param.time) {
        setHoverHud(null);
        return;
      }
      const tNum = Number(param.time);
      const found = displayCandles.find((c) => c.time === tNum);
      if (found) {
        setHoverHud({
          o: found.open,
          h: found.high,
          l: found.low,
          c: found.close,
          v: found.volume,
          timeLabel: new Date(found.time * 1000).toLocaleString('fr-FR'),
        });
      }
    });

    const bumpSvg = () => setSvgTick((n) => n + 1);
    chart.timeScale().subscribeVisibleLogicalRangeChange(bumpSvg);
    chart.timeScale().subscribeSizeChange(bumpSvg);

    const ro = new ResizeObserver(() => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: containerRef.current.clientWidth });
        bumpSvg();
      }
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      mainSeriesRef.current = null;
    };
  }, [asset.symbol, asset.decimals, timeframe, chartType, upColor, downColor, showGrid, showVolume, indicators, height, compact, displayCandles.length > 0 ? displayCandles[0]?.time : 0]);

  // Smooth incremental candle update on live tick or replay step without destroying chart pan/zoom
  useEffect(() => {
    const series = mainSeriesRef.current;
    if (!series || displayCandles.length === 0) return;
    const last = displayCandles[displayCandles.length - 1];
    const updatedClose = liveQuote && !isReplayMode && liveQuote.price > 0 ? liveQuote.price : last.close;
    const patchedLast = {
      ...last,
      close: updatedClose,
      high: Math.max(last.high, updatedClose),
      low: Math.min(last.low, updatedClose),
    };
    if (chartType === 'line') {
      (series as ISeriesApi<'Line'>).update({ time: patchedLast.time as Time, value: patchedLast.close });
    } else {
      (series as ISeriesApi<'Candlestick' | 'Bar'>).update({
        time: patchedLast.time as Time,
        open: patchedLast.open,
        high: patchedLast.high,
        low: patchedLast.low,
        close: patchedLast.close,
      });
    }
    setSvgTick((n) => n + 1);
  }, [displayCandles, liveQuote?.price, chartType, isReplayMode]);

  // Render open position Entry / SL / TP price lines dynamically
  useEffect(() => {
    const series = mainSeriesRef.current;
    if (!series) return;
    for (const pl of priceLinesRef.current) {
      try {
        series.removePriceLine(pl);
      } catch {
        // ignore
      }
    }
    priceLinesRef.current = [];

    for (const pos of openPositions.filter((p) => p.symbol === asset.symbol && p.status === 'OPEN')) {
      priceLinesRef.current.push(
        series.createPriceLine({
          price: pos.entryPrice,
          color: '#3b82f6',
          lineWidth: 2,
          lineStyle: 0,
          axisLabelVisible: true,
          title: `${pos.side} ${pos.lotSize}`,
        }),
      );
      if (pos.stopLoss) {
        priceLinesRef.current.push(
          series.createPriceLine({
            price: pos.stopLoss,
            color: '#ef4444',
            lineWidth: 1,
            lineStyle: 2,
            axisLabelVisible: true,
            title: 'SL',
          }),
        );
      }
      if (pos.takeProfit) {
        priceLinesRef.current.push(
          series.createPriceLine({
            price: pos.takeProfit,
            color: '#10b981',
            lineWidth: 1,
            lineStyle: 2,
            axisLabelVisible: true,
            title: 'TP',
          }),
        );
      }
    }
  }, [openPositions, asset.symbol, displayCandles.length]);

  // Drawing canvas click handler
  const handleOverlayClick = useCallback(
    async (e: React.MouseEvent<SVGSVGElement>) => {
      if (activeTool === 'cursor' || !chartRef.current || !mainSeriesRef.current) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const price = mainSeriesRef.current.coordinateToPrice(y);
      const timeVal = chartRef.current.timeScale().coordinateToTime(x);
      if (price === null) return;

      const snappedTime = timeVal ? Number(timeVal) : displayCandles[displayCandles.length - 1]?.time || Math.floor(Date.now() / 1000);
      const pt = { time: snappedTime, price: Number(price.toFixed(asset.decimals)) };

      if (onPricePicked) onPricePicked(pt.price);

      const toolDef = DRAWING_TOOLS.find((t) => t.id === activeTool);
      const needed = toolDef?.clicksNeeded ?? 2;
      const nextPts = [...draftPoints, pt];

      if (nextPts.length < needed) {
        setDraftPoints(nextPts);
        return;
      }

      let annotationText: string | undefined;
      if (activeTool === 'text') {
        const input = window.prompt('Texte de l’annotation :', 'Zone clé');
        if (!input) {
          setDraftPoints([]);
          return;
        }
        annotationText = input;
      }

      const color =
        activeTool === 'support_zone'
          ? '#10b981'
          : activeTool === 'resistance_zone'
            ? '#ef4444'
            : activeTool === 'fib_retracement' || activeTool === 'fib_extension'
              ? '#f59e0b'
              : '#60a5fa';

      const newDrawingData = { points: nextPts, color, text: annotationText, lineWidth: 2 };
      setDraftPoints([]);

      if (user && !isReplayMode) {
        try {
          const saved = await apiFetch<ChartDrawing>('/trading/drawings', {
            method: 'POST',
            body: JSON.stringify({
              symbol: asset.symbol,
              timeframe,
              toolType: activeTool,
              data: newDrawingData,
            }),
          });
          setDrawings((prev) => [...prev, saved]);
        } catch {
          // fallback local
        }
      } else {
        setDrawings((prev) => [
          ...prev,
          {
            id: `local-${Date.now()}`,
            symbol: asset.symbol,
            timeframe,
            toolType: activeTool as ChartDrawing['toolType'],
            data: newDrawingData,
            createdAt: new Date().toISOString(),
          },
        ]);
      }
      setActiveTool('cursor');
    },
    [activeTool, draftPoints, asset.symbol, asset.decimals, timeframe, user, isReplayMode, displayCandles, onPricePicked],
  );

  const deleteDrawing = async (id: string) => {
    setDrawings((prev) => prev.filter((d) => d.id !== id));
    if (user && !id.startsWith('local-')) {
      void apiFetch(`/trading/drawings/${id}`, { method: 'DELETE' }).catch(() => {});
    }
  };

  const clearAllDrawings = async () => {
    const cur = [...drawings];
    setDrawings([]);
    for (const d of cur) {
      if (user && !d.id.startsWith('local-')) {
        void apiFetch(`/trading/drawings/${d.id}`, { method: 'DELETE' }).catch(() => {});
      }
    }
  };

  const handleScreenshot = () => {
    if (!chartRef.current) return;
    const canvas = chartRef.current.takeScreenshot();
    const url = canvas.toDataURL('image/png');
    if (onChartSnapshot) {
      onChartSnapshot(url);
    } else {
      const a = document.createElement('a');
      a.href = url;
      a.download = `meridian-${asset.symbol}-${timeframe}.png`;
      a.click();
    }
  };

  const toggleFullscreen = () => {
    if (!wrapperRef.current) return;
    if (!document.fullscreenElement) {
      void wrapperRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      void document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Convert drawing model coordinates -> SVG screen pixels
  const toScreen = (pt: { time: number; price: number }) => {
    if (!chartRef.current || !mainSeriesRef.current) return null;
    const x = chartRef.current.timeScale().timeToCoordinate(pt.time as Time);
    const y = mainSeriesRef.current.priceToCoordinate(pt.price);
    if (x === null || y === null) return null;
    return { x: Number(x), y: Number(y) };
  };

  const ALL_TF: Timeframe[] = ['1s', '1m', '3m', '5m', '15m', '30m', '1h', '2h', '4h', '1d', '1w', '1M'];
  const freshnessLabel =
    freshness === 'REALTIME'
      ? { text: 'Temps réel', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' }
      : freshness === 'DELAYED'
        ? { text: 'Différées', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' }
        : freshness === 'HISTORICAL'
          ? { text: isReplayMode ? 'Replay Historique' : 'Historiques / Marché fermé', cls: 'bg-blue-500/15 text-blue-400 border-blue-500/30' }
          : { text: 'Indisponibles', cls: 'bg-red-500/15 text-red-400 border-red-500/30' };

  return (
    <div ref={wrapperRef} className="panel rounded-xl overflow-hidden flex flex-col">
      {/* Top Chart Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 pr-2 border-r border-[var(--border-subtle)]">
            <span className="font-bold text-sm">{asset.displaySymbol}</span>
            <span className={`text-[11px] px-2 py-0.5 rounded-full border ${freshnessLabel.cls}`}>
              {freshnessLabel.text}
            </span>
            {source && <span className="text-[11px] text-muted hidden sm:inline">({source})</span>}
          </div>

          {/* Timeframes — only enable supported ones! */}
          <div className="flex items-center gap-0.5 flex-wrap">
            {ALL_TF.filter((tf) => asset.supportedTimeframes.includes(tf)).map((tf) => (
              <button
                key={tf}
                onClick={() => onTimeframeChange(tf)}
                className={`px-2 py-1 rounded text-xs font-medium transition ${
                  timeframe === tf
                    ? 'bg-blue-600 text-white'
                    : 'text-secondary hover:bg-[var(--bg-hover)] hover:text-primary'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap relative">
          {/* Chart type */}
          <select
            value={chartType}
            onChange={(e) => setChartType(e.target.value as typeof chartType)}
            className="bg-[var(--bg-panel)] border border-[var(--border-subtle)] rounded px-2 py-1 text-xs text-primary"
            aria-label="Type de graphique"
          >
            <option value="candles">Chandeliers</option>
            <option value="heikin_ashi">Heikin Ashi</option>
            <option value="bars">Barres OHLC</option>
            <option value="line">Ligne</option>
          </select>

          {/* Indicators menu */}
          <button
            onClick={() => {
              setShowIndicatorsMenu((v) => !v);
              setShowStyleMenu(false);
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
          >
            <Activity className="w-3.5 h-3.5 text-blue-400" />
            <span>Indicateurs ({indicators.filter((i) => i.enabled).length})</span>
          </button>

          {/* Style customizer */}
          <button
            onClick={() => {
              setShowStyleMenu((v) => !v);
              setShowIndicatorsMenu(false);
            }}
            className="p-1.5 rounded border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
            title="Couleurs & Grille"
          >
            <Palette className="w-3.5 h-3.5" />
          </button>

          {/* Snapshot */}
          <button
            onClick={handleScreenshot}
            className="p-1.5 rounded border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
            title={onChartSnapshot ? 'Capturer pour le Journal' : 'Télécharger capture PNG'}
          >
            <Camera className="w-3.5 h-3.5" />
          </button>

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
            title="Plein écran"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          {/* Indicators Popover */}
          {showIndicatorsMenu && (
            <div className="absolute right-0 top-9 z-40 w-80 max-h-96 overflow-y-auto panel-elevated rounded-xl shadow-2xl p-3 border border-[var(--border-strong)]">
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-[var(--border-subtle)]">
                <span className="text-xs font-semibold flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-blue-400" /> Indicateurs techniques
                </span>
                <button onClick={() => setShowIndicatorsMenu(false)} className="text-xs text-muted hover:text-primary">
                  Fermer
                </button>
              </div>
              <div className="space-y-2">
                {indicators.map((ind) => (
                  <div key={ind.id} className="p-2 rounded-lg bg-[var(--bg-panel)] border border-[var(--border-subtle)]">
                    <label className="flex items-center justify-between cursor-pointer text-xs font-medium">
                      <span>{ind.label}</span>
                      <input
                        type="checkbox"
                        checked={ind.enabled}
                        onChange={() =>
                          setIndicators((prev) =>
                            prev.map((x) => (x.id === ind.id ? { ...x, enabled: !x.enabled } : x)),
                          )
                        }
                        className="accent-blue-500"
                      />
                    </label>
                    {ind.enabled && Object.keys(ind.params).some((k) => k !== 'dummy') && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {Object.entries(ind.params)
                          .filter(([k]) => k !== 'dummy')
                          .map(([key, val]) => (
                            <label key={key} className="text-[11px] text-secondary flex items-center gap-1">
                              <span>{key}:</span>
                              <input
                                type="number"
                                step={key === 'step' || key === 'max' ? 0.01 : 1}
                                value={val}
                                onChange={(e) => {
                                  const num = Number(e.target.value);
                                  if (!Number.isFinite(num) || num <= 0) return;
                                  setIndicators((prev) =>
                                    prev.map((x) =>
                                      x.id === ind.id ? { ...x, params: { ...x.params, [key]: num } } : x,
                                    ),
                                  );
                                }}
                                className="w-14 bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded px-1 py-0.5 text-[11px]"
                              />
                            </label>
                          ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Style Popover */}
          {showStyleMenu && (
            <div className="absolute right-0 top-9 z-40 w-64 panel-elevated rounded-xl shadow-2xl p-3 border border-[var(--border-strong)] space-y-2.5 text-xs">
              <div className="flex justify-between font-semibold">
                <span>Apparence graphique</span>
                <button onClick={() => setShowStyleMenu(false)} className="text-muted">✕</button>
              </div>
              <label className="flex items-center justify-between">
                <span>Bougies haussières</span>
                <input type="color" value={upColor} onChange={(e) => setUpColor(e.target.value)} />
              </label>
              <label className="flex items-center justify-between">
                <span>Bougies baissières</span>
                <input type="color" value={downColor} onChange={(e) => setDownColor(e.target.value)} />
              </label>
              <label className="flex items-center justify-between">
                <span>Afficher la grille</span>
                <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />
              </label>
              <label className="flex items-center justify-between">
                <span>Afficher le volume</span>
                <input type="checkbox" checked={showVolume} onChange={(e) => setShowVolume(e.target.checked)} />
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Drawing Tools Strip */}
      {!compact && (
        <div className="flex items-center gap-1 px-3 py-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] overflow-x-auto">
          <span className="text-[11px] text-muted mr-1 shrink-0">Dessin :</span>
          {DRAWING_TOOLS.map((tool) => (
            <button
              key={tool.id}
              onClick={() => {
                setActiveTool(tool.id);
                setDraftPoints([]);
              }}
              title={tool.label}
              className={`px-2 py-1 rounded text-xs flex items-center gap-1 shrink-0 transition ${
                activeTool === tool.id
                  ? 'bg-blue-600 text-white'
                  : 'text-secondary hover:bg-[var(--bg-hover)] hover:text-primary'
              }`}
            >
              {tool.icon}
            </button>
          ))}
          {drawings.length > 0 && (
            <button
              onClick={clearAllDrawings}
              className="ml-auto px-2 py-1 rounded text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-1 shrink-0"
              title="Effacer tous les dessins"
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Effacer ({drawings.length})</span>
            </button>
          )}
        </div>
      )}

      {/* Chart Canvas + Interactive SVG Drawing Layer */}
      <div className="relative w-full">
        {/* OHLC Crosshair HUD */}
        <div className="pointer-events-none absolute top-2 left-3 z-20 flex flex-wrap items-center gap-3 text-[11px] font-mono-num bg-[var(--bg-app)]/75 backdrop-blur-sm px-2.5 py-1 rounded border border-[var(--border-subtle)]">
          {hoverHud ? (
            <>
              <span className="text-secondary">{hoverHud.timeLabel}</span>
              <span>O <strong className="text-primary">{hoverHud.o.toFixed(asset.decimals)}</strong></span>
              <span>H <strong className="text-emerald-400">{hoverHud.h.toFixed(asset.decimals)}</strong></span>
              <span>L <strong className="text-red-400">{hoverHud.l.toFixed(asset.decimals)}</strong></span>
              <span>C <strong className="text-primary">{hoverHud.c.toFixed(asset.decimals)}</strong></span>
              <span>V <strong className="text-blue-400">{hoverHud.v.toFixed(2)}</strong></span>
            </>
          ) : displayCandles.length > 0 ? (
            <>
              <span className="text-secondary">{asset.name}</span>
              <span>
                Dernier :{' '}
                <strong className="text-primary">
                  {(liveQuote && !isReplayMode && liveQuote.price > 0
                    ? liveQuote.price
                    : displayCandles[displayCandles.length - 1].close
                  ).toFixed(asset.decimals)}
                </strong>
              </span>
              {activeTool !== 'cursor' && (
                <span className="text-amber-400 font-sans">
                  Cliquez sur le graphique pour placer : {DRAWING_TOOLS.find((t) => t.id === activeTool)?.label}
                </span>
              )}
            </>
          ) : (
            <span className="text-amber-400">Chargement des données de marché…</span>
          )}
        </div>

        <div ref={containerRef} className="w-full" />

        {/* Synchronized SVG Drawing Overlay */}
        <svg
          ref={overlaySvgRef}
          key={svgTick}
          onClick={handleOverlayClick}
          className={`absolute inset-0 w-full h-full z-10 ${
            activeTool === 'cursor' ? 'pointer-events-none' : 'cursor-crosshair pointer-events-auto'
          }`}
        >
          {drawings.map((d) => {
            const pts = d.data.points.map(toScreen).filter((p): p is { x: number; y: number } => p !== null);
            if (pts.length === 0) return null;
            const color = d.data.color || '#60a5fa';

            if (d.toolType === 'hline') {
              return (
                <g key={d.id} className="pointer-events-auto cursor-pointer" onDoubleClick={() => void deleteDrawing(d.id)}>
                  <line x1={0} x2="100%" y1={pts[0].y} y2={pts[0].y} stroke={color} strokeWidth={2} />
                  <text x={10} y={pts[0].y - 5} fill={color} fontSize="11" className="font-mono-num">
                    {d.data.points[0].price.toFixed(asset.decimals)} (double-clic suppr.)
                  </text>
                </g>
              );
            }
            if (d.toolType === 'vline') {
              return (
                <line
                  key={d.id}
                  x1={pts[0].x}
                  x2={pts[0].x}
                  y1={0}
                  y2="100%"
                  stroke={color}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
              );
            }
            if (d.toolType === 'text') {
              return (
                <text
                  key={d.id}
                  x={pts[0].x}
                  y={pts[0].y}
                  fill={color}
                  fontSize="12"
                  fontWeight="600"
                  className="pointer-events-auto cursor-pointer"
                  onDoubleClick={() => void deleteDrawing(d.id)}
                >
                  {d.data.text || 'Note'}
                </text>
              );
            }
            if (pts.length < 2) return null;
            const [p1, p2] = pts;

            if (d.toolType === 'trendline' || d.toolType === 'arrow') {
              return (
                <g key={d.id}>
                  <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={color} strokeWidth={2} />
                  <circle cx={p1.x} cy={p1.y} r={3.5} fill={color} />
                  <circle cx={p2.x} cy={p2.y} r={3.5} fill={color} />
                </g>
              );
            }
            if (d.toolType === 'ray') {
              const dx = p2.x - p1.x;
              const dy = p2.y - p1.y;
              const scale = 8;
              return (
                <line x1={p1.x} y1={p1.y} x2={p1.x + dx * scale} y2={p1.y + dy * scale} stroke={color} strokeWidth={2} />
              );
            }
            if (d.toolType === 'channel') {
              return (
                <g key={d.id}>
                  <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={color} strokeWidth={2} />
                  <line x1={p1.x} y1={p1.y + 40} x2={p2.x} y2={p2.y + 40} stroke={color} strokeWidth={2} strokeDasharray="4 4" />
                </g>
              );
            }
            if (d.toolType === 'rectangle' || d.toolType === 'support_zone' || d.toolType === 'resistance_zone') {
              const rx = Math.min(p1.x, p2.x);
              const ry = Math.min(p1.y, p2.y);
              const rw = Math.max(4, Math.abs(p2.x - p1.x));
              const rh = Math.max(4, Math.abs(p2.y - p1.y));
              return (
                <rect
                  key={d.id}
                  x={rx}
                  y={ry}
                  width={rw}
                  height={rh}
                  fill={`${color}22`}
                  stroke={color}
                  strokeWidth={1.5}
                />
              );
            }
            if (d.toolType === 'circle') {
              const r = Math.hypot(p2.x - p1.x, p2.y - p1.y);
              return <circle key={d.id} cx={p1.x} cy={p1.y} r={r} fill={`${color}18`} stroke={color} strokeWidth={1.5} />;
            }
            if (d.toolType === 'fib_retracement' || d.toolType === 'fib_extension') {
              const rawP1 = d.data.points[0].price;
              const rawP2 = d.data.points[1].price;
              const hi = Math.max(rawP1, rawP2);
              const lo = Math.min(rawP1, rawP2);
              const fib = calcFibonacciLevels(hi, lo, rawP2 >= rawP1);
              const levels = d.toolType === 'fib_retracement' ? fib.retracements : [...fib.retracements, ...fib.extensions];
              const leftX = Math.min(p1.x, p2.x);
              const rightX = Math.max(p1.x, p2.x, leftX + 160);
              return (
                <g key={d.id}>
                  {levels.map((lvl) => {
                    const yy = mainSeriesRef.current?.priceToCoordinate(lvl.price);
                    if (yy == null) return null;
                    return (
                      <g key={lvl.label}>
                        <line x1={leftX} x2={rightX} y1={Number(yy)} y2={Number(yy)} stroke="#f59e0b" strokeDasharray="3 3" strokeWidth={1} />
                        <text x={rightX + 4} y={Number(yy) + 3} fill="#f59e0b" fontSize="10" className="font-mono-num">
                          {lvl.label} ({lvl.price.toFixed(asset.decimals)})
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            }
            return null;
          })}
        </svg>
      </div>
    </div>
  );
}
