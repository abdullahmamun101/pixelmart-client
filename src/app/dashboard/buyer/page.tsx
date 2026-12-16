export default function BuyerDashboardPage() {
  return <DashboardHeading title="Buyer Dashboard" description="Your PixelMart buyer workspace is ready." />;
}

function DashboardHeading({ title, description }: { title: string; description: string }) {
  return <section><h1 className="text-3xl font-semibold tracking-tight">{title}</h1><p className="mt-2 text-muted-foreground">{description}</p></section>;
}

