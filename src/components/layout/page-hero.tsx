"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export function PageHero({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <header className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-16 size-72 rounded-full bg-primary/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 top-0 size-64 rounded-full bg-accent/60 blur-3xl"
      />
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative"
      >
        <span className="inline-flex rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
          {eyebrow}
        </span>
        <h1 className="font-display mt-4 text-4xl font-bold leading-[1.1] sm:text-5xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </motion.div>
    </header>
  );
}

export function Highlight({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block -rotate-1 rounded-2xl bg-primary px-3 text-primary-foreground">
      {children}
    </span>
  );
}
