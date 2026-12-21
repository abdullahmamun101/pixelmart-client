"use client";

import { motion, useReducedMotion } from "motion/react";
import { Asterisk } from "lucide-react";

const blobs = [
  "-left-24 -top-24 size-96 bg-primary/50 dark:bg-primary/25",
  "-right-20 top-10 size-[28rem] bg-accent dark:bg-accent",
  "bottom-[-10rem] left-1/3 size-96 bg-primary/30 dark:bg-primary/15",
];

export default function FinderBackground() {
  const reduce = useReducedMotion();
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    {blobs.map((blob, i) => <motion.div key={blob} className={`absolute rounded-full blur-3xl ${blob}`} animate={reduce ? undefined : { x: [0, 60, -30, 0], y: [0, -30, 40, 0], scale: [1, 1.15, 0.95, 1] }} transition={{ duration: 14 + i * 4, repeat: Infinity, ease: "easeInOut" }} />)}
    <div className="absolute inset-0 text-foreground/10" style={{ backgroundImage: "radial-gradient(currentColor 1px, transparent 1px)", backgroundSize: "18px 18px" }} />
    <motion.div className="absolute right-6 top-6 text-primary-foreground/20 dark:text-primary/40 sm:right-16 sm:top-12" animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: "linear" }}><Asterisk className="size-24 sm:size-40" /></motion.div>
  </div>;
}
