"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function MarketplaceSearch({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = keyword.trim();
    router.push(`/products${value ? `?search=${encodeURIComponent(value)}` : ""}`);
  };
  return (
    <form onSubmit={submit} role="search" className={cn("flex w-full items-center gap-2 rounded-full border border-border bg-card p-1.5 shadow-sm transition-shadow focus-within:shadow-lg focus-within:ring-3 focus-within:ring-ring/40", className)}>
      <div className="relative min-w-0 flex-1"><Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><input aria-label="Search products" value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Search assets, creators, software..." className="h-11 w-full rounded-full bg-transparent pl-11 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground" /></div>
      <Button type="submit" size="lg" className="h-11 shrink-0">Search</Button>
    </form>
  );
}
