import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { StatusPage } from "@/components/layout/status-page";

export default function UnauthorizedPage() {
  return (
    <StatusPage
      icon="shield-alert"
      tone="accent"
      title="Unauthorized"
      description="You do not have permission to view this page."
    >
      <Link href="/" className={buttonVariants({ size: "lg" })}>
        Return Home
      </Link>
      <Link href="/login" className={buttonVariants({ size: "lg", variant: "outline" })}>
        Go to Login
      </Link>
    </StatusPage>
  );
}
