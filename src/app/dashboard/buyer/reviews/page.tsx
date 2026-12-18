"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type Review = { id: string; productId: string; productName?: string; rating: number; comment: string; createdAt: string; updatedAt: string };
type Product = { id: string; name: string };

async function read(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Something went wrong.");
  return body;
}

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [reviewBody, productBody] = await Promise.all([
          read(await fetch("/api/buyer/reviews", { credentials: "include" })),
          read(await fetch("/api/buyer/reviewable-products", { credentials: "include" })),
        ]);
        if (cancelled) return;
        setReviews(reviewBody.reviews || []);
        setProducts(productBody.products || []);
      } catch (error) {
        if (!cancelled) toast.error(error instanceof Error ? error.message : "Unable to load reviews.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const resetForm = () => { setEditingId(null); setProductId(""); setRating("5"); setComment(""); };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(editingId ? `/api/buyer/reviews/${editingId}` : `/api/products/${productId}/reviews`, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ rating: Number(rating), comment }),
      });
      const body = await read(response);
      setReviews((current) => editingId ? current.map((review) => review.id === editingId ? body.review : review) : [body.review, ...current]);
      toast.success(editingId ? "Review updated." : "Review published.");
      resetForm();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save review.");
    } finally { setSaving(false); }
  };

  const edit = (review: Review) => { setEditingId(review.id); setProductId(review.productId); setRating(String(review.rating)); setComment(review.comment); };

  const remove = async (review: Review) => {
    try {
      await read(await fetch(`/api/buyer/reviews/${review.id}`, { method: "DELETE", credentials: "include" }));
      setReviews((current) => current.filter((item) => item.id !== review.id));
      toast.success("Review deleted.");
      if (editingId === review.id) resetForm();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Unable to delete review."); }
  };

  return <section className="space-y-6">
    <div><h1 className="text-3xl font-semibold tracking-tight">My reviews</h1><p className="mt-2 text-muted-foreground">Share your experience with products you purchased.</p></div>
    {loading ? <div className="rounded-xl border border-border p-8 text-center text-muted-foreground">Loading reviews...</div> : <>
      <form onSubmit={submit} className="space-y-4 rounded-xl border border-border bg-card p-6">
        <h2 className="text-xl font-semibold">{editingId ? "Edit your review" : "Review a purchased product"}</h2>
        <select required={!editingId} disabled={Boolean(editingId)} value={productId} onChange={(event) => setProductId(event.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm">
          <option value="">Choose a product</option>{editingId ? reviews.filter((review) => review.id === editingId).map((review) => <option key={review.productId} value={review.productId}>{review.productName || "Product"}</option>) : products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
        </select>
        <select value={rating} onChange={(event) => setRating(event.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select>
        <textarea required maxLength={2000} value={comment} onChange={(event) => setComment(event.target.value)} rows={4} placeholder="Share your experience" className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
        <div className="flex flex-wrap gap-2"><Button type="submit" disabled={saving || (!editingId && !productId)}>{saving ? "Saving..." : editingId ? "Update review" : "Publish review"}</Button>{editingId ? <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button> : null}</div>
      </form>
      {reviews.length ? <div className="space-y-3">{reviews.map((review) => <article key={review.id} className="rounded-xl border border-border bg-card p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold">{review.productName || "Product"}</h2><p className="text-amber-600">{"★".repeat(review.rating)}</p></div><span className="text-xs text-muted-foreground">{new Date(review.updatedAt || review.createdAt).toLocaleDateString()}</span></div><p className="mt-3 text-sm text-muted-foreground">{review.comment}</p><div className="mt-4 flex gap-2"><Button type="button" size="sm" variant="outline" onClick={() => edit(review)}>Edit</Button><Button type="button" size="sm" variant="outline" onClick={() => void remove(review)}>Delete</Button></div></article>)}</div> : <div className="rounded-xl border border-dashed border-border p-10 text-center"><p className="text-muted-foreground">You have not reviewed any product yet</p><Link href="/dashboard/buyer/purchases" className="mt-3 inline-block text-sm underline">View your purchases</Link></div>}
    </>}
  </section>;
}
