"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MarketplaceSearch({ className = "" }: { className?: string }) {
  const router = useRouter(); const [keyword, setKeyword] = useState("");
  const submit = (event: FormEvent) => { event.preventDefault(); const value = keyword.trim(); router.push(`/products${value ? `?search=${encodeURIComponent(value)}` : ""}`); };
  return <form onSubmit={submit} className={`flex w-full gap-2 ${className}`}><div className="relative min-w-0 flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><input aria-label="Search products" value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Search templates, code, graphics..." className="h-12 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" /></div><Button type="submit" size="lg" className="h-12">Search</Button></form>;
}
