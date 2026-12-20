import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { StatusPage } from "@/components/layout/status-page";

export default function NotFound() {
  return (
    <StatusPage
      code="404"
      icon="compass"
      title="Page not found"
      description="The page you requested was not found."
    >
      <Link href="/" className={buttonVariants({ size: "lg" })}>
        Return Home
      </Link>
      <Link href="/products" className={buttonVariants({ size: "lg", variant: "outline" })}>
        Explore products
      </Link>
    </StatusPage>
  );
}
