"use client";

import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { COMPLIANCE } from "@/lib/siteConfig";

type GateState = "open" | "denied" | "closed";

function hasCookie(name: string) {
  return new RegExp(`(^|; )${name}=1`).test(document.cookie);
}

const noSubscribe = () => () => {};
/** Cookie presence: false on the server (gate is in the HTML), real value on the client. */
function useAgeCookie() {
  return useSyncExternalStore(noSubscribe, () => hasCookie(COMPLIANCE.cookieName), () => false);
}

function setCookie(name: string, days: number) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=1; expires=${expires}; path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}

/**
 * Age verification gate. Rendered in the server HTML so it shows before
 * hydration; an inline script in the root layout reads the cookie before
 * first paint and hides it via CSS for returning visitors (no flash).
 */
export function AgeGate() {
  const verified = useAgeCookie();
  const [state, setState] = useState<GateState>("open");

  const confirm = () => {
    setCookie(COMPLIANCE.cookieName, COMPLIANCE.cookieDays);
    document.documentElement.dataset.ageOk = "1";
    setState("closed");
  };

  const visible = !verified && state !== "closed";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="age-gate"
          className="age-gate fixed inset-0 z-[100] flex items-center justify-center bg-[#062827]/92 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="age-gate-title"
          initial={false}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeInOut" } }}
        >
          <motion.div
            className="w-full max-w-md rounded-3xl bg-white p-7 text-eze-dark shadow-2xl sm:p-9"
            initial={false}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
          >
            <p className="font-heading text-4xl font-extrabold lowercase tracking-tighter text-eze-teal">
              eze<span className="text-eze-mint">.</span>
            </p>
            {state !== "denied" ? (
              <>
                <h2 id="age-gate-title" className="mt-5 font-heading text-2xl font-extrabold tracking-tight">
                  Are you {COMPLIANCE.minimumAge} or older?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-eze-dark/70">
                  This website sells nicotine pouches and is for adults aged {COMPLIANCE.minimumAge}+ only. Please
                  confirm your age to continue.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <motion.button
                    type="button"
                    onClick={confirm}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="h-12 rounded-full bg-eze-teal font-heading text-sm font-bold text-white transition hover:bg-eze-emerald focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint"
                  >
                    Yes, I&apos;m {COMPLIANCE.minimumAge}+
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => setState("denied")}
                    whileTap={{ scale: 0.97 }}
                    className="h-12 rounded-full border-2 border-eze-dark/15 font-heading text-sm font-bold text-eze-dark transition hover:border-eze-dark/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint"
                  >
                    No, I&apos;m under {COMPLIANCE.minimumAge}
                  </motion.button>
                </div>
                <p className="mt-5 text-[11px] leading-snug text-eze-dark/55">
                  {COMPLIANCE.healthWarning} Your answer is remembered on this device for {COMPLIANCE.cookieDays} days.
                </p>
              </>
            ) : (
              <>
                <h2 id="age-gate-title" className="mt-5 font-heading text-2xl font-extrabold tracking-tight">
                  Sorry, you can&apos;t enter.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-eze-dark/70">
                  You must be {COMPLIANCE.minimumAge} or older to visit this site. Nicotine products are not for sale to
                  minors.
                </p>
                <button
                  type="button"
                  onClick={() => setState("open")}
                  className="mt-6 text-sm font-semibold text-eze-teal underline-offset-4 hover:underline"
                >
                  I made a mistake, go back
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
