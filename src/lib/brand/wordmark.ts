/**
 * The "eze" wordmark as SVG path data, shared by the header logo, the lid
 * texture and the side-wall texture so all three match exactly.
 *
 * Geometry (viewBox 0 0 323 100): two ring-style e's with a flat right end
 * and a gap at the lower right, and a Z with full-width top and bottom bars
 * and a diagonal from top-right to bottom-left. All strokes are 27 units.
 *
 * If `/public/brand/eze-logo.svg` exists it is used instead of this path.
 */

export const BRAND_LOGO_PATH = "/brand/eze-logo.svg";

const H = 100;
const STROKE = 27;
const E_W = 100;
const Z_W = 95;
const GAP = 14;

export const WORDMARK_WIDTH = E_W + GAP + Z_W + GAP + E_W; // 323
export const WORDMARK_HEIGHT = H;
export const WORDMARK_VIEWBOX = `0 0 ${WORDMARK_WIDTH} ${WORDMARK_HEIGHT}`;

const deg = (d: number) => (d * Math.PI) / 180;
const f = (n: number) => n.toFixed(2);

/** Ring-sector + bar "e". Angles are clockwise from +x (SVG y-down). */
function ePath(x0: number): string {
  const r = H / 2;
  const ri = r - STROKE;
  const cx = x0 + r;
  const cy = r;
  const a1 = deg(50); // stroke end (lower right cut)
  const a2 = deg(345); // where the outer arc meets the bar's top edge
  const px = (a: number, rad: number) => `${f(cx + rad * Math.cos(a))} ${f(cy + rad * Math.sin(a))}`;
  const sector =
    `M ${px(a1, r)} A ${r} ${r} 0 1 1 ${px(a2, r)} ` +
    `L ${px(a2, ri)} A ${ri} ${ri} 0 1 0 ${px(a1, ri)} Z`;
  const barTop = cy - STROKE / 2;
  const bar = `M ${f(cx - ri - 1)} ${f(barTop)} H ${f(x0 + E_W)} v ${STROKE} H ${f(cx - ri - 1)} Z`;
  return `${sector} ${bar}`;
}

/** Z with full-width bars and a diagonal of matching stroke weight. */
function zPath(x0: number): string {
  const W = Z_W;
  // horizontal width of the diagonal strip whose perpendicular thickness is STROKE
  let dW = 32;
  for (let i = 0; i < 4; i++) dW = (STROKE * Math.hypot(W - dW, H)) / H;
  const k = (dW * STROKE) / H; // slant of the bar ends, parallel to the diagonal
  const top = `M ${f(x0 + k)} 0 H ${f(x0 + W)} V ${STROKE} H ${f(x0)} Z`;
  const diag = `M ${f(x0 + W - dW)} 0 H ${f(x0 + W)} L ${f(x0 + dW)} ${H} H ${f(x0)} Z`;
  const bottom = `M ${f(x0)} ${H - STROKE} H ${f(x0 + W)} V ${H} H ${f(x0 + W - k)} Z`;
  return `${top} ${diag} ${bottom}`;
}

export const WORDMARK_PATH = [ePath(0), zPath(E_W + GAP), ePath(E_W + GAP + Z_W + GAP)].join(" ");
