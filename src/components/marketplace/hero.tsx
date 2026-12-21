"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Bookmark, Heart, MessageCircle, Send } from "lucide-react";
import MarketplaceSearch from "@/components/marketplace/marketplace-search";
import { cn } from "@/lib/utils";

const quickLinks = ["Templates", "UI Kits", "Source Code", "E-books"];
const photos = [1, 2, 3, 4, 5].map((n) => `/hero/${n}.jpg`);
const fan = [
  { x: "-154%", y: 44, r: -18 },
  { x: "-102%", y: 14, r: -9 },
  { x: "-50%", y: 0, r: 0 },
  { x: "2%", y: 14, r: 9 },
  { x: "54%", y: 44, r: 18 },
];
const tags = [
  { label: "UI KITS", pos: "left-[6%] top-6 -rotate-12 bg-primary text-primary-foreground" },
  { label: "TEMPLATES", pos: "left-[42%] -top-2 rotate-3 bg-accent text-accent-foreground" },
  { label: "CODE", pos: "right-[8%] top-10 rotate-12 bg-accent text-accent-foreground" },
  { label: "E-BOOKS", pos: "left-[1%] top-44 -rotate-6 border border-border bg-card text-card-foreground" },
  { label: "GRAPHICS", pos: "right-[1%] top-48 rotate-6 bg-primary text-primary-foreground" },
];

export default function Hero() {
  const reduce = useReducedMotion();
  return <section className="relative isolate overflow-hidden px-4 pt-12 sm:px-6 lg:pt-16">
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[22rem] -z-10 size-[70rem] -translate-x-1/2 rounded-full border border-border bg-gradient-to-b from-primary/30 via-primary/5 to-transparent" />
    <div className="relative mx-auto max-w-5xl text-center">
      {tags.map((tag, i) => <motion.span key={tag.label} aria-hidden="true" className={cn("absolute z-10 hidden rounded-xl px-4 py-1.5 text-xs font-bold shadow-xl md:block", tag.pos)} initial={reduce ? false : { opacity: 0, scale: 0.5 }} animate={reduce ? undefined : { opacity: 1, scale: 1, y: [0, -12, 0] }} transition={{ delay: 0.5 + i * 0.12, y: { duration: 4 + i * 0.5, repeat: Infinity, ease: "easeInOut" } }}>{tag.label}</motion.span>)}
      <motion.h1 initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="font-display pt-8 text-5xl font-extrabold leading-[1.02] sm:text-7xl lg:text-8xl">Creative Digital<span className="block bg-gradient-to-b from-foreground to-chart-4 bg-clip-text pb-2 text-transparent">Marketplace</span></motion.h1>
      <p className="mx-auto mt-4 max-w-xl text-muted-foreground">Templates, UI kits, source code, graphics and e-books from independent creators.</p>
      <MarketplaceSearch className="mx-auto mt-6 max-w-xl text-left" />
      <div className="mt-4 flex flex-wrap justify-center gap-2">{quickLinks.map((label) => <Link key={label} href={`/products?search=${encodeURIComponent(label)}`} className="rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">{label}</Link>)}<Link href="/products" className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground">Explore all <ArrowRight className="size-3.5" aria-hidden="true" /></Link></div>
    </div>
    <motion.div aria-hidden="true" initial="stack" animate="open" whileHover="wide" className="relative mx-auto mt-10 h-72 max-w-4xl sm:h-[27rem]">
      {fan.map((card, i) => <motion.div key={i} className="absolute left-1/2 top-4 aspect-[3/4] w-24 origin-bottom rounded-2xl border border-sidebar-border bg-sidebar bg-cover bg-center shadow-2xl sm:w-48" style={{ backgroundImage: `url(${photos[i]})` }} variants={{ stack: reduce ? { x: card.x, y: card.y, rotate: card.r } : { x: "-50%", y: 140, rotate: 0 }, open: { x: card.x, y: card.y, rotate: card.r }, wide: reduce ? {} : { y: card.y - 16, rotate: card.r * 1.2 } }} transition={{ type: "spring", stiffness: 90, damping: 14, delay: i * 0.05 }} />)}
      <div className="absolute bottom-0 left-1/2 z-20 h-44 w-72 -translate-x-1/2 drop-shadow-2xl sm:h-64 sm:w-[28rem]"><div className="flex h-full items-end justify-between bg-gradient-to-b from-primary/60 via-sidebar/80 to-sidebar p-5 text-sidebar-foreground backdrop-blur-xl sm:p-7" style={{ clipPath: "polygon(0 24%, 4% 18%, 48% 18%, 56% 0, 96% 0, 100% 6%, 100% 95%, 96% 100%, 4% 100%, 0 95%)" }}><span className="font-display text-base font-semibold sm:text-xl">PixelMart</span><span className="flex gap-2 rounded-full bg-sidebar px-3 py-1.5 text-primary"><Bookmark className="size-3.5" /><MessageCircle className="size-3.5" /><Heart className="size-3.5" /><Send className="size-3.5" /></span></div></div>
    </motion.div>
    <div aria-hidden="true" className="mx-auto grid max-w-3xl grid-cols-4 gap-3 py-8 sm:gap-6">{photos.slice(0, 4).map((src) => <div key={src} className="aspect-square rounded-2xl border border-border bg-muted bg-cover bg-center grayscale transition duration-500 hover:-translate-y-2 hover:grayscale-0" style={{ backgroundImage: `url(${src})` }} />)}</div>
  </section>;
}
