import Link from "next/link";
import { ArrowRight, Search, ShieldCheck, Store, Download } from "lucide-react";
import { Highlight, PageHero } from "@/components/layout/page-hero";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";

const steps = [
  { icon: Search, title: "Discover", text: "Browse approved products from independent creators." },
  { icon: ShieldCheck, title: "Pay securely", text: "Checkout through Stripe, verified on our server." },
  { icon: Download, title: "Download", text: "Approved purchases unlock secure downloads." },
];

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
      <PageHero
        eyebrow="About PixelMart"
        title={
          <>
            A simpler home for <Highlight>digital products.</Highlight>
          </>
        }
        description="PixelMart connects independent creators with people looking for thoughtful templates, kits, code, and other downloadable resources."
      />

      <RevealGroup className="grid gap-5 sm:grid-cols-2">
        <RevealItem>
          <section className="card-lift h-full rounded-3xl border border-border bg-card p-7">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Download className="size-5" aria-hidden="true" />
            </span>
            <h2 className="font-display mt-5 text-xl font-bold">For buyers</h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              Browse approved products, pay securely through Stripe, and access your purchases from your buyer dashboard. Downloads remain available through your account after purchase.
            </p>
          </section>
        </RevealItem>
        <RevealItem>
          <section className="card-lift h-full rounded-3xl border border-border bg-card p-7">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Store className="size-5" aria-hidden="true" />
            </span>
            <h2 className="font-display mt-5 text-xl font-bold">For sellers</h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              Create a storefront, submit digital products for approval, and reach buyers without building your own checkout or delivery system.
            </p>
          </section>
        </RevealItem>
      </RevealGroup>

      <section>
        <Reveal>
          <h2 className="font-display text-3xl font-bold">How the marketplace works</h2>
        </Reveal>
        <RevealGroup className="mt-6 grid gap-4 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <RevealItem key={title} className="h-full">
              <div className="card-lift h-full rounded-3xl border border-border bg-card p-6">
                <span className="font-display flex size-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {index + 1}
                </span>
                <Icon className="mt-5 size-5 text-muted-foreground" aria-hidden="true" />
                <h3 className="font-display mt-2 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
        <Reveal>
          <p className="mt-6 leading-7 text-muted-foreground">
            PixelMart reviews products before they are published. Buyers complete payments through Stripe, and approved purchases unlock secure downloads. Accounts, payments, and downloads are protected with role-based access controls. Buyers, sellers, and administrators see only the tools and data appropriate to their role.
          </p>
        </Reveal>
      </section>

      <Reveal>
        <section className="relative overflow-hidden rounded-[2rem] bg-sidebar p-8 text-sidebar-foreground sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-primary/20 blur-3xl"
          />
          <h2 className="font-display relative text-2xl font-bold sm:text-3xl">
            Fair for creators
          </h2>
          <p className="relative mt-3 max-w-2xl text-sidebar-foreground/70">
            PixelMart keeps a 10% platform commission from seller sales; sellers receive the remaining 90% according to the marketplace&apos;s payment and earnings records.
          </p>
          <div className="relative mt-6 flex flex-wrap gap-3">
            <span className="rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-foreground">
              90% to the seller
            </span>
            <span className="rounded-full border border-sidebar-border px-5 py-2 text-sm font-bold">
              10% platform
            </span>
          </div>
          <Link href="/become-seller" className={`${buttonVariants({ size: "lg" })} relative mt-8`}>
            Become a seller
            <ArrowRight aria-hidden="true" />
          </Link>
        </section>
      </Reveal>
    </article>
  );
}
