import { Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { Highlight, PageHero } from "@/components/layout/page-hero";
import { RevealGroup, RevealItem, Reveal } from "@/components/motion/reveal";

export default function ContactPage() {
  const cards = [
    {
      icon: Mail,
      title: "Email",
      value: siteConfig.contact.email,
      href: `mailto:${siteConfig.contact.email}`,
      tone: "bg-primary text-primary-foreground",
    },
    {
      icon: Phone,
      title: "Phone",
      value: siteConfig.contact.phone,
      href: `tel:${siteConfig.contact.phone}`,
      tone: "bg-accent text-accent-foreground",
    },
    {
      icon: MapPin,
      title: "Address",
      value: siteConfig.contact.address,
      href: undefined,
      tone: "bg-foreground text-background",
    },
  ];

  return (
    <article className="mx-auto max-w-5xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <PageHero
        eyebrow="Contact"
        title={
          <>
            We&apos;d love to <Highlight>hear from you.</Highlight>
          </>
        }
        description="For marketplace questions, account help, or seller support, use one of the details below."
      />

      <RevealGroup className="grid gap-4 sm:grid-cols-3">
        {cards.map(({ icon: Icon, title, value, href, tone }) => {
          const content = (
            <>
              <span className={`flex size-12 items-center justify-center rounded-2xl ${tone}`}>
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h2 className="font-display mt-5 font-bold">{title}</h2>
              <p className="mt-2 break-words text-sm text-muted-foreground">{value}</p>
            </>
          );
          return (
            <RevealItem key={title} className="h-full">
              {href ? (
                <a
                  href={href}
                  className="card-lift block h-full rounded-3xl border border-border bg-card p-6"
                >
                  {content}
                </a>
              ) : (
                <div className="card-lift h-full rounded-3xl border border-border bg-card p-6">
                  {content}
                </div>
              )}
            </RevealItem>
          );
        })}
      </RevealGroup>

      <Reveal>
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold">Find us online</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {siteConfig.socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className="inline-flex h-10 items-center justify-center rounded-full border border-border px-5 text-sm font-medium transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground"
              >
                {social.label === "X" ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
                    <path d="M18.244 2H21.5l-7.11 8.13L22.75 22h-6.57l-5.145-6.72L5.16 22H1.9l7.6-8.69L1.5 2h6.74l4.65 6.15L18.244 2Zm-1.15 17.84h1.82L7.23 4.05H5.28l11.814 15.79Z" />
                  </svg>
                ) : (
                  social.label
                )}
              </a>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            PixelMart does not store contact-form submissions. Please do not send payment card details or passwords by email.
          </p>
        </div>
      </Reveal>
    </article>
  );
}
