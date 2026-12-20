"use client";
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Download, FileText, ShoppingBag, Star, Wallet } from "lucide-react";
import { DownloadButton } from "@/components/orders/download-button";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import {
  EmptyState,
  PageHeader,
  Panel,
  StatCard,
  StatusBadge,
} from "@/components/dashboard/ui";

type Order = {
  id: string;
  date: string;
  products: Array<{ productId: string; name: string; fileType?: string }>;
  total: number;
  paymentStatus: string;
  orderStatus: string;
};
type DownloadItem = {
  orderId?: string;
  productId: string;
  productName: string;
  fileType: string;
  downloadedAt: string;
};
type Overview = {
  totalPurchases: number;
  totalAmountSpent: number;
  downloadableProducts: number;
  totalReviews: number;
  recentPurchases: Order[];
  recentlyAccessedDownloads: DownloadItem[];
};

async function read(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Something went wrong.");
  return body;
}

export default function BuyerDashboardPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        setOverview(await read(await fetch("/api/buyer/overview", { credentials: "include" })));
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to load your dashboard.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6" role="status">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-36 animate-pulse rounded-3xl bg-muted" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-3xl bg-muted" />
          <div className="h-72 animate-pulse rounded-3xl bg-muted" />
        </div>
        <span className="sr-only">Loading buyer dashboard...</span>
      </div>
    );
  }

  if (!overview) {
    return (
      <EmptyState
        title="Unable to load buyer overview"
        text="Please refresh the page and try again."
      />
    );
  }

  return (
    <section>
      <PageHeader description="Your purchases, downloads, and reviews in one place." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Reveal>
          <StatCard label="Purchases" value={overview.totalPurchases} icon={ShoppingBag} />
        </Reveal>
        <Reveal delay={0.05}>
          <StatCard
            featured
            label="Amount spent"
            value={`$${overview.totalAmountSpent.toFixed(2)}`}
            icon={Wallet}
          />
        </Reveal>
        <Reveal delay={0.1}>
          <StatCard
            label="Downloadable products"
            value={overview.downloadableProducts}
            icon={Download}
          />
        </Reveal>
        <Reveal delay={0.15}>
          <StatCard label="Reviews" value={overview.totalReviews} icon={Star} />
        </Reveal>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Reveal>
          <Panel
            title="Recent purchases"
            action={
              <Link
                href="/dashboard/buyer/purchases"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                View all
                <ArrowRight aria-hidden="true" />
              </Link>
            }
          >
            {overview.recentPurchases.length ? (
              <div className="space-y-3">
                {overview.recentPurchases.map((order) => (
                  <div
                    key={order.id}
                    className="card-lift rounded-2xl border border-border bg-background p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-xs text-muted-foreground">
                        #{order.id.slice(-8)}
                      </p>
                      <span className="font-display text-lg font-bold">
                        ${order.total.toFixed(2)}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <StatusBadge status={order.paymentStatus} />
                      <span className="text-xs text-muted-foreground">
                        {new Date(order.date).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">
                      {order.products.map((product) => product.name).join(", ")}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={ShoppingBag}
                title="No purchases yet"
                text="Your paid orders will appear here."
              />
            )}
          </Panel>
        </Reveal>

        <Reveal delay={0.08}>
          <Panel title="Recently accessed downloads">
            {overview.recentlyAccessedDownloads.length ? (
              <div className="space-y-3">
                {overview.recentlyAccessedDownloads.map((download, index) => (
                  <div
                    key={`${download.productId}-${download.downloadedAt}-${index}`}
                    className="card-lift flex items-center justify-between gap-3 rounded-2xl border border-border bg-background p-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                        <FileText className="size-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{download.productName}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {new Date(download.downloadedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    {download.orderId ? (
                      <DownloadButton
                        orderId={download.orderId}
                        productId={download.productId}
                        productName={download.productName}
                        fileType={download.fileType}
                      />
                    ) : null}
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Download}
                title="No downloads accessed yet"
                text="Files you download will show up here."
              />
            )}
          </Panel>
        </Reveal>
      </div>
    </section>
  );
}
