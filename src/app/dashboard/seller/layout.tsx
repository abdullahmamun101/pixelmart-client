import type { ReactNode } from "react";
import DashboardShell from "@/components/dashboard/dashboard-shell";

export default function SellerDashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell requiredRole="seller">{children}</DashboardShell>;
}

