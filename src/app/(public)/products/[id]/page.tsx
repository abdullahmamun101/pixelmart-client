
"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  CalendarClock,
  ChevronRight,
  FileText,
  HardDrive,
  ShieldCheck,
  ShoppingCart,
  Star,
  Trash2,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StarRating } from "@/components/marketplace/star-rating";
import { Reveal } from "@/components/motion/reveal";
import { authClient } from "@/lib/auth-client";
import { getUserRole } from "@/lib/auth-navigation";
import { cn } from "@/lib/utils";

type Review = {
  id: string;
  rating: number;
  comment: string;
  buyerName?: string;
  createdAt: string;
};
type Detail = {
  id: string;
  name: string;
  category?: { id: string; name: string } | null;
  categoryName?: string;
  thumbnail: string;
  previewImages: string[];
  shortDescription: string;
  description: string;
  price: number;
  discountPrice?: number;
  tags: string[];
  fileType: string;
  fileSize?: number;
  updatedAt?: string;
  createdAt?: string;
  averageRating: number;
  reviewCount: number;
  seller: { id: string; name: string; image: string | null } | null;
};

async function read(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Something went wrong.");
  return body;
}
// fileSize unit: bytes. Agent: confirm the unit in the server code
// and change this helper if the stored value is not in bytes.
function formatSize(size?: number) {
  if (typeof size !== "number" || !Number.isFinite(size) || size <= 0) return null;
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}
export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [product, setProduct] = useState<Detail | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewLoading, setReviewLoading] = useState(true);
  const [error, setError] = useState("");
  const [eligible, setEligible] = useState(false);
  const [ownReview, setOwnReview] = useState<Review | null>(null);
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [savingReview, setSavingReview] = useState(false);
  const [cartBusy, setCartBusy] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    void (async () => {
      try {
        const body = await read(await fetch(`/api/products/${id}`));
        setProduct(body.product);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load product.");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  useEffect(() => {
    void (async () => {
      try {
        const body = await read(await fetch(`/api/products/${id}/reviews?pageSize=48`));
        setReviews(body.reviews || []);
      } catch (loadError) {
        toast.error(loadError instanceof Error ? loadError.message : "Unable to load reviews.");
      } finally {
        setReviewLoading(false);
      }
    })();
  }, [id]);

  useEffect(() => {
    if (getUserRole(session?.user) !== "buyer") return;
    void (async () => {
      try {
        const body = await read(
          await fetch(`/api/buyer/review-eligibility/${id}`, { credentials: "include" })
        );
        setEligible(Boolean(body.eligible));
        setOwnReview(body.review || null);
        if (body.review) {
          setRating(String(body.review.rating));
          setComment(body.review.comment);
        }
      } catch {
        setEligible(false);
      }
    })();
  }, [id, session]);

  const addToCart = async (goToCheckout: boolean) => {
    if (!session) {
      router.push(`/login?redirect=${encodeURIComponent(`/products/${id}`)}`);
      return;
    }
    setCartBusy(true);
    try {
      await read(
        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ productId: id }),
        })
      );
      toast.success("Added to cart.");
      if (goToCheckout) router.push("/checkout");
    } catch (actionError) {
      toast.error(actionError instanceof Error ? actionError.message : "Unable to add to cart.");
    } finally {
      setCartBusy(false);
    }
  };

  const saveReview = async (event: FormEvent) => {
    event.preventDefault();
    setSavingReview(true);
    try {
      const response = await fetch(
        ownReview ? `/api/buyer/reviews/${ownReview.id}` : `/api/products/${id}/reviews`,
        {
          method: ownReview ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ rating: Number(rating), comment }),
        }
      );
      const body = await read(response);
      const next = body.review as Review;
      setOwnReview(next);
      setReviews((current) =>
        ownReview
          ? current.map((item) => (item.id === next.id ? next : item))
          : [next, ...current]
      );
      toast.success(ownReview ? "Review updated." : "Review published.");
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "Unable to save review.");
    } finally {
      setSavingReview(false);
    }
  };

  const deleteReview = async () => {
    if (!ownReview) return;
    try {
      await read(
        await fetch(`/api/buyer/reviews/${ownReview.id}`, {
          method: "DELETE",
          credentials: "include",
        })
      );
      setReviews((current) => current.filter((item) => item.id !== ownReview.id));
      setOwnReview(null);
      setComment("");
      setRating("5");
      toast.success("Review deleted.");
    } catch (deleteError) {
      toast.error(deleteError instanceof Error ? deleteError.message : "Unable to delete review.");
    }
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="aspect-[3/2] animate-pulse rounded-3xl bg-muted" />
          <div className="space-y-4">
            <div className="h-6 w-32 animate-pulse rounded-full bg-muted" />
            <div className="h-12 animate-pulse rounded-2xl bg-muted" />
            <div className="h-40 animate-pulse rounded-3xl bg-muted" />
          </div>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">
          {error || "Product not found."}
        </h1>
        <Link
          href="/products"
          className="mt-5 inline-flex font-semibold text-foreground underline-offset-4 hover:underline"
        >
          Back to all products
        </Link>
      </div>
    );
  }

  const hasDiscount =
    typeof product.discountPrice === "number" && product.discountPrice < product.price;
  const finalPrice = hasDiscount ? (product.discountPrice as number) : product.price;
  const percentOff = hasDiscount
    ? Math.round(((product.price - finalPrice) / product.price) * 100)
    : 0;
  const images = [product.thumbnail, ...product.previewImages];
  const categoryName = product.category?.name || product.categoryName;
  const size = formatSize(product.fileSize);
  const updated = product.updatedAt || product.createdAt;

  return (
    <section className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:px-10">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        <Link href="/products" className="transition-colors hover:text-foreground">
          Products
        </Link>
        <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="aspect-[3/2] overflow-hidden rounded-3xl border border-border bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={activeImage}
              src={images[activeImage] ?? product.thumbnail}
              alt={product.name}
              className="h-full w-full animate-in fade-in object-cover duration-300"
            />
          </div>
          {images.length > 1 ? (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`Show image ${index + 1}`}
                  aria-current={activeImage === index}
                  className={cn(
                    "aspect-[3/2] overflow-hidden rounded-2xl border-2 bg-muted transition-all hover:-translate-y-0.5",
                    activeImage === index
                      ? "border-primary"
                      : "border-transparent opacity-70 hover:opacity-100"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-7">
            {categoryName ? (
              product.category?.id ? (
                <Link
                  href={`/products?category=${product.category.id}`}
                  className="inline-flex rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-foreground"
                >
                  {categoryName}
                </Link>
              ) : (
                <span className="inline-flex rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-foreground">
                  {categoryName}
                </span>
              )
            ) : null}

            <h1 className="font-display mt-4 text-3xl font-bold sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-3 text-muted-foreground">{product.shortDescription}</p>

            <div className="mt-4 flex items-center gap-2 text-sm">
              <StarRating value={product.averageRating} />
              <span className="font-semibold">{product.averageRating.toFixed(1)}</span>
              <span className="text-muted-foreground">
                ({product.reviewCount} review{product.reviewCount === 1 ? "" : "s"})
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="font-display text-4xl font-bold">
                ${finalPrice.toFixed(2)}
              </span>
              {hasDiscount ? (
                <>
                  <span className="text-lg text-muted-foreground line-through">
                    ${product.price.toFixed(2)}
                  </span>
                  <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                    -{percentOff}%
                  </span>
                </>
              ) : null}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button
                type="button"
                size="lg"
                disabled={cartBusy}
                onClick={() => void addToCart(true)}
              >
                <Zap aria-hidden="true" />
                Buy Now
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                disabled={cartBusy}
                onClick={() => void addToCart(false)}
              >
                <ShoppingCart aria-hidden="true" />
                Add to Cart
              </Button>
            </div>

            <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-foreground" aria-hidden="true" />
                Secure checkout with verified payment
              </li>
              <li className="flex items-center gap-2">
                <Zap className="size-4 text-foreground" aria-hidden="true" />
                Instant download after purchase
              </li>
            </ul>

            <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-6 text-sm">
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-muted-foreground">File type</dt>
                  <dd className="font-semibold">{product.fileType.toUpperCase()}</dd>
                </div>
              </div>
              {size ? (
                <div className="flex items-center gap-2">
                  <HardDrive className="size-4 text-muted-foreground" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-muted-foreground">File size</dt>
                    <dd className="font-semibold">{size}</dd>
                  </div>
                </div>
              ) : null}
              {updated ? (
                <div className="col-span-2 flex items-center gap-2">
                  <CalendarClock className="size-4 text-muted-foreground" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-muted-foreground">Last updated</dt>
                    <dd className="font-semibold">
                      {new Date(updated).toLocaleDateString()}
                    </dd>
                  </div>
                </div>
              ) : null}
            </dl>

            {product.seller ? (
              <Link
                href={`/sellers/${product.seller.id}`}
                className="group mt-6 flex items-center gap-3 rounded-2xl border border-border p-3 transition-all hover:-translate-y-0.5 hover:bg-muted"
              >
                <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-sm font-bold text-accent-foreground ring-2 ring-primary/60">
                  {product.seller.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={product.seller.image} alt="" className="size-full object-cover" />
                  ) : (
                    product.seller.name.slice(0, 1)
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-muted-foreground">Sold by</span>
                  <span className="block truncate font-semibold">{product.seller.name}</span>
                </span>
                <ChevronRight
                  className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <Reveal>
          <article className="rounded-3xl border border-border bg-card p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold">About this product</h2>
            <p className="mt-4 whitespace-pre-wrap leading-7 text-muted-foreground">
              {product.description}
            </p>
            {product.tags.length ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/products?search=${encodeURIComponent(tag)}`}
                    className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            ) : null}
          </article>
        </Reveal>

        <Reveal delay={0.08}>
          <aside className="space-y-4">
            <div className="rounded-3xl border border-border bg-card p-6">
              <h2 className="font-display text-2xl font-bold">Reviews</h2>
              <div className="mt-4 flex items-center gap-4">
                <span className="font-display text-5xl font-bold">
                  {product.averageRating.toFixed(1)}
                </span>
                <div>
                  <StarRating value={product.averageRating} size="size-5" />
                  <p className="mt-1 text-sm text-muted-foreground">
                    {product.reviewCount} review{product.reviewCount === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
            </div>

            {reviewLoading ? (
              <div className="space-y-3">
                <div className="h-24 animate-pulse rounded-3xl bg-muted" />
                <div className="h-24 animate-pulse rounded-3xl bg-muted" />
              </div>
            ) : reviews.length ? (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="card-lift rounded-3xl border border-border bg-card p-5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground">
                        {(review.buyerName || "P").slice(0, 1).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          {review.buyerName || "PixelMart buyer"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <StarRating value={review.rating} size="size-3.5" />
                    </div>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      {review.comment}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-3xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No reviews yet.
              </p>
            )}

            {eligible ? (
              <form
                onSubmit={saveReview}
                className="space-y-4 rounded-3xl border border-border bg-card p-5"
              >
                <h3 className="font-display text-lg font-semibold">
                  {ownReview ? "Edit your review" : "Review this product"}
                </h3>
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
                          "size-7",
                          value <= Number(rating)
                            ? "fill-chart-1 text-chart-1"
                            : "text-border"
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  required
                  maxLength={2000}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  rows={4}
                  placeholder="Share your experience"
                  className="w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
                />
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" disabled={savingReview}>
                    {savingReview
                      ? "Saving..."
                      : ownReview
                        ? "Update review"
                        : "Publish review"}
                  </Button>
                  {ownReview ? (
                    <Button type="button" variant="outline" onClick={() => void deleteReview()}>
                      <Trash2 aria-hidden="true" />
                      Delete
                    </Button>
                  ) : null}
                </div>
              </form>
            ) : null}
          </aside>
        </Reveal>
      </div>
    </section>
  );
}
