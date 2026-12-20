import { LegalPage, type LegalSection } from "@/components/layout/legal-page";

const sections: LegalSection[] = [
  { id: "information", title: "Information we collect", body: "We collect account details such as your name, email address, role, profile image, phone number, and bio. We also store product, order, review, download-access, and support information needed to operate the marketplace." },
  { id: "use", title: "How we use information", body: "We use information to provide accounts and dashboards, process purchases, deliver downloads, prevent abuse, support sellers and buyers, maintain records, and improve PixelMart. We do not use your payment card number as marketplace profile data." },
  { id: "payments", title: "Payments and third parties", body: "Payments are processed through Stripe. Stripe and other service providers may process information according to their own terms and privacy policies. PixelMart does not expose Stripe secrets or raw card data through its API." },
  { id: "accounts", title: "Accounts and roles", body: "PixelMart accounts may have buyer, seller, or administrator roles. Access is limited by role. Accounts may be blocked for abuse, fraud, policy violations, or security concerns, and blocked accounts lose access to authenticated actions." },
  { id: "choices", title: "Your choices and security", body: "You may update permitted profile information from your profile page. We use session-based authentication and access controls, but no online service can promise absolute security. Contact PixelMart if you believe your account has been compromised." },
  { id: "contact", title: "Contact", body: "For privacy questions, contact PixelMart through the details on the Contact page." },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      eyebrow="PixelMart policy"
      title="Privacy Policy"
      intro="This policy explains the information PixelMart collects and how it is used to operate a digital marketplace."
      sections={sections}
    />
  );
}
