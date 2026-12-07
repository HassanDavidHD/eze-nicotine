import { WORDMARK_PATH, WORDMARK_VIEWBOX, WORDMARK_WIDTH, WORDMARK_HEIGHT, BRAND_LOGO_PATH } from "@/lib/brand/wordmark";

interface EzeWordmarkProps {
  /** Rendered height in px; width follows the mark's aspect ratio. */
  height?: number;
  /** When true, renders /public/brand/eze-logo.svg instead of the built-in path. */
  useBrandFile?: boolean;
  className?: string;
  title?: string;
}

/** The "eze" wordmark. Inherits `currentColor`. */
export function EzeWordmark({ height = 28, useBrandFile = false, className, title = "eze" }: EzeWordmarkProps) {
  const width = (height * WORDMARK_WIDTH) / WORDMARK_HEIGHT;
  if (useBrandFile) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={BRAND_LOGO_PATH} alt={title} height={height} width={width} className={className} />;
  }
  return (
    <svg viewBox={WORDMARK_VIEWBOX} width={width} height={height} role="img" aria-label={title} className={className}>
      <path d={WORDMARK_PATH} fill="currentColor" fillRule="nonzero" />
    </svg>
  );
}
