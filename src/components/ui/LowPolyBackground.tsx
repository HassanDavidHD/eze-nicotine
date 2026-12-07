/**
 * Luxury teal backdrop: a smooth gradient (#009B95 → #006865) with a very
 * subtle low-contrast facet overlay, so copy and the tin always stand out.
 * The facet mesh is generated once with a seeded PRNG, so server and client
 * output are identical.
 */

const VIEW_W = 1200;
const VIEW_H = 1000;
const COLS = 10;
const ROWS = 8;

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildMesh(seed = 20251207) {
  const rand = seeded(seed);
  const cw = VIEW_W / COLS;
  const ch = VIEW_H / ROWS;
  const jitter = 0.4;

  const pts: [number, number][][] = [];
  for (let r = 0; r <= ROWS; r++) {
    const row: [number, number][] = [];
    for (let c = 0; c <= COLS; c++) {
      const edgeX = c === 0 || c === COLS;
      const edgeY = r === 0 || r === ROWS;
      row.push([
        c * cw + (edgeX ? 0 : (rand() - 0.5) * cw * jitter * 2),
        r * ch + (edgeY ? 0 : (rand() - 0.5) * ch * jitter * 2),
      ]);
    }
    pts.push(row);
  }

  const tris: { d: string; light: boolean; opacity: number }[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const a = pts[r][c];
      const b = pts[r][c + 1];
      const d = pts[r + 1][c];
      const e = pts[r + 1][c + 1];
      const pair = rand() > 0.5 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]];
      for (const tri of pair) {
        tris.push({
          d: `M${tri.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`,
          light: rand() > 0.5,
          opacity: 0.25 + rand() * 0.75, // scaled again by the layer opacity below
        });
      }
    }
  }
  return tris;
}

const MESH = buildMesh();

export interface LowPolyBackgroundProps {
  className?: string;
  /** Opacity of the facet overlay. Keep low (0.10–0.15) for a clean look. */
  facetOpacity?: number;
}

export function LowPolyBackground({ className = "", facetOpacity = 0.12 }: LowPolyBackgroundProps) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full overflow-hidden ${className}`}
      style={{
        background:
          "radial-gradient(120% 90% at 50% 0%, rgba(24,184,178,0.35) 0%, rgba(24,184,178,0) 55%), linear-gradient(165deg, #009B95 0%, #008480 40%, #006865 100%)",
      }}
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid slice"
        className="block h-full w-full"
        style={{ opacity: facetOpacity, mixBlendMode: "soft-light" }}
      >
        {MESH.map((t, i) => (
          <path key={i} d={t.d} fill={t.light ? "#FFFFFF" : "#062827"} fillOpacity={t.opacity} />
        ))}
      </svg>
      {/* Soft vignette to lift the center */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(6,40,39,0.35)_100%)]" />
    </div>
  );
}

export default LowPolyBackground;
