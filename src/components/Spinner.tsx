"use client";

import { motion } from "motion/react";

/** Animated loader (Framer Motion): a rotating arc whose length breathes as it spins. */
export function Spinner({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden
      animate={{ rotate: 360 }}
      transition={{ duration: 0.9, ease: "linear", repeat: Infinity }}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
      <motion.circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        pathLength={1}
        initial={{ pathLength: 0.2 }}
        animate={{ pathLength: [0.2, 0.65, 0.2] }}
        transition={{ duration: 1.4, ease: "easeInOut", repeat: Infinity }}
      />
    </motion.svg>
  );
}
