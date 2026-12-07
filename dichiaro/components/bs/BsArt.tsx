import type { ReactElement } from "react";

/**
 * Disegni al tratto in assonometria per le schede nere di "Come funziona" (linee chiare sottili,
 * un solo colore d'accento, un alone morbido). Quattro scene astratte, una per passaggio:
 * 0 raccogli (strati impilati) · 1 leggi (foglio con banda di lettura) · 2 abbina (chip con linee)
 * · 3 conferma (blocco con visto). Disegnati in codice, niente immagini da scaricare.
 */

const C = 0.866;
const W = 600;
const H = 440;

/** Punto in assonometria isometrica: x verso destra-basso, y verso sinistra-basso, z verso l'alto. */
function p(x: number, y: number, z = 0, ox = W / 2, oy = 250): [number, number] {
  return [ox + (x - y) * C, oy + (x + y) * 0.5 - z];
}
const pts = (a: [number, number][]) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
/** Quadrato orizzontale centrato in (cx, cy) con lato s, alla quota z. */
function sq(cx: number, cy: number, s: number, z = 0) {
  const h = s / 2;
  return pts([p(cx - h, cy - h, z), p(cx + h, cy - h, z), p(cx + h, cy + h, z), p(cx - h, cy + h, z)]);
}
function line(a: [number, number], b: [number, number]) {
  return { x1: a[0], y1: a[1], x2: b[0], y2: b[1] };
}

const L = "rgb(255 255 255 / 0.26)";
const L2 = "rgb(255 255 255 / 0.12)";
const A = "var(--bs-acc)";

function Glow({ id, cy = 300 }: { id: string; cy?: number }) {
  return (
    <>
      <defs>
        <radialGradient id={id} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--bs-acc)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--bs-acc)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={W / 2} cy={cy} rx="230" ry="120" fill={`url(#${id})`} />
    </>
  );
}

function Stack() {
  const layers = [0, 22, 44, 66, 88];
  return (
    <>
      <Glow id="g0" cy={290} />
      {[300, 250, 200].map((s, i) => (
        <polygon key={s} points={sq(0, 0, s, -10)} fill="none" stroke={L2} strokeDasharray={i === 0 ? "3 6" : undefined} />
      ))}
      {layers.map((z, i) => {
        const top = i === layers.length - 1;
        return (
          <polygon
            key={z}
            points={sq(0, 0, 150, z)}
            fill={top ? "rgb(255 255 255 / 0.04)" : "#000"}
            stroke={top ? A : L}
            strokeWidth={top ? 1.4 : 1}
          />
        );
      })}
      {[-30, 0, 30].map((y, i) => (
        <line key={y} {...line(p(-45, y, 88), p(i === 1 ? 20 : 45, y, 88))} stroke={A} strokeWidth="1.4" strokeLinecap="round" />
      ))}
      {[-75, 75].map((x) => (
        <line key={x} {...line(p(x, 75, 0), p(x, 75, 88))} stroke={L2} />
      ))}
    </>
  );
}

function Sheet() {
  const z = 70;
  return (
    <>
      <Glow id="g1" cy={300} />
      <polygon points={sq(0, 0, 230, 0)} fill="none" stroke={L2} strokeDasharray="3 6" />
      <polygon
        points={pts([p(-80, -110, z), p(80, -110, z), p(80, 110, z), p(-80, 110, z)])}
        fill="rgb(255 255 255 / 0.035)"
        stroke={L}
      />
      {[-80, -55, -30, -5, 20, 45, 70].map((y, i) => (
        <line
          key={y}
          {...line(p(-60, y, z), p(i % 3 === 2 ? 10 : 55, y, z))}
          stroke={i === 3 ? A : L}
          strokeWidth={i === 3 ? 1.6 : 1}
          strokeLinecap="round"
        />
      ))}
      {/* banda di lettura */}
      <polygon points={pts([p(-95, -12, z + 2), p(95, -12, z + 2), p(95, 4, z + 2), p(-95, 4, z + 2)])} fill={A} opacity="0.18" />
      {/* tasselli estratti */}
      {[0, 1, 2].map((k) => {
        const cx = 160 + k * 10;
        const cy = -60 + k * 55;
        return (
          <g key={k}>
            <line {...line(p(60, cy, z), p(cx - 18, cy, z + 30))} stroke={L2} strokeDasharray="2 5" />
            <polygon points={sq(cx, cy, 34, z + 30)} fill="#000" stroke={k === 1 ? A : L} />
          </g>
        );
      })}
    </>
  );
}

function Chip() {
  const z = 30;
  const rays: ReactElement[] = [];
  for (let k = -3; k <= 3; k++) {
    const o = k * 16;
    rays.push(<line key={`a${k}`} {...line(p(55, o, z - 6), p(240, o, 0))} stroke={k === 1 || k === -2 ? A : L} strokeWidth={k === 1 || k === -2 ? 1.3 : 1} />);
    rays.push(<line key={`b${k}`} {...line(p(o, 55, z - 6), p(o, 240, 0))} stroke={k === 0 || k === 2 ? A : L} strokeWidth={k === 0 || k === 2 ? 1.3 : 1} />);
  }
  return (
    <>
      <Glow id="g2" cy={290} />
      {rays}
      <polygon points={sq(0, 0, 120, 0)} fill="#000" stroke={L} />
      <polygon points={sq(0, 0, 120, z)} fill="#050505" stroke={L} />
      {[-60, 60].map((x) => (
        <line key={x} {...line(p(x, 60, 0), p(x, 60, z))} stroke={L} />
      ))}
      <line {...line(p(60, -60, 0), p(60, -60, z))} stroke={L} />
      <polygon points={sq(0, 0, 92, z)} fill="none" stroke={A} strokeDasharray="4 5" />
      {[-24, -8, 8, 24].map((y) => (
        <line key={y} {...line(p(-30, y, z), p(30, y, z))} stroke={L} />
      ))}
    </>
  );
}

function Block() {
  const s = 110;
  const h = 130;
  const top = (z: number) => sq(0, 0, s, z);
  const left = pts([p(-s / 2, s / 2, 0), p(s / 2, s / 2, 0), p(s / 2, s / 2, h), p(-s / 2, s / 2, h)]);
  const right = pts([p(s / 2, -s / 2, 0), p(s / 2, s / 2, 0), p(s / 2, s / 2, h), p(s / 2, -s / 2, h)]);
  return (
    <>
      <Glow id="g3" cy={300} />
      {[0, 30, 60].map((z, i) => (
        <polygon key={z} points={sq(0, 0, 230, z - 20)} fill="none" stroke={i === 1 ? A : L2} strokeDasharray={i === 0 ? "3 6" : undefined} />
      ))}
      <defs>
        <linearGradient id="gb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a3a3a" />
          <stop offset="100%" stopColor="#0a0a0a" />
        </linearGradient>
        <linearGradient id="gc" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1f1f1f" />
          <stop offset="100%" stopColor="#050505" />
        </linearGradient>
      </defs>
      <polygon points={left} fill="url(#gc)" stroke={L} />
      <polygon points={right} fill="url(#gb)" stroke={L} />
      <polygon points={top(h)} fill="#2a2a2a" stroke={L} />
      <polyline
        points={pts([p(-22, 2, h), p(-4, 18, h), p(26, -20, h)])}
        fill="none"
        stroke={A}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

const scenes = [Stack, Sheet, Chip, Block];

export function BsArt({ n }: { n: number }) {
  const Scene = scenes[n % scenes.length];
  return (
    <svg className="bs-art" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMax meet">
      <Scene />
    </svg>
  );
}
