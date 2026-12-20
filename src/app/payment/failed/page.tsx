"use client";
import Link from "next/link";
import { XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ResultCard } from "@/components/shop/checkout-ui";

export default function PaymentFailedPage() {
  return (
    <ResultCard
      tone="error"
      icon={XCircle}
      title="Payment failed"
      description="Your payment was not completed. You have not received a download."
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href="/checkout" className={buttonVariants({ size: "lg" })}>
          Return to checkout
        </Link>
        <Link href="/cart" className={buttonVariants({ size: "lg", variant: "outline" })}>
          Back to cart
        </Link>
      </div>
    </ResultCard>
  );
}
