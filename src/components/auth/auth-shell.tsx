"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  Code2,
  Download,
  Layers,
  LockKeyhole,
  Palette,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const points: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: LockKeyhole, title: "Secure payments", text: "Protected checkout and verified purchases." },
  { icon: Download, title: "Instant downloads", text: "Access your files the moment you buy." },
  { icon: Wrench, title: "Creator tools", text: "Publish, track sales and grow your store." },
];
const chips: { icon: LucideIcon; label: string; className: string }[] = [
  { icon: Layers, label: "UI Kits", className: "bg-primary text-primary-foreground" },
  { icon: Code2, label: "Source Code", className: "bg-card text-card-foreground" },
  { icon: Palette, label: "Graphics", className: "bg-accent text-accent-foreground" },
];

export function AuthShell({ eyebrow, title, description, children }: { eyebrow: string; title: ReactNode; description: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return <main className="relative isolate flex min-h-screen flex-col overflow-hidden bg-background text-foreground">
    <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-10 -z-10 size-96 rounded-full bg-primary/25 blur-3xl" />
    <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-0 -z-10 size-96 rounded-full bg-accent/60 blur-3xl" />
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-8"><Logo /><div className="flex items-center gap-2"><Link href="/" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "group gap-2 bg-card/80 backdrop-blur")}><ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />Back to home</Link><div className="rounded-full border border-border bg-card/80 backdrop-blur"><ThemeToggle /></div></div></header>
    <div className="flex flex-1 items-center px-4 pb-12 pt-2 sm:px-8"><div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_28rem] lg:gap-16">
      <div className="hidden lg:block"><motion.div initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}><span className="inline-flex rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground">{eyebrow}</span><h1 className="font-display mt-6 text-5xl font-bold leading-[1.08] xl:text-6xl">{title}</h1><p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">{description}</p></motion.div>
        <ul className="mt-9 space-y-4">{points.map(({ icon: Icon, title: pointTitle, text }, index) => <motion.li key={pointTitle} initial={reduce ? false : { opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.25 + index * 0.1 }} className="flex items-start gap-4"><span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><Icon className="size-5" aria-hidden="true" /></span><span><span className="block font-semibold">{pointTitle}</span><span className="block text-sm text-muted-foreground">{text}</span></span></motion.li>)}</ul>
        <div className="mt-9 flex flex-wrap gap-3">{chips.map(({ icon: Icon, label, className }, index) => <motion.span key={label} animate={reduce ? undefined : { y: [0, -8, 0] }} transition={{ duration: 4 + index, repeat: Infinity, ease: "easeInOut" }} className={cn("inline-flex items-center gap-2 rounded-full border border-border/60 px-4 py-2 text-xs font-semibold shadow-lg", className)}><Icon className="size-4" aria-hidden="true" />{label}</motion.span>)}</div>
      </div>
      <motion.div initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }} className="mx-auto w-full max-w-md lg:max-w-none"><div className="rounded-[2rem] border border-border bg-card p-6 shadow-2xl shadow-foreground/5 sm:p-8">{children}</div></motion.div>
    </div></div>
  </main>;
}

export function AuthDivider({ children }: { children: ReactNode }) { return <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" /><span>{children}</span><span className="h-px flex-1 bg-border" /></div>; }
