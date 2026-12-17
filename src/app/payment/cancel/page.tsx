"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
export default function PaymentCancelPage() { const params = useSearchParams(); useEffect(() => { const orderId = params.get("order_id"); if (orderId) void fetch("/api/payments/cancel", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ orderId }) }); }, [params]); return <main className="mx-auto max-w-2xl px-4 py-20 text-center"><h1 className="text-3xl font-semibold">Checkout cancelled</h1><p className="mt-3 text-muted-foreground">No payment was taken. Your cart is still available.</p><Link href="/cart" className="mt-6 inline-block underline">Return to cart</Link></main>; }
