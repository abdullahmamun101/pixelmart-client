"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, LockKeyhole, ShieldCheck, ShoppingCart, Zap } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { CheckoutSteps } from "@/components/shop/checkout-ui";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

type Cart = {
  items: Array<{ product: { id: string; name: string; thumbnail: string }; price: number }>;
  subtotal: number;
  discount: number;
  total: number;
};

async function read(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Unable to continue.");
  return body;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    if (!isPending && !session)
      router.replace(`/login?redirect=${encodeURIComponent("/checkout")}`);
    if (session)
      void (async () => {
        try {
          setCart(await read(await fetch("/api/cart", { credentials: "include" })));
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Unable to load checkout.");
        } finally {
          setLoading(false);
        }
      })();
  }, [isPending, session]);

  const pay = async () => {
    setWorking(true);
    try {
      const body = await read(await fetch("/api/checkout", { method: "POST", credentials: "include" }));
      window.location.href = body.checkoutUrl;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to start checkout.");
      setWorking(false);
    }
  };

  if (isPending || !session || loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6" role="status">
        <div className="h-10 w-56 animate-pulse rounded-full bg-muted" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="h-48 animate-pulse rounded-3xl bg-muted" />
          <div className="h-64 animate-pulse rounded-3xl bg-muted" />
        </div>
        <span className="sr-only">Loading checkout...</span>
      </main>
    );
  }

  if (!cart?.items.length) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <ShoppingCart className="size-7" aria-hidden="true" />
        </span>
        <h1 className="font-display mt-5 text-2xl font-bold">Your cart is empty</h1>
        <Link href="/products" className={`${buttonVariants({ size: "lg" })} mt-6`}>
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold">Checkout</h1>
          <p className="mt-2 text-muted-foreground">
            Your total is calculated securely on the server.
          </p>
        </div>
        <CheckoutSteps current={1} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
          <h2 className="font-display text-xl font-bold">Order items</h2>
          <ul className="mt-4 divide-y divide-border">
            {cart.items.map((item) => (
              <li key={item.product.id} className="flex items-center gap-4 py-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.product.thumbnail}
                  alt=""
                  className="size-16 shrink-0 rounded-2xl object-cover"
                />
                <span className="min-w-0 flex-1 truncate font-medium">{item.product.name}</span>
                <span className="font-display font-bold">${item.price.toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/cart"
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to cart
          </Link>
        </section>

        <aside className="h-fit rounded-3xl border border-border bg-card p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-xl font-bold">Order summary</h2>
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

          <Button
            type="button"
            size="lg"
            disabled={working}
            onClick={() => void pay()}
            className="mt-6 w-full"
          >
            {working ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Opening Stripe...
              </>
            ) : (
              <>
                <LockKeyhole aria-hidden="true" />
                Pay securely with Stripe
              </>
            )}
          </Button>

          <ul className="mt-5 space-y-2 text-xs text-muted-foreground">
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 shrink-0 text-foreground" aria-hidden="true" />
              Payments are processed and verified on our server
            </li>
            <li className="flex items-center gap-2">
              <Zap className="size-4 shrink-0 text-foreground" aria-hidden="true" />
              Instant download after payment
            </li>
          </ul>
        </aside>
      </div>
    </main>
  );
}
