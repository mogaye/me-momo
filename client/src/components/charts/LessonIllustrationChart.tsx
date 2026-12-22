import type { LessonIllustration } from '@meridian/shared';

export function LessonIllustrationChart({ illustration }: { illustration: LessonIllustration }) {
  const candles = illustration.candles;
  if (!candles || candles.length === 0) return null;

  const width = 640;
  const height = 240;
  const padL = 48;
  const padR = 130;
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
    <div className="panel-elevated rounded-xl p-4 my-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
          Illustration graphique — {illustration.title}
        </span>
      </div>
      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-2xl h-auto select-none">
          {/* Horizontal grid lines */}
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

          {/* Support / Resistance / Indicator Levels */}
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
                <text x={width - padR + 6} y={y + 3} fill={lvl.color} fontSize="10" fontWeight="600">
                  {lvl.label}
                </text>
              </g>
            );
          })}

          {/* Candlesticks */}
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

          {/* Annotations */}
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
      <p className="text-xs text-secondary mt-2">{illustration.caption}</p>
    </div>
  );
}
