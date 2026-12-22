import type { LessonIllustration } from '@meridian/shared';
import { ArrowRight } from 'lucide-react';

const TONE_CLASSES: Record<string, { bar: string; box: string; text: string }> = {
  bull: {
    bar: 'bg-emerald-500',
    box: 'border-emerald-500/30 bg-emerald-500/10',
    text: 'text-emerald-400',
  },
  bear: {
    bar: 'bg-red-500',
    box: 'border-red-500/30 bg-red-500/10',
    text: 'text-red-400',
  },
  accent: {
    bar: 'bg-blue-500',
    box: 'border-blue-500/30 bg-blue-500/10',
    text: 'text-blue-400',
  },
  warn: {
    bar: 'bg-amber-500',
    box: 'border-amber-500/30 bg-amber-500/10',
    text: 'text-amber-400',
  },
  neutral: {
    bar: 'bg-slate-400/70',
    box: 'border-[var(--border-subtle)] bg-[var(--bg-app)]',
    text: 'text-secondary',
  },
};

function IllustrationFooter({ illustration }: { illustration: LessonIllustration }) {
  return (
    <div className="mt-3 space-y-2">
      <p className="text-xs text-secondary leading-relaxed">{illustration.caption}</p>
      {illustration.explanation && illustration.explanation.length > 0 && (
        <ul className="space-y-1 text-xs text-muted border-t border-[var(--border-subtle)] pt-2">
          {illustration.explanation.map((line, i) => (
            <li key={i} className="leading-relaxed">
              • {line}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function IllustrationHeader({ illustration, kindLabel }: { illustration: LessonIllustration; kindLabel: string }) {
  return (
    <div className="mb-3 space-y-0.5">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-400">{kindLabel}</div>
      <h4 className="text-sm font-semibold text-primary">{illustration.title}</h4>
    </div>
  );
}

export function LessonIllustrationChart({ illustration }: { illustration: LessonIllustration }) {
  // 1. Flow diagram (stepped pedagogical process)
  if (illustration.type === 'flow_diagram' && illustration.steps && illustration.steps.length > 0) {
    return (
      <figure className="panel-elevated rounded-xl p-5 my-4">
        <IllustrationHeader illustration={illustration} kindLabel="Schéma de mécanisme" />
        <div className="flex flex-col md:flex-row md:items-stretch gap-2">
          {illustration.steps.map((step, idx) => {
            const tone = TONE_CLASSES[step.tone ?? 'neutral'] ?? TONE_CLASSES.neutral;
            return (
              <div key={idx} className="flex-1 flex flex-col md:flex-row items-center gap-2 min-w-0">
                <div className={`w-full h-full rounded-xl border p-3.5 flex flex-col justify-between gap-1.5 ${tone.box}`}>
                  <div className={`text-xs font-bold leading-snug ${tone.text}`}>{step.label}</div>
                  {step.sublabel && <div className="text-[11px] text-secondary">{step.sublabel}</div>}
                  {step.value && <div className="text-[11px] font-mono-num font-semibold text-primary pt-1">{step.value}</div>}
                </div>
                {idx < illustration.steps!.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-muted shrink-0 rotate-90 md:rotate-0" />
                )}
              </div>
            );
          })}
        </div>
        <IllustrationFooter illustration={illustration} />
      </figure>
    );
  }

  // 2. Distribution / Comparison bars
  if ((illustration.type === 'distribution' || illustration.type === 'profile') && illustration.bars && illustration.bars.length > 0) {
    const maxVal = Math.max(...illustration.bars.map((b) => Math.abs(b.value)), 1);
    const isProfile = illustration.type === 'profile';
    return (
      <figure className="panel-elevated rounded-xl p-5 my-4">
        <IllustrationHeader
          illustration={illustration}
          kindLabel={isProfile ? 'Profil de volume par prix' : 'Comparaison quantitative'}
        />
        <div className="space-y-2.5">
          {illustration.bars.map((b, idx) => {
            const tone = TONE_CLASSES[b.tone ?? 'accent'] ?? TONE_CLASSES.accent;
            const widthPct = Math.max(4, Math.min(100, (Math.abs(b.value) / maxVal) * 100));
            return (
              <div key={idx} className="grid grid-cols-12 items-center gap-3 text-xs">
                <div className="col-span-5 sm:col-span-4 font-medium text-primary truncate">{b.label}</div>
                <div className="col-span-4 sm:col-span-5 h-5 rounded-md bg-[var(--bg-app)] border border-[var(--border-subtle)] overflow-hidden p-0.5">
                  <div
                    className={`h-full rounded-sm transition-all ${tone.bar}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
                <div className={`col-span-3 text-right font-mono-num text-[11px] font-semibold ${tone.text}`}>
                  {b.display ?? b.value}
                </div>
              </div>
            );
          })}
        </div>
        <IllustrationFooter illustration={illustration} />
      </figure>
    );
  }

  // 3. Order Book L2 depth
  if (illustration.type === 'orderbook' && (illustration.bids?.length || illustration.asks?.length)) {
    const bids = illustration.bids ?? [];
    const asks = illustration.asks ?? [];
    const maxSize = Math.max(
      ...bids.map((b) => b.size),
      ...asks.map((a) => a.size),
      1,
    );
    return (
      <figure className="panel-elevated rounded-xl p-5 my-4">
        <IllustrationHeader illustration={illustration} kindLabel="Carnet d’ordres (profondeur)" />
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-semibold uppercase tracking-wide text-emerald-400 pb-1 border-b border-[var(--border-subtle)]">
              <span>Acheteurs (Bid)</span>
              <span>Volume</span>
            </div>
            {bids.map((b, idx) => (
              <div key={idx} className="relative flex items-center justify-between px-2.5 py-1.5 rounded-md overflow-hidden text-xs font-mono-num">
                <div
                  className="absolute inset-y-0 right-0 bg-emerald-500/15"
                  style={{ width: `${Math.max(8, (b.size / maxSize) * 100)}%` }}
                />
                <span className="relative font-semibold text-emerald-400">{b.price}</span>
                <span className="relative text-primary">{b.size}</span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-semibold uppercase tracking-wide text-red-400 pb-1 border-b border-[var(--border-subtle)]">
              <span>Vendeurs (Ask)</span>
              <span>Volume</span>
            </div>
            {asks.map((a, idx) => (
              <div key={idx} className="relative flex items-center justify-between px-2.5 py-1.5 rounded-md overflow-hidden text-xs font-mono-num">
                <div
                  className="absolute inset-y-0 left-0 bg-red-500/15"
                  style={{ width: `${Math.max(8, (a.size / maxSize) * 100)}%` }}
                />
                <span className="relative font-semibold text-red-400">{a.price}</span>
                <span className="relative text-primary">{a.size}</span>
              </div>
            ))}
          </div>
        </div>
        <IllustrationFooter illustration={illustration} />
      </figure>
    );
  }

  // 4. Multi-line series (macro cycles, equity curves)
  if (illustration.type === 'macro_cycle' && illustration.series && illustration.series.length > 0) {
    const width = 640;
    const height = 220;
    const padL = 44;
    const padR = 20;
    const padT = 18;
    const padB = 28;
    const allVals = illustration.series.flatMap((s) => s.values);
    const minV = Math.min(...allVals);
    const maxV = Math.max(...allVals);
    const range = Math.max(0.0001, maxV - minV);
    const vMin = minV - range * 0.1;
    const vMax = maxV + range * 0.1;
    const maxLen = Math.max(...illustration.series.map((s) => s.values.length), 2);
    const xOf = (i: number) => padL + (i / (maxLen - 1)) * (width - padL - padR);
    const yOf = (v: number) => padT + ((vMax - v) / (vMax - vMin)) * (height - padT - padB);

    return (
      <figure className="panel-elevated rounded-xl p-5 my-4">
        <IllustrationHeader illustration={illustration} kindLabel="Courbes comparatives" />
        <div className="flex flex-wrap items-center gap-4 mb-2 text-xs">
          {illustration.series.map((s, idx) => (
            <span key={idx} className="inline-flex items-center gap-1.5 text-secondary">
              <span className="w-3 h-0.5 rounded-full inline-block" style={{ backgroundColor: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-2xl h-auto select-none">
            {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
              const val = vMin + (vMax - vMin) * t;
              const y = yOf(val);
              return (
                <g key={idx}>
                  <line x1={padL} x2={width - padR} y1={y} y2={y} stroke="rgba(148,163,184,0.16)" strokeDasharray="3 3" />
                  <text x={padL - 6} y={y + 3} textAnchor="end" fill="#94a3b8" fontSize="10" className="font-mono-num">
                    {val.toFixed(0)}
                  </text>
                </g>
              );
            })}
            {illustration.series.map((s, sIdx) => {
              const pts = s.values.map((v, i) => `${xOf(i)},${yOf(v)}`).join(' ');
              return (
                <g key={sIdx}>
                  <polyline fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" points={pts} />
                  {s.values.map((v, i) => (
                    <circle key={i} cx={xOf(i)} cy={yOf(v)} r="3" fill={s.color} />
                  ))}
                </g>
              );
            })}
          </svg>
        </div>
        <IllustrationFooter illustration={illustration} />
      </figure>
    );
  }

  // 5. Default: Candlestick chart illustration
  const candles = illustration.candles;
  if (!candles || candles.length === 0) return null;

  const width = 640;
  const height = 240;
  const padL = 52;
  const padR = 148;
  const padT = 24;
  const padB = 34;

  const prices: number[] = [];
  for (const c of candles) prices.push(c.h, c.l);
  for (const lvl of illustration.levels ?? []) prices.push(lvl.price);

  const minP = Math.min(...prices);
  const maxP = Math.max(...prices);
  const range = Math.max(0.0001, maxP - minP);
  const pMin = minP - range * 0.12;
  const pMax = maxP + range * 0.12;

  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const yOf = (p: number) => padT + ((pMax - p) / (pMax - pMin)) * plotH;
  const stepX = plotW / Math.max(1, candles.length);
  const candleW = Math.min(28, stepX * 0.56);

  return (
    <figure className="panel-elevated rounded-xl p-5 my-4">
      <IllustrationHeader illustration={illustration} kindLabel="Illustration graphique annotée" />
      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-2xl h-auto select-none">
          {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
            const p = pMin + (pMax - pMin) * t;
            const y = yOf(p);
            return (
              <g key={idx}>
                <line x1={padL} x2={width - padR} y1={y} y2={y} stroke="rgba(148,163,184,0.14)" strokeDasharray="3 3" />
                <text x={padL - 6} y={y + 3} textAnchor="end" fill="#94a3b8" fontSize="10" className="font-mono-num">
                  {p >= 100 ? p.toFixed(1) : p.toFixed(4)}
                </text>
              </g>
            );
          })}

          {(illustration.levels ?? []).map((lvl, idx) => {
            const y = yOf(lvl.price);
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  x2={width - padR}
                  y1={y}
                  y2={y}
                  stroke={lvl.color}
                  strokeWidth="1.5"
                  strokeDasharray={lvl.style === 'dashed' ? '6 4' : undefined}
                />
                <text x={width - padR + 8} y={y + 3} fill={lvl.color} fontSize="10" fontWeight="600">
                  {lvl.label}
                </text>
              </g>
            );
          })}

          {candles.map((c, i) => {
            const cx = padL + stepX * i + stepX / 2;
            const bull = c.c >= c.o;
            const color = bull ? '#10b981' : '#ef4444';
            const yHigh = yOf(c.h);
            const yLow = yOf(c.l);
            const yTop = yOf(Math.max(c.o, c.c));
            const yBot = yOf(Math.min(c.o, c.c));
            const bodyH = Math.max(3, yBot - yTop);
            return (
              <g key={i}>
                <line x1={cx} x2={cx} y1={yHigh} y2={yLow} stroke={color} strokeWidth="2" />
                <rect x={cx - candleW / 2} y={yTop} width={candleW} height={bodyH} fill={color} rx="2" />
                <text x={cx} y={height - 10} textAnchor="middle" fill="#94a3b8" fontSize="10">
                  {c.label}
                </text>
              </g>
            );
          })}

          {(illustration.annotations ?? []).map((ann, idx) => {
            const c = candles[ann.index];
            if (!c) return null;
            const cx = padL + stepX * ann.index + stepX / 2;
            const y = ann.position === 'above' ? Math.max(14, yOf(c.h) - 8) : Math.min(height - 20, yOf(c.l) + 14);
            return (
              <text key={idx} x={cx} y={y} textAnchor="middle" fill="#60a5fa" fontSize="10" fontWeight="600">
                {ann.text}
              </text>
            );
          })}
        </svg>
      </div>
      <IllustrationFooter illustration={illustration} />
    </figure>
  );
}
