import { COMPLIANCE } from "@/lib/siteConfig";

interface HealthWarningProps {
  /** Override the default warning copy (e.g. a regulator-mandated text). */
  children?: React.ReactNode;
  className?: string;
  tone?: "onLight" | "onDark";
}

/** Nicotine health warning slot. Place next to product information. */
export function HealthWarning({ children, className = "", tone = "onLight" }: HealthWarningProps) {
  const colors =
    tone === "onLight"
      ? "border-eze-dark/15 bg-eze-dark/[0.04] text-eze-dark/80"
      : "border-white/25 bg-white/10 text-white/90";
  return (
    <p
      role="note"
      className={`rounded-lg border px-3 py-2 text-[11px] font-semibold leading-snug tracking-wide ${colors} ${className}`}
    >
      <span className="mr-1 font-extrabold uppercase">Warning:</span>
      {children ?? COMPLIANCE.healthWarning}
    </p>
  );
}
