import { LegalPage, type LegalSection } from "@/components/layout/legal-page";

const sections: LegalSection[] = [
  { id: "using", title: "Using PixelMart", body: "You must provide accurate account information, protect your credentials, and use PixelMart lawfully. You may not impersonate another person, abuse downloads, bypass access controls, or upload material you do not have the right to sell." },
  { id: "products", title: "Products and sellers", body: "Sellers are responsible for the accuracy, legality, quality, support, and delivery expectations of their products. Products may be reviewed before approval and may be rejected, archived, or removed when they violate marketplace rules." },
  { id: "payments", title: "Payments, commission, and downloads", body: "Payments are processed through Stripe. PixelMart records paid orders and provides access to eligible digital downloads. PixelMart retains a 10% platform commission from seller sales, with the remaining 90% recorded as seller earnings." },
  { id: "refunds", title: "Refunds", body: "Refund requests are reviewed according to the product, purchase, payment, and applicable consumer-protection circumstances. A refund may revoke download access where appropriate. Contact PixelMart with the order details; never send full card information." },
  { id: "reviews", title: "Reviews and moderation", body: "Reviews must reflect a genuine purchase experience and must not contain unlawful, abusive, deceptive, or private information. Administrators may remove reviews with a moderation reason." },
  { id: "blocked", title: "Blocked accounts and changes", body: "PixelMart may block accounts involved in fraud, abuse, policy violations, or security risks. A blocked account cannot use authenticated marketplace actions. We may update these terms as the marketplace evolves and will publish the current version here." },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="PixelMart agreement"
      title="Terms and Conditions"
      intro="These terms describe the basic rules for using PixelMart as a buyer, seller, or administrator."
      sections={sections}
    />
  );
}
