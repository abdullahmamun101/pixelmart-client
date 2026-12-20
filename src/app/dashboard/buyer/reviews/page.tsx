"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { MessageSquare, Pencil, Star, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { StarRating } from "@/components/marketplace/star-rating";
import { Reveal } from "@/components/motion/reveal";
import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  Panel,
  controlClass,
} from "@/components/dashboard/ui";
import { cn } from "@/lib/utils";

type Review = {
  id: string;
  productId: string;
  productName?: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
};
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
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);
  const [deleting, setDeleting] = useState(false);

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
        if (!cancelled)
          toast.error(error instanceof Error ? error.message : "Unable to load reviews.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setProductId("");
    setRating("5");
    setComment("");
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(
        editingId ? `/api/buyer/reviews/${editingId}` : `/api/products/${productId}/reviews`,
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ rating: Number(rating), comment }),
        }
      );
      const body = await read(response);
      setReviews((current) =>
        editingId
          ? current.map((review) => (review.id === editingId ? body.review : review))
          : [body.review, ...current]
      );
      toast.success(editingId ? "Review updated." : "Review published.");
      resetForm();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save review.");
    } finally {
      setSaving(false);
    }
  };

  const edit = (review: Review) => {
    setEditingId(review.id);
    setProductId(review.productId);
    setRating(String(review.rating));
    setComment(review.comment);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await read(
        await fetch(`/api/buyer/reviews/${deleteTarget.id}`, {
          method: "DELETE",
          credentials: "include",
        })
      );
      setReviews((current) => current.filter((item) => item.id !== deleteTarget.id));
      toast.success("Review deleted.");
      if (editingId === deleteTarget.id) resetForm();
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to delete review.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section>
      <PageHeader description="Share your experience with products you purchased." />

      {loading ? (
        <div className="space-y-4" role="status">
          <div className="h-72 animate-pulse rounded-3xl bg-muted" />
          <div className="h-32 animate-pulse rounded-3xl bg-muted" />
          <span className="sr-only">Loading reviews...</span>
        </div>
      ) : (
        <div className="space-y-6">
          <Reveal>
            <Panel title={editingId ? "Edit your review" : "Review a purchased product"}>
              <form onSubmit={submit} className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="review-product" className="text-sm font-medium">
                    Product
                  </label>
                  <select
                    id="review-product"
                    required={!editingId}
                    disabled={Boolean(editingId)}
                    value={productId}
                    onChange={(event) => setProductId(event.target.value)}
                    className={`${controlClass} w-full disabled:opacity-60`}
                  >
                    <option value="">Choose a product</option>
                    {editingId
                      ? reviews
                          .filter((review) => review.id === editingId)
                          .map((review) => (
                            <option key={review.productId} value={review.productId}>
                              {review.productName || "Product"}
                            </option>
                          ))
                      : products.map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.name}
                          </option>
                        ))}
                  </select>
                  {!editingId && products.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      You have no purchased products left to review.
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <span className="text-sm font-medium">Rating</span>
                  <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={Number(rating) === value}
                        aria-label={`${value} star${value > 1 ? "s" : ""}`}
                        onClick={() => setRating(String(value))}
                        className="rounded-full p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Star
                          className={cn(
                            "size-8",
                            value <= Number(rating)
                              ? "fill-chart-1 text-chart-1"
                              : "text-border"
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="review-comment" className="text-sm font-medium">
                    Your review
                  </label>
                  <textarea
                    id="review-comment"
                    required
                    maxLength={2000}
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    rows={4}
                    placeholder="Share your experience"
                    className={`${controlClass} h-auto w-full rounded-2xl py-3`}
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button type="submit" size="lg" disabled={saving || (!editingId && !productId)}>
                    {saving ? "Saving..." : editingId ? "Update review" : "Publish review"}
                  </Button>
                  {editingId ? (
                    <Button type="button" size="lg" variant="outline" onClick={resetForm}>
                      Cancel
                    </Button>
                  ) : null}
                </div>
              </form>
            </Panel>
          </Reveal>

          {reviews.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="card-lift flex flex-col rounded-3xl border border-border bg-card p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display truncate text-lg font-semibold">
                        {review.productName || "Product"}
                      </h2>
                      <StarRating value={review.rating} className="mt-1" />
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(review.updatedAt || review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
                    {review.comment}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <Button type="button" size="sm" variant="outline" onClick={() => edit(review)}>
                      <Pencil aria-hidden="true" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeleteTarget(review)}
                    >
                      <Trash2 aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-border p-12 text-center">
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <MessageSquare className="size-6" aria-hidden="true" />
              </span>
              <h2 className="font-display mt-5 text-lg font-semibold">
                You have not reviewed any product yet
              </h2>
              <Link
                href="/dashboard/buyer/purchases"
                className={cn(buttonVariants({ variant: "outline" }), "mt-5")}
              >
                View your purchases
              </Link>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this review?"
        message="Your review will be removed and the product rating will be recalculated."
        confirmLabel="Delete review"
        busy={deleting}
        onConfirm={() => void remove()}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
