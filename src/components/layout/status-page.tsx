"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Compass, ShieldAlert, TriangleAlert, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

const tones = {
  primary: "bg-primary text-primary-foreground",
  accent: "bg-accent text-accent-foreground",
  danger: "bg-destructive/15 text-destructive",
};

const iconMap = {
  compass: Compass,
  "shield-alert": ShieldAlert,
  "triangle-alert": TriangleAlert,
} as const;

export function StatusPage({
  code,
  icon: iconValue,
  tone = "primary",
  title,
  description,
  detail,
  children,
}: {
  code?: string;
  icon: LucideIcon | keyof typeof iconMap;
  tone?: keyof typeof tones;
  title: string;
  description: string;
  detail?: string;
  children?: ReactNode;
}) {
  const reduce = useReducedMotion();
  const Icon = typeof iconValue === "string" ? iconMap[iconValue] : iconValue;

  return (
    <main className="relative isolate flex min-h-screen flex-col overflow-hidden bg-background text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 -z-10 size-96 rounded-full bg-primary/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-0 -z-10 size-96 rounded-full bg-accent/60 blur-3xl"
      />

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-8">
        <Logo />
        <div className="rounded-full border border-border bg-card/80 backdrop-blur">
          <ThemeToggle />
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-4 pb-16 sm:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-lg text-center"
        >
          {code ? (
            <p className="font-display text-8xl font-bold leading-none sm:text-9xl">
              <span className="inline-block -rotate-2 rounded-3xl bg-primary px-5 text-primary-foreground">
                {code}
              </span>
            </p>
          ) : (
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
          )}

          <h1 className="font-display mt-8 text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="mt-3 text-muted-foreground">{description}</p>
          {detail ? (
            <p className="mt-3 inline-block rounded-full bg-muted px-3 py-1 font-mono text-xs text-muted-foreground">
              {detail}
            </p>
          ) : null}
          {children ? (
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              {children}
            </div>
          ) : null}
        </motion.div>
      </div>
    </main>
  );
}
