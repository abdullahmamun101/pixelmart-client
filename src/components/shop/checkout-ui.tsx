"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = ["Cart", "Checkout", "Done"];

export function CheckoutSteps({ current }: { current: 0 | 1 | 2 }) {
  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm" aria-label="Checkout progress">
      {steps.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li
            key={label}
            className="flex items-center gap-2"
            aria-current={active ? "step" : undefined}
          >
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full text-xs font-bold transition-colors",
                done || active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {done ? <Check className="size-4" aria-hidden="true" /> : index + 1}
            </span>
            <span
              className={cn(
                "font-medium",
                active ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {label}
            </span>
            {index < steps.length - 1 ? (
              <span className="mx-1 h-px w-6 bg-border sm:w-10" aria-hidden="true" />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

const tones = {
  success: "bg-primary text-primary-foreground",
  error: "bg-destructive/15 text-destructive",
  info: "bg-accent text-accent-foreground",
};

export function ResultCard({
  tone,
  icon: Icon,
  title,
  description,
  children,
}: {
  tone: keyof typeof tones;
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
}) {
  const reduce = useReducedMotion();

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-2xl items-center px-4 py-14 sm:px-6">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full rounded-[2rem] border border-border bg-card p-8 text-center shadow-xl shadow-foreground/5 sm:p-10"
      >
        <motion.span
          initial={reduce ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
          className={cn(
            "mx-auto flex size-20 items-center justify-center rounded-full",
            tones[tone]
          )}
        >
          <Icon className="size-9" aria-hidden="true" />
        </motion.span>
        <h1 className="font-display mt-6 text-3xl font-bold">{title}</h1>
        {description ? (
          <p className="mt-3 text-muted-foreground">{description}</p>
        ) : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </motion.div>
    </main>
  );
}
