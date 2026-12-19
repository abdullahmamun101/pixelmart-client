
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Package, Store } from "lucide-react";
import { toast } from "sonner";
import ProductCard, {
  type PublicProduct,
} from "@/components/marketplace/product-card";
import { CardIn } from "@/components/marketplace/card-in";
import { Reveal } from "@/components/motion/reveal";

type Seller = {
  id: string;
  name: string;
  image: string | null;
  storeName: string;
  storeDescription: string;
};

async function read(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Unable to load seller.");
  return body;
}
export default function SellerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [seller, setSeller] = useState<Seller | null>(null);
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void (async () => {
      try {
        const body = await read(await fetch(`/api/sellers/${id}`));
        setSeller(body.seller);
        setProducts(body.products || []);
      } catch (loadError) {
        const message =
          loadError instanceof Error ? loadError.message : "Unable to load seller.";
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-10">
        <div className="h-56 animate-pulse rounded-[2rem] bg-muted" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-96 animate-pulse rounded-3xl bg-muted" />
          ))}
        </div>
      </section>
    );
  }

  if (error || !seller) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">
          {error || "Seller not found."}
        </h1>
        <Link
          href="/products"
          className="mt-5 inline-flex font-semibold underline-offset-4 hover:underline"
        >
          Back to all products
        </Link>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-10">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] border border-border bg-card p-6 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 size-72 rounded-full bg-primary/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-1/3 size-72 rounded-full bg-accent/60 blur-3xl"
          />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-4xl font-bold text-accent-foreground ring-4 ring-primary/70">
              {seller.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={seller.image} alt="" className="size-full object-cover" />
              ) : (
                seller.name.slice(0, 1)
              )}
            </div>
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                <Store className="size-3.5" aria-hidden="true" />
                Seller profile
              </span>
              <h1 className="font-display mt-3 text-3xl font-bold sm:text-4xl">
                {seller.storeName}
              </h1>
              <p className="mt-1 text-muted-foreground">{seller.name}</p>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                <Package className="size-3.5" aria-hidden="true" />
                {products.length} approved product{products.length === 1 ? "" : "s"}
              </span>
            </div>
          </div>
          {seller.storeDescription ? (
            <p className="relative mt-6 max-w-3xl leading-7 text-muted-foreground">
              {seller.storeDescription}
            </p>
          ) : null}
        </div>
      </Reveal>

      <div>
        <h2 className="font-display text-2xl font-bold sm:text-3xl">
          Approved products
        </h2>
        {products.length ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product, index) => (
              <CardIn key={product.id} index={index} className="h-full">
                <ProductCard product={product} />
              </CardIn>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-3xl border border-dashed border-border p-10 text-center text-muted-foreground">
            This seller has no approved products yet.
          </div>
        )}
      </div>
    </section>
  );
}
