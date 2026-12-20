"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { DownloadButton } from "@/components/orders/download-button";
import { CheckoutSteps, ResultCard } from "@/components/shop/checkout-ui";
import { authClient } from "@/lib/auth-client";

type Order = {
  id: string;
  status: string;
  total: number;
  items: Array<{ productId: string; name: string; fileType?: string }>;
};

export default function PaymentSuccessPage() {
  const params = useSearchParams();
  const { data: session } = authClient.useSession();
  const [order, setOrder] = useState<Order | null>(null);
  const [message, setMessage] = useState("Verifying payment...");

  useEffect(() => {
    const sessionId = params.get("session_id");
    if (!session || !sessionId) {
      window.setTimeout(() => setMessage("Payment verification details are missing."), 0);
      return;
    }
    void (async () => {
      try {
        const response = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ sessionId }),
        });
        const body = await response.json();
        if (!response.ok) throw new Error(body.message || "Payment could not be verified.");
        setOrder(body.order);
        setMessage("");
        toast.success("Payment verified.");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Payment could not be verified.");
      }
    })();
  }, [params, session]);

  if (message === "Verifying payment...") {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-4 py-20 text-center" role="status">
        <Loader2 className="size-10 animate-spin text-muted-foreground" aria-hidden="true" />
        <h1 className="font-display text-2xl font-bold">Verifying your payment</h1>
        <p className="text-muted-foreground">Please do not close this page.</p>
      </main>
    );
  }

  if (message) {
    return (
      <ResultCard tone="error" icon={TriangleAlert} title="Payment status" description={message}>
        <div className="flex justify-center">
          <Link href="/dashboard/buyer/purchases" className={buttonVariants({ variant: "outline" })}>
            View my purchases
          </Link>
        </div>
      </ResultCard>
    );
  }

  return (
    <ResultCard
      tone="success"
      icon={CheckCircle2}
      title="Payment verified"
      description={
        <>
          Order <span className="font-mono text-sm">#{order?.id.slice(-8)}</span> is confirmed.
        </>
      }
    >
      <div className="space-y-5 text-left">
        <div className="rounded-3xl bg-muted/60 p-5">
          <h2 className="font-display font-bold">Your products</h2>
          <ul className="mt-3 divide-y divide-border">
            {order?.items.map((item) => (
              <li key={item.productId} className="flex items-center justify-between gap-3 py-3">
                <span className="min-w-0 truncate font-medium">{item.name}</span>
                <DownloadButton
                  orderId={order.id}
                  productId={item.productId}
                  productName={item.name}
                  fileType={item.fileType}
                />
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/products" className={buttonVariants({ size: "lg" })}>
            Continue shopping
          </Link>
          <Link
            href="/dashboard/buyer/purchases"
            className={buttonVariants({ size: "lg", variant: "outline" })}
          >
            View my purchases
          </Link>
        </div>
        <div className="flex justify-center pt-1">
          <CheckoutSteps current={2} />
        </div>
      </div>
    </ResultCard>
  );
}
