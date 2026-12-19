import Link from "next/link";
import { Star } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export type PublicProduct = { id: string; name: string; categoryId: string; categoryName?: string; thumbnail: string; previewImages: string[]; shortDescription: string; description: string; price: number; discountPrice?: number; tags: string[]; fileType: "zip" | "pdf"; fileSize: number; status: string; totalSales: number; averageRating: number; reviewCount: number; createdAt: string; sellerId: string; sellerName?: string };

export default function ProductCard({ product }: { product: PublicProduct }) {
  const hasDiscount = typeof product.discountPrice === "number" && product.discountPrice < product.price;
  const finalPrice = hasDiscount ? (product.discountPrice as number) : product.price;
  const percentOff = hasDiscount ? Math.round(((product.price - finalPrice) / product.price) * 100) : 0;
  return (
    <article className="card-lift group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-3">
      <Link href={`/products/${product.id}`} className="relative block aspect-[3/2] overflow-hidden rounded-2xl bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.thumbnail} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3 rounded-full bg-card/90 px-3 py-1 text-xs font-medium text-card-foreground backdrop-blur">{product.categoryName || "Digital product"}</span>
        {hasDiscount ? <span className="absolute right-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">-{percentOff}%</span> : null}
      </Link>
      <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
        <Link href={`/products/${product.id}`} className="font-display line-clamp-2 text-lg font-semibold leading-snug tracking-tight hover:underline">{product.name}</Link>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">{product.shortDescription}</p>
        <div className="mt-4 flex items-center justify-between gap-3"><Link href={`/sellers/${product.sellerId}`} className="min-w-0 truncate text-xs text-muted-foreground transition-colors hover:text-foreground">By {product.sellerName || "PixelMart seller"}</Link><span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium"><Star className="size-3.5 fill-chart-1 text-chart-1" aria-hidden="true" />{product.averageRating.toFixed(1)}<span className="text-muted-foreground">({product.reviewCount})</span></span></div>
        <div className="mt-4 flex items-center justify-between gap-3"><div className="flex items-baseline gap-2"><span className="font-display text-xl font-bold">${finalPrice.toFixed(2)}</span>{hasDiscount ? <span className="text-xs text-muted-foreground line-through">${product.price.toFixed(2)}</span> : null}</div><Link href={`/products/${product.id}`} className={buttonVariants({ size: "sm" })}>View Details</Link></div>
      </div>
    </article>
  );
}
