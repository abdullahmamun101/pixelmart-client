
"use client";

import { FormEvent, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import ProductCard, {
  type PublicProduct,
} from "@/components/marketplace/product-card";
import { CardIn } from "@/components/marketplace/card-in";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Category = { _id: string; name: string };
type Result = {
  products: PublicProduct[];
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
};

async function read(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Unable to load products.");
  return body;
}
const controlClass =
  "h-11 w-full rounded-full border border-input bg-background px-4 text-sm text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40";

const filterKeys = ["category", "minPrice", "maxPrice", "rating", "fileType"];

function pageList(page: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set([1, total, page, page - 1, page + 1]);
  const list = [...pages]
    .filter((number) => number >= 1 && number <= total)
    .sort((a, b) => a - b);
  const output: (number | "gap")[] = [];
  list.forEach((number, index) => {
    if (index > 0 && number - list[index - 1] > 1) output.push("gap");
    output.push(number);
  });
  return output;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
export default function ProductsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [result, setResult] = useState<Result>({
    products: [],
    total: 0,
    page: 1,
    totalPages: 0,
    pageSize: 12,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const query = searchParams.toString();
  const activeFilters = filterKeys.filter((key) => searchParams.get(key)).length;

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      try {
        const [categoryBody, productBody] = await Promise.all([
          read(await fetch("/api/categories")),
          read(await fetch(`/api/products${query ? `?${query}` : ""}`)),
        ]);
        if (cancelled) return;
        setCategories(categoryBody.categories || []);
        setResult(productBody);
        setError("");
      } catch (loadError) {
        if (cancelled) return;
        setError(
          loadError instanceof Error ? loadError.message : "Unable to load products."
        );
        toast.error(
          loadError instanceof Error ? loadError.message : "Unable to load products."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [query]);

  const updateQuery = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.push(`${pathname}${next.toString() ? `?${next.toString()}` : ""}`);
  };

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    updateQuery({
      search: String(formData.get("search") || "").trim() || null,
      page: null,
    });
  };

  const clearFilters = () => {
    router.push(pathname);
  };

  return (
    <section className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-10">
      <div className="max-w-2xl">
        <span className="inline-flex rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
          PixelMart marketplace
        </span>
        <h1 className="font-display mt-4 text-4xl font-bold sm:text-5xl">
          Explore digital products
        </h1>
        <p className="mt-3 text-muted-foreground">
          Find thoughtful templates, kits, code, and creative resources from
          independent sellers.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <form
          onSubmit={submitSearch}
          role="search"
          className="flex flex-1 items-center gap-2 rounded-full border border-border bg-card p-1.5 shadow-sm transition-shadow focus-within:shadow-lg focus-within:ring-3 focus-within:ring-ring/40"
        >
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              key={query}
              name="search"
              aria-label="Search products"
              defaultValue={searchParams.get("search") || ""}
              placeholder="Search products..."
              className="h-11 w-full rounded-full bg-transparent pl-11 pr-3 text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <Button type="submit" size="lg" className="h-11">
            Search
          </Button>
        </form>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-14 lg:hidden"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <SlidersHorizontal aria-hidden="true" />
          Filters
          {activeFilters ? (
            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
              {activeFilters}
            </span>
          ) : null}
        </Button>
      </div>

      <div
        className={cn(
          "rounded-3xl border border-border bg-card p-4 sm:p-5",
          filtersOpen ? "block" : "hidden lg:block"
        )}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <Field label="Category">
            <select
              value={searchParams.get("category") || ""}
              onChange={(event) =>
                updateQuery({ category: event.target.value || null, page: null })
              }
              className={controlClass}
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Min price">
            <input
              value={searchParams.get("minPrice") || ""}
              onChange={(event) =>
                updateQuery({ minPrice: event.target.value || null, page: null })
              }
              type="number"
              min="0"
              placeholder="0"
              className={controlClass}
            />
          </Field>
          <Field label="Max price">
            <input
              value={searchParams.get("maxPrice") || ""}
              onChange={(event) =>
                updateQuery({ maxPrice: event.target.value || null, page: null })
              }
              type="number"
              min="0"
              placeholder="Any"
              className={controlClass}
            />
          </Field>
          <Field label="Rating">
            <select
              value={searchParams.get("rating") || ""}
              onChange={(event) =>
                updateQuery({ rating: event.target.value || null, page: null })
              }
              className={controlClass}
            >
              <option value="">Any rating</option>
              <option value="4">4+ stars</option>
              <option value="3">3+ stars</option>
              <option value="2">2+ stars</option>
            </select>
          </Field>
          <Field label="File type">
            <select
              value={searchParams.get("fileType") || ""}
              onChange={(event) =>
                updateQuery({ fileType: event.target.value || null, page: null })
              }
              className={controlClass}
            >
              <option value="">All file types</option>
              <option value="zip">ZIP</option>
              <option value="pdf">PDF</option>
            </select>
          </Field>
          <Field label="Sort by">
            <select
              value={searchParams.get("sort") || "recent"}
              onChange={(event) =>
                updateQuery({ sort: event.target.value, page: null })
              }
              className={controlClass}
            >
              <option value="recent">Most recent</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="best_selling">Best selling</option>
            </select>
          </Field>
        </div>
        <div className="mt-4 flex justify-end">
          <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-96 animate-pulse rounded-3xl bg-muted" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-destructive/30 bg-destructive/5 p-10 text-center text-destructive">
          {error}
        </div>
      ) : result.products.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border p-12 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <Search className="size-6" aria-hidden="true" />
          </span>
          <h2 className="font-display mt-5 text-xl font-semibold">No products found</h2>
          <p className="mt-2 text-muted-foreground">
            Try a different search or clear your filters.
          </p>
          <Button type="button" variant="outline" className="mt-5" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              <span className="font-semibold text-foreground">{result.total}</span>{" "}
              product{result.total === 1 ? "" : "s"}
            </span>
            <span>
              Page {result.page} of {result.totalPages}
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {result.products.map((product, index) => (
              <CardIn key={product.id} index={index} className="h-full">
                <ProductCard product={product} />
              </CardIn>
            ))}
          </div>

          {result.totalPages > 1 ? (
            <nav
              aria-label="Pagination"
              className="flex flex-wrap items-center justify-center gap-2"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={result.page <= 1}
                onClick={() => updateQuery({ page: String(result.page - 1) })}
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </Button>
              {pageList(result.page, result.totalPages).map((entry, index) =>
                entry === "gap" ? (
                  <span key={`gap-${index}`} className="px-1 text-muted-foreground">
                    â€¦
                  </span>
                ) : (
                  <button
                    key={entry}
                    type="button"
                    aria-current={entry === result.page ? "page" : undefined}
                    onClick={() => updateQuery({ page: String(entry) })}
                    className={cn(
                      "size-9 rounded-full text-sm font-semibold transition-all",
                      entry === result.page
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {entry}
                  </button>
                )
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={result.page >= result.totalPages}
                onClick={() => updateQuery({ page: String(result.page + 1) })}
              >
                Next
                <ChevronRight aria-hidden="true" />
              </Button>
            </nav>
          ) : null}
        </>
      )}
    </section>
  );
}
