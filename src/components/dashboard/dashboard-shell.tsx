"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, MessageSquare, Package, Store, Tags, UserCircle, Users, X } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath, getUserRole, type UserRole } from "@/lib/auth-navigation";
import { Button } from "@/components/ui/button";

const roleLabels: Record<UserRole, string> = {
  admin: "Admin",
  seller: "Seller",
  buyer: "Buyer",
};

export default function DashboardShell({ requiredRole, children }: { requiredRole: UserRole; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending, error } = authClient.useSession();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    if (!isPending && (error || !session)) {
      toast.error("Your session has expired. Please sign in again.");
    }
  }, [error, isPending, session]);

  const role = getUserRole(session?.user);

  if (isPending) {
    return <DashboardLoading />;
  }

  if (!session?.user || !role) {
    return <DashboardUnauthorized redirectPath={pathname} />;
  }

  if (role !== requiredRole) {
    return <DashboardUnauthorized title="Unauthorized dashboard" message="Your account cannot access this dashboard." />;
  }

  const dashboardPath = getDashboardPath(role);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await authClient.signOut();
      toast.success("Signed out successfully.");
      router.replace("/");
      router.refresh();
    } catch {
      toast.error("Unable to sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button type="button" variant="ghost" size="icon" className="lg:hidden" onClick={() => setIsMenuOpen((open) => !open)} aria-label="Toggle dashboard navigation">
              {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </Button>
            <Link href={dashboardPath || "/"} className="font-display text-lg font-semibold tracking-tight">PixelMart</Link>
          </div>
          <div className="flex items-center gap-3 text-sm">
            {session.user.image ? <img src={session.user.image} alt="" className="size-8 rounded-full object-cover" /> : <UserCircle className="size-8 text-muted-foreground" aria-hidden="true" />}
            <span className="hidden max-w-48 truncate sm:inline">{session.user.name}</span>
            <Button type="button" variant="outline" size="sm" disabled={isSigningOut} onClick={handleSignOut}>{isSigningOut ? "Signing out..." : "Sign Out"}</Button>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-4rem)]">
        <aside className={`${isMenuOpen ? "block" : "hidden"} fixed inset-y-16 left-0 z-20 w-64 border-r border-border bg-card p-4 lg:static lg:block`}>
          <nav className="space-y-2" aria-label="Dashboard navigation">
            <Link href={dashboardPath || "/"} onClick={() => setIsMenuOpen(false)} className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm font-medium text-foreground">
              <Store className="size-4" aria-hidden="true" />
              {roleLabels[role]} Dashboard
            </Link>
            {role === "admin" && <Link href="/dashboard/admin/categories" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname === "/dashboard/admin/categories" ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Tags className="size-4" aria-hidden="true" />Categories</Link>}
            {role === "admin" && <Link href="/dashboard/admin/sellers" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname === "/dashboard/admin/sellers" ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Users className="size-4" aria-hidden="true" />Seller applications</Link>}
            {role === "seller" && <Link href="/dashboard/seller/products" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith("/dashboard/seller/products") ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Package className="size-4" aria-hidden="true" />Products</Link>}
            {role === "seller" && <Link href="/dashboard/seller/reviews" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith("/dashboard/seller/reviews") ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><MessageSquare className="size-4" aria-hidden="true" />Reviews</Link>}
            {role === "seller" && <Link href="/dashboard/seller/sales" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith("/dashboard/seller/sales") ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Package className="size-4" aria-hidden="true" />Sales</Link>}
            {role === "seller" && <Link href="/dashboard/seller/earnings" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith("/dashboard/seller/earnings") ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Package className="size-4" aria-hidden="true" />Earnings</Link>}
            {role === "seller" && <Link href="/dashboard/seller/profile" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith("/dashboard/seller/profile") ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><UserCircle className="size-4" aria-hidden="true" />Profile</Link>}
            {role === "admin" && <Link href="/dashboard/admin/products" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname === "/dashboard/admin/products" ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Package className="size-4" aria-hidden="true" />Products</Link>}
            {role === "admin" && <Link href="/dashboard/admin/reviews" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith("/dashboard/admin/reviews") ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><MessageSquare className="size-4" aria-hidden="true" />Reviews</Link>}
            {role === "admin" && <Link href="/dashboard/admin/users" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith("/dashboard/admin/users") ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Users className="size-4" aria-hidden="true" />Users</Link>}
            {role === "admin" && <Link href="/dashboard/admin/orders" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith("/dashboard/admin/orders") ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Package className="size-4" aria-hidden="true" />Orders</Link>}
            {role === "admin" && <Link href="/dashboard/admin/payments" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith("/dashboard/admin/payments") ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Package className="size-4" aria-hidden="true" />Payments</Link>}
            {role === "buyer" && <Link href="/dashboard/buyer/reviews" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith("/dashboard/buyer/reviews") ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><MessageSquare className="size-4" aria-hidden="true" />My reviews</Link>}
            {role === "buyer" && <Link href="/dashboard/buyer/purchases" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith("/dashboard/buyer/purchases") ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Package className="size-4" aria-hidden="true" />Purchases</Link>}
            {role === "buyer" && <Link href="/dashboard/buyer/profile" onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith("/dashboard/buyer/profile") ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><UserCircle className="size-4" aria-hidden="true" />Profile</Link>}
            <Link href="/" onClick={() => setIsMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">Back to marketplace</Link>
          </nav>
        </aside>
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

function DashboardLoading() {
  return <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">Loading dashboard...</div>;
}

function DashboardUnauthorized({ title = "Session required", message = "Please sign in to access this dashboard.", redirectPath }: { title?: string; message?: string; redirectPath?: string }) {
  const loginHref = redirectPath ? `/login?redirect=${encodeURIComponent(redirectPath)}` : "/login";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="mt-2 text-muted-foreground">{message}</p>
        <Link href={loginHref} className="mt-6 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/80">Go to Login</Link>
      </div>
    </div>
  );
}

