"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Sparkles, UserCircle, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);

    try {
      await authClient.signOut();
      closeMenu();
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  const user = session?.user;
  const role = user ? (user as typeof user & { role?: string }).role : undefined;
  const dashboardNavigation = getDashboardNavigation(role);
  const canBecomeSeller = !user || role === "buyer";
  const becomeSellerHref = user ? "/become-seller" : "/login?redirect=%2Fbecome-seller";

  return (
    <header className="sticky top-0 z-40 bg-muted/80 px-4 py-4 backdrop-blur supports-[backdrop-filter]:bg-muted/70 sm:px-6 lg:px-10">
      <div className="mx-auto flex min-h-12 w-full max-w-7xl items-center justify-between gap-4 rounded-full bg-foreground px-4 py-2 text-background shadow-lg shadow-foreground/10 sm:px-6">
        <Link
          href="/"
          onClick={closeMenu}
          className="font-display flex shrink-0 items-center gap-2 text-sm font-semibold tracking-tight text-background transition-opacity hover:opacity-80 sm:text-base"
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          PixelMart
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          <Link
            href="/"
            className="rounded-full px-3 py-2 text-xs font-medium text-background/75 transition-colors hover:bg-background/10 hover:text-background"
          >
            Home
          </Link>
          <Link
            href="/products"
            className="rounded-full px-3 py-2 text-xs font-medium text-background/75 transition-colors hover:bg-background/10 hover:text-background"
          >
            Explore Products
          </Link>
          {canBecomeSeller ? (
            <Link
              href={becomeSellerHref}
              className="rounded-full px-3 py-2 text-xs font-medium text-background/75 transition-colors hover:bg-background/10 hover:text-background"
            >
              Become a Seller
            </Link>
          ) : null}
          {dashboardNavigation ? (
            <Link
              href={dashboardNavigation.href}
              className="rounded-full px-3 py-2 text-xs font-medium text-background/75 transition-colors hover:bg-background/10 hover:text-background"
            >
              {dashboardNavigation.label}
            </Link>
          ) : null}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-background/15" aria-label="Loading session" />
          ) : user ? (
            <AuthenticatedActions
              name={user.name}
              image={user.image}
              isSigningOut={isSigningOut}
              onSignOut={handleSignOut}
            />
          ) : (
            <GuestActions />
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="border-background/20 bg-background/10 text-background hover:bg-background/20 hover:text-background lg:hidden"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
      </div>

      {isMenuOpen ? (
        <nav className="mx-4 mt-2 rounded-3xl bg-foreground p-3 text-background shadow-lg shadow-foreground/10 sm:mx-6 lg:mx-10" aria-label="Mobile navigation">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-1">
            <Link
              href="/"
              onClick={closeMenu}
              className="rounded-2xl px-4 py-3 text-sm font-medium text-background/80 transition-colors hover:bg-background/10 hover:text-background"
            >
              Home
            </Link>
            <Link href="/products" onClick={closeMenu} className="rounded-2xl px-4 py-3 text-sm font-medium text-background/80 transition-colors hover:bg-background/10 hover:text-background">
              Explore Products
            </Link>
            {canBecomeSeller ? (
              <Link href={becomeSellerHref} onClick={closeMenu} className="rounded-2xl px-4 py-3 text-sm font-medium text-background/80 transition-colors hover:bg-background/10 hover:text-background">
                Become a Seller
              </Link>
            ) : null}

            {isPending ? (
              <div className="h-10 animate-pulse rounded-2xl bg-background/15" aria-label="Loading session" />
            ) : user ? (
              <AuthenticatedActions
                name={user.name}
                image={user.image}
                isSigningOut={isSigningOut}
                onSignOut={handleSignOut}
                dashboardHref={dashboardNavigation?.href}
                dashboardLabel={dashboardNavigation?.label}
                mobile
              />
            ) : (
              <GuestActions mobile onNavigate={closeMenu} />
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

type UserRole = "admin" | "seller" | "buyer";

function getDashboardNavigation(role: string | undefined) {
  switch (role as UserRole | undefined) {
    case "admin":
      return { href: "/dashboard/admin", label: "Admin Dashboard" };
    case "seller":
      return { href: "/dashboard/seller", label: "Seller Dashboard" };
    case "buyer":
      return { href: "/dashboard/buyer", label: "Buyer Dashboard" };
    default:
      return null;
  }
}

function GuestActions({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  return (
    <div className={mobile ? "flex flex-col gap-2" : "flex items-center gap-2"}>
      <Link
        href="/login"
        onClick={onNavigate}
        className={mobile ? "rounded-2xl px-4 py-3 text-sm font-medium text-background/80 transition-colors hover:bg-background/10 hover:text-background" : "rounded-full px-3 py-2 text-xs font-medium text-background/80 transition-colors hover:bg-background/10 hover:text-background"}
      >
        Login
      </Link>
      <Link
        href="/register"
        onClick={onNavigate}
        className={mobile ? "rounded-2xl bg-background px-4 py-3 text-center text-sm font-medium text-foreground transition-opacity hover:opacity-80" : "rounded-full bg-background px-5 py-2 text-xs font-semibold text-foreground transition-opacity hover:opacity-80"}
      >
        Register
      </Link>
    </div>
  );
}

function AuthenticatedActions({
  name,
  image,
  isSigningOut,
  onSignOut,
  dashboardHref,
  dashboardLabel,
  mobile = false,
}: {
  name: string;
  image?: string | null;
  isSigningOut: boolean;
  onSignOut: () => Promise<void>;
  dashboardHref?: string;
  dashboardLabel?: string;
  mobile?: boolean;
}) {
  return (
    <div className={mobile ? "flex flex-col gap-2" : "flex items-center gap-3"}>
      {dashboardHref ? (
        <Link href={dashboardHref} className="rounded-full px-3 py-2 text-xs font-medium text-background/80 transition-colors hover:bg-background/10 hover:text-background">
          {dashboardLabel}
        </Link>
      ) : null}
      <Link href="/profile" className={mobile ? "rounded-2xl px-4 py-3 text-sm font-medium text-background/80 transition-colors hover:bg-background/10 hover:text-background" : "rounded-full px-3 py-2 text-xs font-medium text-background/80 transition-colors hover:bg-background/10 hover:text-background"}>Profile</Link>
      <div className={mobile ? "flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-background" : "flex items-center gap-2 px-2 text-xs font-medium text-background"}>
        {image ? <img src={image} alt="" className="size-7 rounded-full object-cover" /> : <UserCircle className="size-7 text-background/70" aria-hidden="true" />}
        <span className="max-w-40 truncate">{name}</span>
      </div>
      <Button type="button" variant="outline" size="sm" disabled={isSigningOut} onClick={onSignOut} className={mobile ? "border-background/20 bg-background/10 text-background hover:bg-background/20 hover:text-background" : "border-background/20 bg-background/10 text-background hover:bg-background/20 hover:text-background"}>
        {isSigningOut ? "Signing out..." : "Sign Out"}
      </Button>
    </div>
  );
}
