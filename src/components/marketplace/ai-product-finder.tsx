"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import ProductCard, { type PublicProduct } from "@/components/marketplace/product-card";
import FinderBackground from "@/components/marketplace/finder-background";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AiProductFinder({ className = "" }: { className?: string }) {
  const [query, setQuery] = useState("");
  const [recommendations, setRecommendations] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fallback, setFallback] = useState(false);
  const find = async () => {
    setSubmitted(true); setLoading(true);
    try {
      const response = await fetch("/api/ai/recommend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query }) });
      const body = await response.json().catch(() => ({}));
      setRecommendations(body.recommendations || []); setFallback(Boolean(body.fallback));
      if (!response.ok) toast.error(body.message || "Unable to find recommendations.");
    } catch { setRecommendations([]); toast.error("Unable to reach the recommendation service."); }
    finally { setLoading(false); }
  };
  const examples = ["A clean SaaS landing page", "Illustrations for a warm editorial brand", "A practical TypeScript starter"];
  return (
    <section className={cn("relative isolate overflow-hidden rounded-[2.5rem] border border-border bg-card p-6 text-card-foreground sm:p-10", className)}>
      <FinderBackground />
      <div className="relative max-w-2xl"><p className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs font-semibold uppercase tracking-widest text-foreground"><Sparkles className="size-3.5" aria-hidden="true" />AI Product Finder</p><h2 className="font-display mt-4 text-3xl font-bold sm:text-4xl">Describe what you want to make.</h2><p className="mt-3 text-muted-foreground">Get a short list of approved PixelMart products for your request.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row"><input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void find(); }} aria-label="Describe what you want to make" placeholder="e.g. a polished mobile UI kit" className="h-12 min-w-0 flex-1 rounded-full border border-border bg-background px-5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:ring-3 focus:ring-ring/50" /><Button type="button" size="lg" variant="secondary" disabled={loading} onClick={() => void find()}>{loading ? <><Loader2 className="animate-spin" aria-hidden="true" />Finding...</> : "Find products"}</Button></div>
        <div className="mt-4 flex flex-wrap gap-2">{examples.map((example) => <button key={example} type="button" onClick={() => setQuery(example)} className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground transition-all hover:-translate-y-0.5 hover:bg-muted">{example}</button>)}</div>
      </div>
      <div className="relative" aria-live="polite">{loading ? <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, index) => <div key={index} className="h-80 animate-pulse rounded-3xl border border-border bg-muted" />)}</div> : submitted && !recommendations.length ? <div className="mt-8 rounded-3xl border border-dashed border-border bg-muted p-8 text-center text-muted-foreground">No approved products matched that request.</div> : recommendations.length ? <div className="mt-8"><p className="mb-4 text-sm font-medium text-muted-foreground">{fallback ? "Showing normal search matches while AI is unavailable." : "Recommended for you"}</p><div className="grid gap-5 text-card-foreground sm:grid-cols-2 lg:grid-cols-3">{recommendations.map((recommendation) => <ProductCard key={recommendation.id} product={recommendation} />)}</div></div> : null}</div>
    </section>
  );
}
