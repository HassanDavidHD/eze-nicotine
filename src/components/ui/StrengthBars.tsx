import type { SVGProps } from "react";

export interface StrengthBarsProps extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
  /** Number of filled bars. EZE ships 3 (Medium ~10 mg) and 5 (Intense ~14 mg). */
  activeBars: 3 | 5 | number;
  /** Total bars in the system. EZE uses 7. */
  totalBars?: number;
  size?: "sm" | "md" | "lg";
  /**
   * `onDark`  → crisp white bars (tin lid, dark sections).
   * `onLight` → ice-mint bars (cards, white surfaces).
   */
  tone?: "onDark" | "onLight";
  /** Optional strength word for the accessible label, e.g. "Intense". */
  strengthLabel?: string;
}

const SIZES = {
  sm: { h: 10, w: 4, gap: 3, stroke: 1.25 },
  md: { h: 16, w: 6, gap: 4, stroke: 1.5 },
  lg: { h: 26, w: 9, gap: 6, stroke: 1.5 },
} as const;

/** skewX(-20deg): the top edge shifts right by h · tan(20°). */
const SKEW = Math.tan((20 * Math.PI) / 180);

/**
 * EZE strength indicator: 7 slanted parallelogram bars.
 * `/// ////` = 3-Bar, `///// //` = 5-Bar. Never circles or dots.
 */
export function StrengthBars({
  activeBars,
  totalBars = 7,
  size = "md",
  tone = "onDark",
  strengthLabel,
  className,
  ...rest
}: StrengthBarsProps) {
  const { h, w, gap, stroke } = SIZES[size];
  const skew = h * SKEW;
  const groupGap = gap * 1.75; // visual "space" between filled and outlined groups
  const color = tone === "onDark" ? "#FFFFFF" : "#18B8B2";
  const active = Math.max(0, Math.min(totalBars, Math.round(activeBars)));

  const pad = stroke; // keep strokes inside the viewBox
  const bars = Array.from({ length: totalBars }, (_, i) => {
    const extra = i >= active && active > 0 && active < totalBars ? groupGap - gap : 0;
    return { i, extra };
  });

  // Running x offset per bar
  let x = pad;
  const polys = bars.map(({ i, extra }) => {
    x += extra;
    const x0 = x;
    x += w + gap;
    const points = [
      [x0 + skew, pad],
      [x0 + skew + w, pad],
      [x0 + w, pad + h],
      [x0, pad + h],
    ]
      .map(([px, py]) => `${px.toFixed(2)},${py.toFixed(2)}`)
      .join(" ");
    return { i, points, filled: i < active };
  });

  const width = x - gap + skew + pad;
  const height = h + pad * 2;

  const label = `Strength: ${active} of ${totalBars} bars${strengthLabel ? ` (${strengthLabel})` : ""}`;

  return (
    <svg
      viewBox={`0 0 ${width.toFixed(2)} ${height.toFixed(2)}`}
      width={width}
      height={height}
      role="img"
      aria-label={label}
      className={className}
      {...rest}
    >
      {polys.map(({ i, points, filled }) => (
        <polygon
          key={i}
          points={points}
          fill={filled ? color : "transparent"}
          stroke={color}
          strokeWidth={stroke}
          strokeLinejoin="miter"
        />
      ))}
    </svg>
  );
}

export default StrengthBars;
