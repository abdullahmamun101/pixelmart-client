import Link from "next/link";

export default function UnauthorizedPage() {
  return <main className="flex min-h-screen items-center justify-center bg-background px-6 text-center text-foreground"><div><h1 className="text-4xl font-semibold">Unauthorized</h1><p className="mt-3 text-muted-foreground">You do not have permission to view this page.</p><Link href="/" className="mt-6 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/80">Return Home</Link></div></main>;
}

