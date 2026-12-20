"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { Undo2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ResultCard } from "@/components/shop/checkout-ui";

export default function PaymentCancelPage() {
  const params = useSearchParams();

  useEffect(() => {
    const orderId = params.get("order_id");
    if (orderId)
      void fetch("/api/payments/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ orderId }),
      });
  }, [params]);

  return (
    <ResultCard
      tone="info"
      icon={Undo2}
      title="Checkout cancelled"
      description="No payment was taken. Your cart is still available."
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href="/cart" className={buttonVariants({ size: "lg" })}>
          Return to cart
        </Link>
        <Link href="/products" className={buttonVariants({ size: "lg", variant: "outline" })}>
          Continue shopping
        </Link>
      </div>
    </ResultCard>
  );
}
