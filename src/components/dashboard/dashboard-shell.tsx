"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ChevronDown,
  CreditCard,
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldAlert,
  ShoppingBag,
  Tags,
  TrendingUp,
  UserCheck,
  UserRound,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath, getUserRole, type UserRole } from "@/lib/auth-navigation";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { LogoMark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";

type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

const roleLabels: Record<UserRole, string> = {
  admin: "Admin",
  seller: "Seller",
  buyer: "Buyer",
};

const navByRole: Record<UserRole, NavItem[]> = {
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Seller Applications", icon: UserCheck },
    { href: "/dashboard/admin/products", label: "Products", icon: Package },
    { href: "/dashboard/admin/categories", label: "Categories", icon: Tags },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: MessageSquare },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/seller/products", label: "Products", icon: Package },
    { href: "/dashboard/seller/sales", label: "Sales", icon: TrendingUp },
    { href: "/dashboard/seller/earnings", label: "Earnings", icon: Wallet },
    { href: "/dashboard/seller/reviews", label: "Reviews", icon: MessageSquare },
    { href: "/dashboard/seller/profile", label: "Profile", icon: UserRound },
  ],
  buyer: [
    { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/buyer/purchases", label: "Purchases", icon: ShoppingBag },
    { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: MessageSquare },
    { href: "/dashboard/buyer/profile", label: "Profile", icon: UserRound },
  ],
};

const profilePaths: Record<UserRole, string> = {
  admin: "/profile",
  seller: "/dashboard/seller/profile",
  buyer: "/dashboard/buyer/profile",
};

function isActive(item: NavItem, pathname: string) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

type UserInfo = { name: string; email: string; image?: string | null };

export default function DashboardShell({
  requiredRole,
  children,
}: {
  requiredRole: UserRole;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending, error } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    if (!isPending && (error || !session)) {
      toast.error("Your session has expired. Please sign in again.");
    }
  }, [error, isPending, session]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const role = getUserRole(session?.user);

  if (isPending) {
    return <DashboardLoading />;
  }

  if (!session?.user || !role) {
    return <DashboardUnauthorized actionHref={`/login?redirect=${encodeURIComponent(pathname)}`} actionLabel="Go to Login" />;
  }

  const dashboardPath = getDashboardPath(role);

  if (role !== requiredRole) {
    return (
      <DashboardUnauthorized
        title="Unauthorized dashboard"
        message="Your account cannot access this dashboard."
        actionHref={dashboardPath || "/"}
        actionLabel="Go to my dashboard"
      />
    );
  }

  const items = navByRole[role];
  const activeItem = items
    .filter((item) => isActive(item, pathname))
    .sort((a, b) => b.href.length - a.href.length)[0];
  const title = activeItem?.label ?? "Dashboard";
  const user: UserInfo = {
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
  };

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
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-background text-foreground lg:flex">
        <aside
          className={cn(
            "sticky top-0 hidden h-screen shrink-0 flex-col bg-sidebar text-sidebar-foreground transition-[width] duration-300 lg:flex",
            collapsed ? "w-[5rem]" : "w-64"
          )}
        >
          <SidebarBody
            items={items}
            pathname={pathname}
            collapsed={collapsed}
            idPrefix="desktop"
            user={user}
            roleLabel={roleLabels[role]}
            homeHref={dashboardPath || "/"}
            isSigningOut={isSigningOut}
            onSignOut={handleSignOut}
            onToggleCollapse={() => setCollapsed((value) => !value)}
          />
        </aside>

        <AnimatePresence>
          {menuOpen ? (
            <>
              <motion.div
                key="overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMenuOpen(false)}
                className="fixed inset-0 z-40 bg-foreground/40 backdrop-blur-sm lg:hidden"
                aria-hidden="true"
              />
              <motion.aside
                key="drawer"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 380, damping: 36 }}
                className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-sidebar text-sidebar-foreground shadow-2xl lg:hidden"
                aria-label="Dashboard navigation"
              >
                <SidebarBody
                  items={items}
                  pathname={pathname}
                  collapsed={false}
                  idPrefix="mobile"
                  user={user}
                  roleLabel={roleLabels[role]}
                  homeHref={dashboardPath || "/"}
                  isSigningOut={isSigningOut}
                  onSignOut={handleSignOut}
                  onNavigate={() => setMenuOpen(false)}
                  onClose={() => setMenuOpen(false)}
                />
              </motion.aside>
            </>
          ) : null}
        </AnimatePresence>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-xl">
            <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open dashboard navigation"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen(true)}
                >
                  <Menu aria-hidden="true" />
                </Button>
                <h1 className="font-display truncate text-xl font-bold sm:text-2xl">
                  {title}
                </h1>
                <span className="hidden rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground sm:inline-flex">
                  {roleLabels[role]}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <ThemeToggle />
                <UserMenu
                  user={user}
                  roleLabel={roleLabels[role]}
                  profileHref={profilePaths[role]}
                  isSigningOut={isSigningOut}
                  onSignOut={handleSignOut}
                />
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}

function Avatar({
  name,
  image,
  className,
}: {
  name: string;
  image?: string | null;
  className?: string;
}) {
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={image} alt="" className={cn("rounded-full object-cover", className)} />
    );
  }
  return (
    <span
      className={cn(
        "flex items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground",
        className
      )}
    >
      {name.trim().charAt(0).toUpperCase() || "U"}
    </span>
  );
}

function SidebarBody({
  items,
  pathname,
  collapsed,
  idPrefix,
  user,
  roleLabel,
  homeHref,
  isSigningOut,
  onSignOut,
  onNavigate,
  onToggleCollapse,
  onClose,
}: {
  items: NavItem[];
  pathname: string;
  collapsed: boolean;
  idPrefix: string;
  user: UserInfo;
  roleLabel: string;
  homeHref: string;
  isSigningOut: boolean;
  onSignOut: () => Promise<void>;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
  onClose?: () => void;
}) {
  const rowClass = (extra?: string) =>
    cn(
      "flex h-11 items-center gap-3 rounded-2xl px-3.5 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
      collapsed && "justify-center px-0",
      extra
    );

  return (
    <>
      <div
        className={cn(
          "flex h-16 shrink-0 items-center gap-2 px-4",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        <Link
          href="/"
          onClick={onNavigate}
          aria-label="PixelMart home"
          className="flex items-center gap-2"
        >
          <LogoMark className="size-9 shrink-0 text-sidebar" />
          {!collapsed ? (
            <span className="font-display text-lg font-bold tracking-tight text-sidebar-foreground">
              PixelMart
            </span>
          ) : null}
        </Link>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dashboard navigation"
            className="rounded-full p-2 text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        ) : null}
        {onToggleCollapse && !collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="rounded-full p-2 text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
          >
            <PanelLeftClose className="size-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {onToggleCollapse && collapsed ? (
        <div className="px-3 pb-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className={rowClass("w-full")}
          >
            <PanelLeftOpen className="size-5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <nav
        className="flex-1 space-y-1 overflow-y-auto px-3 py-2"
        aria-label="Dashboard navigation"
      >
        {items.map((item) => {
          const active = isActive(item, pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex h-11 items-center gap-3 rounded-2xl px-3.5 text-sm font-medium transition-colors",
                collapsed && "justify-center px-0",
                active
                  ? "text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              )}
            >
              {active ? (
                <motion.span
                  layoutId={`${idPrefix}-active-pill`}
                  className="absolute inset-0 rounded-2xl bg-sidebar-primary"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              ) : null}
              <Icon className="relative size-5 shrink-0" aria-hidden="true" />
              {!collapsed ? (
                <span className="relative truncate">{item.label}</span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-sidebar-border p-3">
        {!collapsed ? (
          <div className="mb-2 flex items-center gap-3 rounded-2xl bg-sidebar-accent/60 p-3">
            <Avatar name={user.name} image={user.image} className="size-10 shrink-0" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-sidebar-foreground">
                {user.name}
              </p>
              <p className="truncate text-xs text-sidebar-foreground/60">
                {roleLabel}
              </p>
            </div>
          </div>
        ) : null}
        <Link
          href="/"
          onClick={onNavigate}
          title={collapsed ? "Back to marketplace" : undefined}
          className={rowClass()}
        >
          <Home className="size-5 shrink-0" aria-hidden="true" />
          {!collapsed ? <span className="truncate">Back to marketplace</span> : null}
        </Link>
        <button
          type="button"
          disabled={isSigningOut}
          onClick={onSignOut}
          title={collapsed ? "Logout" : undefined}
          className={rowClass(
            "w-full text-destructive hover:bg-destructive/15 hover:text-destructive disabled:opacity-50"
          )}
        >
          <LogOut className="size-5 shrink-0" aria-hidden="true" />
          {!collapsed ? (
            <span className="truncate">{isSigningOut ? "Logging out..." : "Logout"}</span>
          ) : null}
        </button>
      </div>
      <span className="sr-only">{homeHref}</span>
    </>
  );
}

function UserMenu({
  user,
  roleLabel,
  profileHref,
  isSigningOut,
  onSignOut,
}: {
  user: UserInfo;
  roleLabel: string;
  profileHref: string;
  isSigningOut: boolean;
  onSignOut: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const itemClass =
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-2 transition-colors hover:bg-muted sm:pr-3"
      >
        <Avatar name={user.name} image={user.image} className="size-8" />
        <span className="hidden max-w-32 truncate text-sm font-medium sm:block">
          {user.name}
        </span>
        <ChevronDown
          className={cn(
            "size-4 text-muted-foreground transition-transform",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            role="menu"
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-3 w-64 origin-top-right rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl"
          >
            <div className="flex items-center gap-3 px-3 py-3">
              <Avatar name={user.name} image={user.image} className="size-10" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                <span className="mt-1 inline-flex rounded-full bg-accent px-2 py-0.5 text-[0.65rem] font-semibold text-accent-foreground">
                  {roleLabel}
                </span>
              </div>
            </div>
            <div className="my-1 h-px bg-border" />
            <Link
              href={profileHref}
              role="menuitem"
              onClick={() => setOpen(false)}
              className={itemClass}
            >
              <UserRound className="size-4" aria-hidden="true" />
              Profile
            </Link>
            <Link
              href="/"
              role="menuitem"
              onClick={() => setOpen(false)}
              className={itemClass}
            >
              <Home className="size-4" aria-hidden="true" />
              Back to marketplace
            </Link>
            <div className="my-1 h-px bg-border" />
            <button
              type="button"
              role="menuitem"
              disabled={isSigningOut}
              onClick={onSignOut}
              className={cn(
                itemClass,
                "text-destructive hover:bg-destructive/10 disabled:opacity-50"
              )}
            >
              <LogOut className="size-4" aria-hidden="true" />
              {isSigningOut ? "Logging out..." : "Logout"}
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function DashboardLoading() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-muted-foreground"
      role="status"
    >
      <LogoMark className="size-12 text-foreground" />
      <span className="inline-flex items-center gap-2 text-sm">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        Loading dashboard...
      </span>
    </div>
  );
}

function DashboardUnauthorized({
  title = "Session required",
  message = "Please sign in to access this dashboard.",
  actionHref,
  actionLabel,
}: {
  title?: string;
  message?: string;
  actionHref: string;
  actionLabel: string;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <div className="w-full max-w-md rounded-[2rem] border border-border bg-card p-8 text-center shadow-xl shadow-foreground/5">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </span>
        <h1 className="font-display mt-5 text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-muted-foreground">{message}</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href={actionHref} className={buttonVariants({ size: "lg" })}>
            {actionLabel}
          </Link>
          <Link href="/" className={buttonVariants({ size: "lg", variant: "outline" })}>
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
