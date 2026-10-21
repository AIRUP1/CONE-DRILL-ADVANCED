import { useDeviceOrientation } from "@/hooks/useDeviceOrientation";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, X } from "lucide-react";
import { useState } from "react";

interface MobileRotationBannerProps {
  /** If true, show a full-screen overlay instead of a dismissible banner */
  fullscreen?: boolean;
  /** Only show when on a touch mobile device in portrait mode */
  mobileOnly?: boolean;
}

/**
 * Prompts mobile users to rotate their device to landscape for the best
 * simulator experience. Dismissible via the X button.
 */
export default function MobileRotationBanner({
  fullscreen = false,
  mobileOnly = true,
}: MobileRotationBannerProps) {
  const { isPortrait, isMobile, isTouchDevice } = useDeviceOrientation();
  const [dismissed, setDismissed] = useState(false);

  const shouldShow =
    !dismissed &&
    isPortrait &&
    (!mobileOnly || (isMobile && isTouchDevice));

  if (fullscreen) {
    return (
      <AnimatePresence>
        {shouldShow && (
          <motion.div
            key="rotation-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
            style={{ background: "rgba(8,12,16,0.96)" }}
          >
            {/* Animated phone rotation icon */}
            <motion.div
              animate={{ rotate: [0, 90, 90, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              className="mb-6"
            >
              <div
                className="w-20 h-28 rounded-2xl border-4 flex items-center justify-center"
                style={{ borderColor: "rgba(170,255,0,0.7)", background: "rgba(170,255,0,0.06)" }}
              >
                <div
                  className="w-10 h-1.5 rounded-full"
                  style={{ background: "rgba(170,255,0,0.7)" }}
                />
              </div>
            </motion.div>

            <p
              className="text-2xl font-black uppercase tracking-widest mb-2"
              style={{ fontFamily: "Barlow Condensed, sans-serif", color: "rgba(170,255,0,0.9)" }}
            >
              Rotate Device
            </p>
            <p className="text-sm text-gray-400 text-center px-8 mb-8">
              For the best simulator experience, rotate your phone to landscape mode.
            </p>

            <button
              onClick={() => setDismissed(true)}
              className="px-6 py-2 rounded-full text-sm font-semibold border transition-all"
              style={{
                borderColor: "rgba(170,255,0,0.4)",
                color: "rgba(170,255,0,0.7)",
                background: "transparent",
              }}
            >
              Continue in Portrait
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // Compact dismissible banner at the top
  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          key="rotation-banner"
          initial={{ y: -48, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -48, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
          className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-2"
          style={{ background: "rgba(170,255,0,0.12)", borderBottom: "1px solid rgba(170,255,0,0.25)" }}
        >
          <div className="flex items-center gap-2">
            <motion.div
              animate={{ rotate: [0, 90, 90, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              <RotateCcw size={16} style={{ color: "rgba(170,255,0,0.9)" }} />
            </motion.div>
            <span className="text-xs font-semibold" style={{ color: "rgba(170,255,0,0.9)" }}>
              Rotate to landscape for the best experience
            </span>
          </div>
          <button
            onClick={() => setDismissed(true)}
            className="ml-3 p-1 rounded-full hover:bg-white/10 transition-colors"
          >
            <X size={14} className="text-gray-400" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
