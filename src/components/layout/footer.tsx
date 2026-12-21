"use client";
import Link from "next/link";
import { ArrowUpRight, Asterisk } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath, getUserRole } from "@/lib/auth-navigation";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";

export default function Footer() {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const role = getUserRole(user);
  const dashboardPath = getDashboardPath(role);
  return <footer className="relative mt-24 px-3 pb-3 sm:px-6 sm:pb-6">
    <div aria-hidden="true" className="absolute left-1/2 top-0 z-10 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-background bg-primary text-primary-foreground"><Asterisk className="size-9" /></div>
    <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-sidebar text-sidebar-foreground"><div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-3/4 bg-gradient-to-t from-primary/50 via-primary/15 to-transparent" />
      <div className="mx-auto w-full max-w-7xl px-6 pt-16 sm:px-10 lg:px-16">
        <div className="flex flex-col items-center gap-6 border-b border-sidebar-border pb-12 text-center"><h2 className="font-display max-w-2xl text-3xl font-bold sm:text-5xl">Find your next digital product</h2><div className="flex flex-col gap-3 sm:flex-row"><Link href="/products" className={buttonVariants({ size: "lg" })}>Explore Products<ArrowUpRight aria-hidden="true" /></Link><Link href="/contact" className={cn(buttonVariants({ size: "lg", variant: "ghost" }), "border border-sidebar-border text-sidebar-foreground hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground")}>Contact Us</Link></div></div>
        <RevealGroup className="grid gap-12 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <RevealItem className="max-w-sm"><Logo /><p className="mt-5 text-sm leading-6 text-sidebar-foreground/65">A digital marketplace for creators, makers, and people who build what&apos;s next.</p></RevealItem>
          <RevealItem><FooterColumn title="Explore"><FooterLink href="/">Home</FooterLink><FooterLink href="/products">Explore Products</FooterLink><FooterLink href="/about">About Us</FooterLink><FooterLink href="/contact">Contact</FooterLink>{role === "buyer" ? <FooterLink href="/become-seller">Become a Seller</FooterLink> : null}</FooterColumn></RevealItem>
          <RevealItem><FooterColumn title="Account">{user ? <>{dashboardPath ? <FooterLink href={dashboardPath}>Dashboard</FooterLink> : null}<FooterLink href="/profile">Profile</FooterLink></> : <><FooterLink href="/login">Login</FooterLink><FooterLink href="/register">Register</FooterLink></>}<FooterLink href="/privacy-policy">Privacy Policy</FooterLink><FooterLink href="/terms-and-conditions">Terms &amp; Conditions</FooterLink></FooterColumn></RevealItem>
          <RevealItem><FooterColumn title="Contact & Social"><FooterLink href="/contact">{siteConfig.contact.email}</FooterLink><FooterLink href={"tel:" + siteConfig.contact.phone}>{siteConfig.contact.phone}</FooterLink><span className="text-sm text-sidebar-foreground/65">{siteConfig.contact.address}</span><div className="flex flex-wrap items-center gap-2 pt-2">{siteConfig.socialLinks.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer" aria-label={social.label} className="inline-flex h-9 items-center justify-center rounded-full border border-sidebar-border px-3.5 text-xs font-medium text-sidebar-foreground/80 transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground">{social.label === "X" ? <XLogo /> : social.label}</a>)}</div></FooterColumn></RevealItem>
        </RevealGroup>
        <div className="flex flex-col gap-4 border-t border-sidebar-border pt-6 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-sidebar-foreground/55">Â© 2026 PixelMart. All rights reserved.</p><div className="flex flex-wrap items-center gap-5 text-xs"><Link href="/privacy-policy" className="text-sidebar-foreground/55 transition-colors hover:text-primary">Privacy Policy</Link><Link href="/terms-and-conditions" className="text-sidebar-foreground/55 transition-colors hover:text-primary">Terms &amp; Conditions</Link></div></div>
        <div className="mt-10 select-none" aria-hidden="true"><svg viewBox="0 0 900 130" className="font-display block w-full text-sidebar-foreground" preserveAspectRatio="xMidYMax meet"><defs><linearGradient id="pixelmart-wordmark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="currentColor" stopOpacity="0.95" /><stop offset="1" stopColor="currentColor" stopOpacity="0.1" /></linearGradient></defs><text x="0" y="150" fontSize="150" fontWeight="800" textLength="900" lengthAdjust="spacingAndGlyphs" fill="url(#pixelmart-wordmark)">PIXELMART</text></svg></div>
      </div>
    </div>
  </footer>;
}
function XLogo() { return <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current"><path d="M18.244 2H21.5l-7.11 8.13L22.75 22h-6.57l-5.145-6.72L5.16 22H1.9l7.6-8.69L1.5 2h6.74l4.65 6.15L18.244 2Zm-1.15 17.84h1.82L7.23 4.05H5.28l11.814 15.79Z" /></svg>; }
function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) { return <div className="flex flex-col gap-4"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{title}</p><div className="flex flex-col items-start gap-2.5">{children}</div></div>; }
function FooterLink({ href, children }: { href: string; children: React.ReactNode }) { return <Link href={href} className="inline-flex items-center break-all text-sm text-sidebar-foreground/65 transition-all hover:translate-x-1 hover:text-primary">{children}</Link>; }
