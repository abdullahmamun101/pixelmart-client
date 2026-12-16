"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function Footer() {
  const { data: session } = authClient.useSession();
  const role = session?.user
    ? (session.user as typeof session.user & { role?: string }).role
    : undefined;

  return (
    <footer className="overflow-hidden border-t border-border bg-background text-foreground">
      <div className="mx-auto w-full max-w-7xl px-6 pb-0 pt-12 sm:px-10 lg:px-16 lg:pt-16">
        <div className="grid gap-10 border-b border-border pb-12 md:grid-cols-[1.3fr_0.7fr_0.7fr_0.7fr] lg:gap-16">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground hover:text-primary">
              <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <span className="text-sm">✦</span>
              </span>
              PixelMart
            </Link>
            <p className="mt-5 text-sm leading-6 text-muted-foreground">
              A digital marketplace for creators, makers, and people who build what&apos;s next.
            </p>
          </div>

          <FooterColumn title="Explore">
            <FooterLink href="/">Home</FooterLink>
            <FooterLink href="/products">Explore Products</FooterLink>
            {role === "buyer" ? <FooterLink href="/become-seller">Become a Seller</FooterLink> : null}
          </FooterColumn>

          <FooterColumn title="Account">
            <FooterLink href="/login">Login</FooterLink>
            <FooterLink href="/register">Register</FooterLink>
            <span className="text-sm text-muted-foreground">Dashboard unavailable</span>
          </FooterColumn>

          <FooterColumn title="Contact & Social">
            <span className="text-sm text-muted-foreground">Contact details unavailable</span>
            <span className="text-sm text-muted-foreground">Social links unavailable</span>
          </FooterColumn>
        </div>

        <div className="flex flex-col gap-5 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">© 2026 PixelMart. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5 text-xs">
            <span className="text-muted-foreground">Privacy Policy unavailable</span>
            <span className="text-muted-foreground">Terms &amp; Conditions unavailable</span>
          </div>
        </div>

        <div className="mt-12 flex items-end justify-between gap-4 overflow-hidden lg:mt-16">
          <p className="whitespace-nowrap text-[clamp(4rem,17vw,15rem)] font-semibold leading-[0.72] tracking-[-0.09em] text-foreground">
            PIXELMART
          </p>
          <ArrowUpRight className="mb-2 size-8 shrink-0 text-muted-foreground sm:size-12" aria-hidden="true" />
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground">{title}</p>
      <div className="flex flex-col items-start gap-2">{children}</div>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
      {children}
      <ArrowUpRight className="size-3" aria-hidden="true" />
    </Link>
  );
}
