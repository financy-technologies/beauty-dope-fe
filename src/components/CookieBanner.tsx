import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CONSENT_KEY as COOKIE_KEY } from "@/lib/consent";
import { clearAttribution } from "@/lib/attribution";

const CookieBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(COOKIE_KEY)) {
      const t = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(t);
    }
  }, []);

  const accept = () => {
    localStorage.setItem(COOKIE_KEY, "accepted");
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem(COOKIE_KEY, "declined");
    clearAttribution();
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          role="region"
          aria-label="Cookie consent"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-[#2a2a2d]/15 bg-white/95 text-[#2a2a2d] backdrop-blur"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-8">
            <p className="text-sm leading-snug">
              We use cookies to improve your experience and analyse usage.{" "}
              <a href="/privacy" className="rounded-sm underline underline-offset-2 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2a2a2d]">
                Privacy Policy
              </a>
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={decline}
                className="h-9 flex-1 rounded-full border border-[#2a2a2d]/30 px-5 text-sm font-medium transition-colors hover:border-[#2a2a2d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2a2a2d] sm:flex-none"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={accept}
                className="h-9 flex-1 rounded-full bg-[#2a2a2d] px-5 text-sm font-semibold text-white transition-colors hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2a2a2d] sm:flex-none"
              >
                Accept all
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieBanner;
