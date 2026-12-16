import type { ReactNode } from "react";
import DashboardShell from "@/components/dashboard/dashboard-shell";

export default function BuyerDashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell requiredRole="buyer">{children}</DashboardShell>;
}

