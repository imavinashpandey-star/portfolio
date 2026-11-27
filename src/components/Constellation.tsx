import { useLayoutEffect, useRef, useState } from 'react';
import { useAnimationFrame, useInView, useReducedMotion } from 'motion/react';

/**
 * Abstract hero figure: four focus areas travel on tilted orbits around a
 * nested-square core, linked to a fixed lattice of smaller nodes. The network
 * re-wires itself as nodes move — a quiet metaphor for learning by connecting
 * ideas. Pure SVG; positions are written straight to the DOM each frame.
 */

interface Primary { id: string; label: string; rx: number; ry: number; tilt: number; speed: number; phase: number }

const PRIMARY: Primary[] = [
  { id: 'web', label: '01 WEB', rx: 230, ry: 92, tilt: -18, speed: 0.00011, phase: 0.4 },
  { id: 'py', label: '02 PYTHON', rx: 175, ry: 120, tilt: 32, speed: 0.00016, phase: 2.5 },
  { id: 'java', label: '03 JAVA', rx: 110, ry: 215, tilt: 8, speed: 0.00009, phase: 4.2 },
  { id: 'ai', label: '04 AI', rx: 255, ry: 160, tilt: 62, speed: 0.00007, phase: 5.6 },
];

// Fixed secondary nodes (polar: radius, degrees)
const SECONDARY: [number, number][] = [
  [272, 12], [272, 74], [272, 141], [272, 203], [272, 262], [272, 318],
  [150, 40], [150, 160], [150, 280], [70, 100], [70, 220], [70, 340],
];
const S = SECONDARY.map(([r, d]) => ({ x: r * Math.cos((d * Math.PI) / 180), y: r * Math.sin((d * Math.PI) / 180) }));

// Static lattice edges between secondaries
const LATTICE: [number, number][] = [[0, 6], [6, 1], [2, 7], [7, 3], [4, 8], [8, 5], [6, 9], [7, 10], [8, 11], [9, 10], [10, 11], [11, 9]];

const LINKS_PER_PRIMARY = 3;
const NEAR = 175; // max distance for a dynamic link

function posOf(p: Primary, clock: number) {
  const t = p.phase + clock * p.speed;
  const x0 = p.rx * Math.cos(t);
  const y0 = p.ry * Math.sin(t);
  const a = (p.tilt * Math.PI) / 180;
  return { x: x0 * Math.cos(a) - y0 * Math.sin(a), y: x0 * Math.sin(a) + y0 * Math.cos(a), depth: Math.sin(t) };
}

export function Constellation({ className = '' }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const nodeRefs = useRef<(SVGGElement | null)[]>([]);
  const linkRefs = useRef<(SVGLineElement | null)[]>([]);
  const ringRefs = useRef<(SVGLineElement | null)[]>([]);
  const clock = useRef(0);
  const [hover, setHover] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const inView = useInView(svg);

  const draw = () => {
    const pts = PRIMARY.map((p) => posOf(p, clock.current));
    pts.forEach((pt, i) => {
      const g = nodeRefs.current[i];
      if (g) {
        g.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
        g.style.opacity = String(0.55 + 0.45 * ((pt.depth + 1) / 2));
      }
      // links from this primary to its nearest secondaries
      const near = S.map((s, j) => ({ j, d: Math.hypot(s.x - pt.x, s.y - pt.y) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, LINKS_PER_PRIMARY);
      near.forEach(({ j, d }, k) => {
        const l = linkRefs.current[i * LINKS_PER_PRIMARY + k];
        if (!l) return;
        l.setAttribute('x1', pt.x.toFixed(1));
        l.setAttribute('y1', pt.y.toFixed(1));
        l.setAttribute('x2', S[j].x.toFixed(1));
        l.setAttribute('y2', S[j].y.toFixed(1));
        l.style.opacity = String(Math.max(0, 1 - d / NEAR));
      });
    });
    // ring connecting the four primaries
    pts.forEach((pt, i) => {
      const n = pts[(i + 1) % pts.length];
      const l = ringRefs.current[i];
      if (!l) return;
      l.setAttribute('x1', pt.x.toFixed(1));
      l.setAttribute('y1', pt.y.toFixed(1));
      l.setAttribute('x2', n.x.toFixed(1));
      l.setAttribute('y2', n.y.toFixed(1));
    });
  };

  useLayoutEffect(draw, []);

  useAnimationFrame((_, delta) => {
    if (reduce || !inView) return;
    clock.current += Math.min(delta, 64) * (hover === null ? 1 : 0.2);
    draw();
  });

  return (
    <svg
      ref={svg}
      viewBox="-310 -310 620 620"
      className={`overflow-visible ${className}`}
      role="img"
      aria-label="Abstract diagram: four focus areas — web, Python, Java and AI — orbiting a central core and linked by a network of nodes."
    >
      {/* measuring frame */}
      <g stroke="#29292d" strokeWidth="1" fill="none" vectorEffect="non-scaling-stroke">
        <circle r="272" className="spin-140r" strokeDasharray="2 6" />
        <circle r="150" />
        <circle r="70" strokeDasharray="1 4" />
        {PRIMARY.map((p) => (
          <ellipse key={p.id} rx={p.rx} ry={p.ry} transform={`rotate(${p.tilt})`} stroke="#232327" />
        ))}
        <path d="M-300 0H-282M282 0H300M0 -300V-282M0 282V300" stroke="#3a3a40" />
      </g>

      {/* degree ticks on the outer ring */}
      <g className="spin-90" stroke="#34343a">
        {Array.from({ length: 72 }, (_, i) => {
          const a = (i * 5 * Math.PI) / 180;
          const r1 = 284;
          const r2 = i % 6 === 0 ? 294 : 289;
          return <line key={i} x1={r1 * Math.cos(a)} y1={r1 * Math.sin(a)} x2={r2 * Math.cos(a)} y2={r2 * Math.sin(a)} />;
        })}
      </g>

      {/* lattice */}
      <g stroke="#2e2e33" strokeWidth="1">
        {LATTICE.map(([a, b], i) => (
          <line key={i} x1={S[a].x} y1={S[a].y} x2={S[b].x} y2={S[b].y} />
        ))}
      </g>
      <g fill="#0b0b0c" stroke="#55555c">
        {S.map((s, i) => (
          <rect key={i} x={s.x - 2.5} y={s.y - 2.5} width="5" height="5" />
        ))}
      </g>

      {/* dynamic links */}
      <g stroke="#8ba8ff" strokeWidth="1" strokeOpacity="0.55">
        {Array.from({ length: PRIMARY.length * LINKS_PER_PRIMARY }, (_, i) => (
          <line
            key={i}
            ref={(el) => {
              linkRefs.current[i] = el;
            }}
            strokeOpacity={hover === null || Math.floor(i / LINKS_PER_PRIMARY) === hover ? 0.6 : 0.12}
          />
        ))}
      </g>
      <g stroke="#f5f5f2" strokeOpacity="0.16" strokeDasharray="3 5">
        {PRIMARY.map((p, i) => (
          <line
            key={p.id}
            ref={(el) => {
              ringRefs.current[i] = el;
            }}
          />
        ))}
      </g>

      {/* core: nested squares, the "structure" being built */}
      <g fill="none" stroke="#f5f5f2">
        <rect x="-26" y="-26" width="52" height="52" strokeOpacity="0.5" />
        <rect x="-26" y="-26" width="52" height="52" transform="rotate(45)" strokeOpacity="0.22" />
        <rect x="-12" y="-12" width="24" height="24" stroke="#8ba8ff" className="spin-90" />
        <circle r="2.5" fill="#8ba8ff" stroke="none" className="pulse-dot" />
      </g>
      <text x="34" y="-34" fill="#6e6e76" fontFamily="JetBrains Mono, monospace" fontSize="9" letterSpacing="1.2">
        CORE / CURIOSITY
      </text>

      {/* primary nodes */}
      {PRIMARY.map((p, i) => (
        <g
          key={p.id}
          ref={(el) => {
            nodeRefs.current[i] = el;
          }}
          onPointerEnter={() => setHover(i)}
          onPointerLeave={() => setHover(null)}
          style={{ cursor: 'default' }}
        >
          <circle r="16" fill="transparent" />
          <circle r={hover === i ? 7 : 5} fill={hover === i ? '#8ba8ff' : '#0b0b0c'} stroke="#8ba8ff" strokeWidth="1.25" style={{ transition: 'r .3s, fill .3s' }} />
          <circle r="11" fill="none" stroke="#8ba8ff" strokeOpacity={hover === i ? 0.5 : 0} style={{ transition: 'stroke-opacity .3s' }} />
          <line x1="8" y1="-8" x2="22" y2="-22" stroke="#55555c" />
          <text x="26" y="-25" fill={hover === i ? '#f5f5f2' : '#a1a1aa'} fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.4">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
