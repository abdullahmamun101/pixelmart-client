"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ShoppingCart, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { CheckoutSteps } from "@/components/shop/checkout-ui";
import { Reveal } from "@/components/motion/reveal";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

type Item = {
  product: {
    id: string;
    name: string;
    thumbnail: string;
    price: number;
    discountPrice?: number;
    sellerName?: string;
  };
  price: number;
};
type Cart = { items: Item[]; subtotal: number; discount: number; total: number };

async function read(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Unable to load cart.");
  return body;
}

export default function CartPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState<string | null>(null);

  const load = async () => {
    try {
      setCart(await read(await fetch("/api/cart", { credentials: "include" })));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load cart.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    if (!isPending && !session)
      router.replace(`/login?redirect=${encodeURIComponent("/cart")}`);
    if (session)
      void (async () => {
        try {
          const body = await read(await fetch("/api/cart", { credentials: "include" }));
          if (!cancelled) setCart(body);
        } catch (error) {
          if (!cancelled)
            toast.error(error instanceof Error ? error.message : "Unable to load cart.");
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();
    return () => {
      cancelled = true;
    };
  }, [isPending, router, session]);

  const remove = async (id: string) => {
    setRemoving(id);
    try {
      await read(await fetch(`/api/cart/${id}`, { method: "DELETE", credentials: "include" }));
      toast.success("Removed from cart.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to remove item.");
    } finally {
      setRemoving(null);
    }
  };

  if (isPending || (!session && loading)) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6" role="status">
        <div className="h-10 w-56 animate-pulse rounded-full bg-muted" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="h-48 animate-pulse rounded-3xl bg-muted" />
          <div className="h-64 animate-pulse rounded-3xl bg-muted" />
        </div>
        <span className="sr-only">Loading cart...</span>
      </main>
    );
  }
  if (!session) return null;

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold">Your cart</h1>
          <p className="mt-2 text-muted-foreground">
            Review your digital products before checkout.
          </p>
        </div>
        <CheckoutSteps current={0} />
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="h-48 animate-pulse rounded-3xl bg-muted" />
          <div className="h-64 animate-pulse rounded-3xl bg-muted" />
        </div>
      ) : !cart?.items.length ? (
        <div className="rounded-[2rem] border border-dashed border-border p-12 text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <ShoppingCart className="size-7" aria-hidden="true" />
          </span>
          <h2 className="font-display mt-5 text-xl font-semibold">Your cart is empty</h2>
          <p className="mt-2 text-muted-foreground">
            Find something great in the marketplace.
          </p>
          <Link href="/products" className={`${buttonVariants({ size: "lg" })} mt-6`}>
            Explore products
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-3">
            {cart.items.map((item, index) => (
              <Reveal key={item.product.id} delay={index * 0.05}>
                <div className="card-lift flex gap-4 rounded-3xl border border-border bg-card p-3 sm:p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.product.thumbnail}
                    alt=""
                    className="size-24 shrink-0 rounded-2xl object-cover sm:size-28"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                    <div>
                      <Link
                        href={`/products/${item.product.id}`}
                        className="font-display line-clamp-2 font-semibold hover:underline"
                      >
                        {item.product.name}
                      </Link>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {item.product.sellerName || "PixelMart creator"}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-display text-xl font-bold">
                        ${item.price.toFixed(2)}
                      </p>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={removing === item.product.id}
                        onClick={() => void remove(item.product.id)}
                      >
                        <Trash2 aria-hidden="true" />
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <aside className="h-fit rounded-3xl border border-border bg-card p-6 lg:sticky lg:top-28">
            <h2 className="font-display text-xl font-bold">Summary</h2>
            <div className="mt-5 space-y-3 text-sm">
              <p className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${cart.subtotal.toFixed(2)}</span>
              </p>
              <p className="flex items-center justify-between">
                <span className="text-muted-foreground">Discount</span>
                <span className="rounded-full bg-primary/25 px-2.5 py-0.5 text-xs font-semibold">
                  -${cart.discount.toFixed(2)}
                </span>
              </p>
              <p className="font-display flex justify-between border-t border-border pt-4 text-xl font-bold">
                <span>Total</span>
                <span>${cart.total.toFixed(2)}</span>
              </p>
            </div>
            <Link href="/checkout" className={`${buttonVariants({ size: "lg" })} mt-6 w-full`}>
              Checkout
              <ArrowRight aria-hidden="true" />
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
