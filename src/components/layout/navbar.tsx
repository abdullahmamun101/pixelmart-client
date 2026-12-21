"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, LayoutDashboard, LogOut, Menu, ShoppingCart, UserRound, X, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath, getUserRole } from "@/lib/auth-navigation";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";

type NavItem = { href: string; label: string; match?: string };
const dashboardLabels = { admin: "Admin Dashboard", seller: "Seller Dashboard", buyer: "Buyer Dashboard" } as const;

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const user = session?.user;
  const role = getUserRole(user);
  const dashboardHref = getDashboardPath(role);
  const dashboardLabel = role ? dashboardLabels[role] : null;
  const canBecomeSeller = !user || role === "buyer";
  const becomeSellerHref = user ? "/become-seller" : "/login?redirect=%2Fbecome-seller";
  const links: NavItem[] = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Explore Products" },
    { href: "/about", label: "About Us" },
    ...(canBecomeSeller ? [{ href: becomeSellerHref, label: "Become a Seller", match: "/become-seller" }] : []),
    ...(dashboardHref && dashboardLabel ? [{ href: dashboardHref, label: dashboardLabel }] : []),
  ];
  const isActive = (item: NavItem) => { const target = item.match ?? item.href; return target === "/" ? pathname === "/" : pathname.startsWith(target); };
  const closeMenu = () => setMenuOpen(false);
  const handleSignOut = async () => {
    setIsSigningOut(true);
    try { await authClient.signOut(); closeMenu(); toast.success("You have been logged out"); router.refresh(); }
    catch { toast.error("Could not log out. Please try again."); }
    finally { setIsSigningOut(false); }
  };

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 rounded-full border border-border bg-card/80 px-3 py-2 shadow-sm backdrop-blur-xl sm:px-4">
        <Logo className="pl-1" />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {links.map((item) => { const active = isActive(item); return <Link key={item.label} href={item.href} className={cn("relative whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors xl:px-4", active ? "text-primary-foreground" : "text-muted-foreground hover:bg-muted/70 hover:text-foreground")}>
            {active ? <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 380, damping: 32 }} /> : null}<span className="relative">{item.label}</span>
          </Link>; })}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          {isPending ? <div className="h-10 w-28 animate-pulse rounded-full bg-muted" aria-label="Loading session" /> : user ? <>{role === "buyer" ? <CartLink /> : null}<UserMenu name={user.name} email={user.email} image={user.image} dashboardHref={dashboardHref} dashboardLabel={dashboardLabel} isSigningOut={isSigningOut} onSignOut={handleSignOut} /></> : <><Link href="/login" className={buttonVariants({ variant: "ghost" })}>Login</Link><Link href="/register" className={buttonVariants()}>Register</Link></>}
        </div>
        <div className="flex items-center gap-1 lg:hidden"><ThemeToggle /><Button type="button" variant="outline" size="icon" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</Button></div>
      </div>
      <AnimatePresence>{menuOpen ? <motion.nav id="mobile-menu" aria-label="Mobile navigation" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="mx-auto mt-2 max-w-7xl rounded-3xl border border-border bg-card p-3 shadow-xl lg:hidden">
        <div className="flex flex-col gap-1">{links.map((item) => <Link key={item.label} href={item.href} onClick={closeMenu} className={cn("rounded-2xl px-4 py-3 text-sm font-medium transition-colors", isActive(item) ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted")}>{item.label}</Link>)}</div>
        <div className="mt-2 border-t border-border pt-3">{isPending ? <div className="h-10 animate-pulse rounded-2xl bg-muted" aria-label="Loading session" /> : user ? <div className="flex flex-col gap-1"><div className="flex items-center gap-3 px-3 pb-2"><Avatar name={user.name} image={user.image} className="size-10" /><div className="min-w-0"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-muted-foreground">{user.email}</p></div></div>{role === "buyer" ? <MobileLink href="/cart" icon={ShoppingCart} onClick={closeMenu}>Cart</MobileLink> : null}<MobileLink href="/profile" icon={UserRound} onClick={closeMenu}>Profile</MobileLink><button type="button" disabled={isSigningOut} onClick={handleSignOut} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"><LogOut className="size-4" aria-hidden="true" />{isSigningOut ? "Logging out..." : "Logout"}</button></div> : <div className="grid grid-cols-2 gap-2"><Link href="/login" onClick={closeMenu} className={buttonVariants({ variant: "outline" })}>Login</Link><Link href="/register" onClick={closeMenu} className={buttonVariants()}>Register</Link></div>}</div>
      </motion.nav> : null}</AnimatePresence>
    </header>
  );
}

function CartLink() { return <Link href="/cart" aria-label="Cart" className="inline-flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"><ShoppingCart className="size-5" aria-hidden="true" /></Link>; }
function MobileLink({ href, icon: Icon, onClick, children }: { href: string; icon: LucideIcon; onClick: () => void; children: React.ReactNode }) { return <Link href={href} onClick={onClick} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"><Icon className="size-4" aria-hidden="true" />{children}</Link>; }
function Avatar({ name, image, className }: { name: string; image?: string | null; className?: string }) { if (image) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={image} alt="" className={cn("rounded-full object-cover", className)} />;
} return <span className={cn("flex items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground", className)}>{name.trim().charAt(0).toUpperCase() || "U"}</span>; }

function UserMenu({ name, email, image, dashboardHref, dashboardLabel, isSigningOut, onSignOut }: { name: string; email: string; image?: string | null; dashboardHref: string | null; dashboardLabel: string | null; isSigningOut: boolean; onSignOut: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const onPointerDown = (event: MouseEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false); }; const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); }; document.addEventListener("mousedown", onPointerDown); document.addEventListener("keydown", onKeyDown); return () => { document.removeEventListener("mousedown", onPointerDown); document.removeEventListener("keydown", onKeyDown); }; }, [open]);
  const itemClass = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted";
  return <div ref={ref} className="relative"><button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((value) => !value)} className="flex items-center gap-2 rounded-full border border-border bg-background py-1 pl-1 pr-3 transition-colors hover:bg-muted"><Avatar name={name} image={image} className="size-8" /><span className="hidden max-w-28 truncate text-sm font-medium xl:block">{name}</span><ChevronDown className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden="true" /></button><AnimatePresence>{open ? <motion.div role="menu" initial={{ opacity: 0, scale: 0.96, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: -6 }} transition={{ duration: 0.15 }} className="absolute right-0 top-full mt-3 w-64 origin-top-right rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl"><div className="flex items-center gap-3 px-3 py-3"><Avatar name={name} image={image} className="size-10" /><div className="min-w-0"><p className="truncate text-sm font-semibold">{name}</p><p className="truncate text-xs text-muted-foreground">{email}</p></div></div><div className="my-1 h-px bg-border" />{dashboardHref && dashboardLabel ? <Link href={dashboardHref} role="menuitem" onClick={() => setOpen(false)} className={itemClass}><LayoutDashboard className="size-4" aria-hidden="true" />{dashboardLabel}</Link> : null}<Link href="/profile" role="menuitem" onClick={() => setOpen(false)} className={itemClass}><UserRound className="size-4" aria-hidden="true" />Profile</Link><div className="my-1 h-px bg-border" /><button type="button" role="menuitem" disabled={isSigningOut} onClick={onSignOut} className={cn(itemClass, "text-destructive hover:bg-destructive/10 disabled:opacity-50")}><LogOut className="size-4" aria-hidden="true" />{isSigningOut ? "Logging out..." : "Logout"}</button></motion.div> : null}</AnimatePresence></div>;
}
