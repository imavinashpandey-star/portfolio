import type { ComponentType } from 'react';
import { motion } from 'motion/react';
import type { GlyphKind } from '../data/profile';

const MONO = 'JetBrains Mono, monospace';
const LINE = '#3a3a40';
const INK = '#f5f5f2';
const ACC = '#8ba8ff';
const DIM = '#6e6e76';

const draw = (i: number) => ({
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { duration: 0.9, delay: 0.05 * i, ease: [0.16, 1, 0.3, 1] as const },
});

/** Web: nested responsive frames — the breakpoints this site is designed for. */
function Web() {
  const frames = [
    { w: 320, h: 220, label: '1440' },
    { w: 200, h: 250, label: '768' },
    { w: 96, h: 190, label: '375' },
  ];
  return (
    <g>
      {frames.map((f, i) => (
        <g key={f.label}>
          <motion.rect x={200 - f.w / 2} y={200 - f.h / 2} width={f.w} height={f.h} fill="none" stroke={i === 2 ? ACC : LINE} {...draw(i)} />
          <text x={200 - f.w / 2 + 6} y={200 - f.h / 2 - 6} fill={i === 2 ? ACC : DIM} fontFamily={MONO} fontSize="10" letterSpacing="1">
            {f.label}
          </text>
        </g>
      ))}
      {[0, 1, 2, 3].map((r) => (
        <motion.line key={r} x1={164} x2={r % 2 ? 214 : 236} y1={150 + r * 22} y2={150 + r * 22} stroke={r === 0 ? INK : DIM} strokeWidth={r === 0 ? 3 : 1.5} {...draw(r + 3)} />
      ))}
      <motion.rect x={164} y={244} width={72} height={30} fill="none" stroke={DIM} {...draw(7)} />
      <text x={200} y={340} fill={DIM} fontFamily={MONO} fontSize="10" textAnchor="middle" letterSpacing="1.5">
        {'</> RESPONSIVE'}
      </text>
    </g>
  );
}

/** Python: indentation is syntax — blocks drawn as nested bars. */
function Python() {
  const rows = [
    [0, 150], [1, 120], [2, 170], [2, 90], [1, 140], [0, 110], [1, 160], [1, 100],
  ];
  return (
    <g>
      <text x={70} y={86} fill={ACC} fontFamily={MONO} fontSize="14">{'>>>'}</text>
      {rows.map(([d, w], i) => (
        <g key={i}>
          {Array.from({ length: d }, (_, k) => (
            <line key={k} x1={78 + k * 32} x2={78 + k * 32} y1={112 + i * 28} y2={128 + i * 28} stroke={LINE} />
          ))}
          <motion.line x1={96 + d * 32} x2={96 + d * 32 + w} y1={120 + i * 28} y2={120 + i * 28} stroke={d === 0 ? INK : i === 2 ? ACC : DIM} strokeWidth={d === 0 ? 2.5 : 1.5} {...draw(i)} />
          <text x={60} y={124 + i * 28} fill="#45454b" fontFamily={MONO} fontSize="9" textAnchor="end">{i + 1}</text>
        </g>
      ))}
      <text x={200} y={360} fill={DIM} fontFamily={MONO} fontSize="10" textAnchor="middle" letterSpacing="1.5">INDENT = STRUCTURE</text>
    </g>
  );
}

/** Java: a small class diagram — inheritance and encapsulation. */
function Java() {
  const box = (x: number, y: number, name: string, accent: boolean, i: number) => (
    <g>
      <motion.rect x={x} y={y} width={130} height={92} fill="#0b0b0c" stroke={accent ? ACC : LINE} {...draw(i)} />
      <line x1={x} x2={x + 130} y1={y + 26} y2={y + 26} stroke={LINE} />
      <line x1={x} x2={x + 130} y1={y + 58} y2={y + 58} stroke={LINE} />
      <text x={x + 10} y={y + 17} fill={accent ? ACC : INK} fontFamily={MONO} fontSize="10" letterSpacing="0.5">{name}</text>
      <text x={x + 10} y={y + 46} fill={DIM} fontFamily={MONO} fontSize="9">- field</text>
      <text x={x + 10} y={y + 78} fill={DIM} fontFamily={MONO} fontSize="9">+ method()</text>
    </g>
  );
  return (
    <g>
      {box(135, 60, 'class Object', false, 0)}
      {box(55, 240, 'class A', true, 1)}
      {box(215, 240, 'class B', false, 2)}
      <motion.path d="M120 240 V200 H280 V240 M200 200 V164" fill="none" stroke={DIM} {...draw(3)} />
      <path d="M192 166 L200 152 L208 166 Z" fill="#0b0b0c" stroke={DIM} />
      <text x={200} y={364} fill={DIM} fontFamily={MONO} fontSize="10" textAnchor="middle" letterSpacing="1.5">EXTENDS · ENCAPSULATES</text>
    </g>
  );
}

/** AI: a tiny layered network — input, hidden, output. */
function AI() {
  const layers = [4, 5, 3, 1];
  const pts = layers.map((n, l) =>
    Array.from({ length: n }, (_, k) => ({ x: 80 + l * 80, y: 200 + (k - (n - 1) / 2) * 52 })),
  );
  let idx = 0;
  return (
    <g>
      {pts.slice(0, -1).map((layer, l) =>
        layer.map((a) =>
          pts[l + 1].map((b) => {
            const i = idx++;
            const hot = (i * 7) % 5 === 0;
            return <motion.line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={hot ? ACC : LINE} strokeOpacity={hot ? 0.8 : 1} {...draw(i % 10)} />;
          }),
        ),
      )}
      {pts.flat().map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={i === pts.flat().length - 1 ? 7 : 5} fill="#0b0b0c" stroke={i === pts.flat().length - 1 ? ACC : INK} strokeWidth="1.25" />
      ))}
      {['IN', 'H1', 'H2', 'OUT'].map((t, l) => (
        <text key={t} x={80 + l * 80} y={350} fill={DIM} fontFamily={MONO} fontSize="9" textAnchor="middle" letterSpacing="1">{t}</text>
      ))}
    </g>
  );
}

const MAP: Record<GlyphKind, ComponentType> = { web: Web, python: Python, java: Java, ai: AI };

export function Glyph({ kind, className = '' }: { kind: GlyphKind; className?: string }) {
  const G = MAP[kind];
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true">
      <G />
    </svg>
  );
}
