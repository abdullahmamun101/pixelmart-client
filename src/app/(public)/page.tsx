"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Download, LockKeyhole, Quote, Sparkles, Star, Wrench, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import ProductCard, { type PublicProduct } from "@/components/marketplace/product-card";
import AiProductFinder from "@/components/marketplace/ai-product-finder";
import Hero from "@/components/marketplace/hero";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Creator = { id: string; name: string; image?: string; publishedProductCount: number };
type Review = { id: string; name: string; rating: number; comment: string; product: { id: string; name: string } | null };
type HomeData = { featuredProducts: PublicProduct[]; trendingProducts: PublicProduct[]; recentlyAdded: PublicProduct[]; featuredCreators: Creator[]; reviews: Review[] };

async function read(response: Response) { const body = await response.json().catch(() => ({})); if (!response.ok) throw new Error(body.message || "Unable to load marketplace."); return body; }

export default function Home() {
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { void (async () => { try { setData(await read(await fetch("/api/home"))); } catch (loadError) { const message = loadError instanceof Error ? loadError.message : "Unable to load marketplace."; setError(message); toast.error(message); } finally { setLoading(false); } })(); }, []);
  return <div className="overflow-x-clip"><Hero />{loading ? <HomeSkeleton /> : error ? <div className="mx-auto max-w-7xl px-4 py-20 text-center text-destructive">{error}</div> : data ? <main className="mx-auto max-w-7xl space-y-24 px-4 py-16 sm:px-6 lg:px-10"><Reveal><AiProductFinder /></Reveal><ProductSection eyebrow="Featured" title="Featured products" description="Handpicked assets with polished details and practical value." products={data.featuredProducts} /><ProductSection eyebrow="Trending" title="Trending now" description="What the PixelMart community is exploring." products={data.trendingProducts} /><CreatorSection creators={data.featuredCreators} /><WhySection /><ReviewSection reviews={data.reviews} /><ProductSection eyebrow="New" title="Recently added" description="Fresh resources from independent creators." products={data.recentlyAdded} /><HowItWorks /></main> : null}</div>;
}

function SectionHeader({ eyebrow, title, description, href }: { eyebrow?: string; title: string; description: string; href?: string }) {
  return <Reveal className="flex flex-wrap items-end justify-between gap-4"><div>{eyebrow ? <span className="inline-flex rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-widest text-accent-foreground">{eyebrow}</span> : null}<h2 className="font-display mt-3 text-3xl font-bold sm:text-4xl">{title}</h2><p className="mt-2 max-w-xl text-muted-foreground">{description}</p></div>{href ? <Link href={href} className={buttonVariants({ variant: "outline" })}>View all<ArrowRight aria-hidden="true" /></Link> : null}</Reveal>;
}

function ProductSection({ eyebrow, title, description, products }: { eyebrow?: string; title: string; description: string; products: PublicProduct[] }) {
  return <section><SectionHeader eyebrow={eyebrow} title={title} description={description} href="/products" />{products.length ? <RevealGroup className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map((product) => <RevealItem key={product.id} className="h-full"><ProductCard product={product} /></RevealItem>)}</RevealGroup> : <EmptySection text="No approved products yet." />}</section>;
}

/* eslint-disable @next/next/no-img-element */
function CreatorSection({ creators }: { creators: Creator[] }) {
  return <section><SectionHeader eyebrow="Creators" title="Featured creators" description="Meet the people making the marketplace better." />{creators.length ? <RevealGroup className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{creators.map((creator) => <RevealItem key={creator.id}><Link href={`/sellers/${creator.id}`} className="card-lift group flex items-center gap-4 rounded-3xl border border-border bg-card p-5"><div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-xl font-bold text-accent-foreground ring-4 ring-primary/60">{creator.image ? <><img src={creator.image} alt="" className="h-full w-full object-cover" /></> : creator.name.slice(0, 1)}</div><div className="min-w-0"><h3 className="font-display truncate font-semibold">{creator.name}</h3><span className="mt-1 inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">{creator.publishedProductCount} published product{creator.publishedProductCount === 1 ? "" : "s"}</span></div><ArrowUpRight className="ml-auto size-5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" /></Link></RevealItem>)}</RevealGroup> : <EmptySection text="Creators will appear here after publishing approved products." />}</section>;
}

/* eslint-enable @next/next/no-img-element */
const whyItems: { icon: LucideIcon; title: string; text: string }[] = [{ icon: LockKeyhole, title: "Secure purchases", text: "Clear product information and protected delivery flows." }, { icon: Download, title: "Instant downloads", text: "Get access to your approved digital purchases without friction." }, { icon: Wrench, title: "Creator tools", text: "A focused workspace for creators to publish and grow." }, { icon: Sparkles, title: "Transparent information", text: "See pricing, file type, ratings, and creator details upfront." }];

function WhySection() {
  return <section className="relative overflow-hidden rounded-[2.5rem] border border-sidebar-border bg-sidebar p-8 text-sidebar-foreground sm:p-12"><div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 size-72 rounded-full bg-primary/15 blur-3xl" /><Reveal className="relative mx-auto max-w-2xl text-center"><span className="inline-flex rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground">Elevate your brand like a pro</span><h2 className="font-display mt-5 text-3xl font-bold sm:text-5xl">Why choose PixelMart?</h2><p className="mt-4 text-sidebar-foreground/65">Everything you need to buy, sell, and deliver digital assets with confidence.</p></Reveal><RevealGroup className="relative mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{whyItems.map(({ icon: Icon, title, text }) => <RevealItem key={title} className="h-full"><div className="h-full rounded-3xl border border-sidebar-border bg-sidebar-accent/60 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60"><span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><Icon className="size-5" aria-hidden="true" /></span><h3 className="font-display mt-5 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-sidebar-foreground/65">{text}</p></div></RevealItem>)}</RevealGroup></section>;
}

function ReviewSection({ reviews }: { reviews: Review[] }) {
  return <section><SectionHeader eyebrow="Reviews" title="Customer reviews" description="Real feedback from the PixelMart community." />{reviews.length ? <RevealGroup className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{reviews.map((review) => <RevealItem key={review.id} className="h-full"><article className="card-lift flex h-full flex-col rounded-3xl border border-border bg-card p-6"><div className="flex items-center justify-between"><span className="flex size-9 items-center justify-center rounded-full bg-accent text-accent-foreground"><Quote className="size-4" aria-hidden="true" /></span><div className="flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: 5 }).map((_, index) => <Star key={index} className={cn("size-4", index < review.rating ? "fill-chart-1 text-chart-1" : "text-border")} aria-hidden="true" />)}</div></div><p className="mt-4 flex-1 text-sm leading-6 text-muted-foreground">“{review.comment}”</p><p className="mt-5 text-sm font-semibold">{review.name}</p>{review.product ? <Link href={`/products/${review.product.id}`} className="mt-1 block truncate text-xs text-muted-foreground hover:text-foreground hover:underline">{review.product.name}</Link> : null}</article></RevealItem>)}</RevealGroup> : <EmptySection text="Customer reviews will appear here after real purchases and reviews." />}</section>;
}

const steps = [{ number: "01", title: "Discover", text: "Search and compare useful digital assets from independent creators." }, { number: "02", title: "Choose", text: "Review the details, previews, ratings, and creator information." }, { number: "03", title: "Create", text: "Use your new asset to move your next idea forward." }];
function HowItWorks() { return <section><Reveal className="text-center"><span className="inline-flex rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-widest text-accent-foreground">How it works</span><h2 className="font-display mt-3 text-3xl font-bold sm:text-4xl">From discovery to making</h2><p className="mt-2 text-muted-foreground">A simple path in three steps.</p></Reveal><RevealGroup className="mt-8 grid gap-4 md:grid-cols-3">{steps.map((step) => <RevealItem key={step.number} className="h-full"><div className="card-lift h-full rounded-3xl border border-border bg-card p-7"><span className="font-display flex size-12 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{step.number}</span><h3 className="font-display mt-8 text-xl font-semibold">{step.title}</h3><p className="mt-2 leading-6 text-muted-foreground">{step.text}</p></div></RevealItem>)}</RevealGroup></section>; }
function EmptySection({ text }: { text: string }) { return <div className="mt-8 rounded-3xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">{text}</div>; }
function HomeSkeleton() { return <main className="mx-auto max-w-7xl space-y-12 px-4 py-16 sm:px-6 lg:px-10"><div className="h-8 w-56 animate-pulse rounded-full bg-muted" /><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-80 animate-pulse rounded-3xl bg-muted" />)}</div></main>; }
