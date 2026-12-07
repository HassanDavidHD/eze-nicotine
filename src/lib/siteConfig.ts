/** Site-wide compliance settings. */
export const COMPLIANCE = {
  /** Minimum age to enter. 18 for Pakistan; set 21 where required. */
  minimumAge: 18,
  cookieName: "eze_age_ok",
  /** How long the age confirmation is remembered (days). */
  cookieDays: 30,
  healthWarning: "This product contains nicotine. Nicotine is an addictive chemical.",
} as const;
