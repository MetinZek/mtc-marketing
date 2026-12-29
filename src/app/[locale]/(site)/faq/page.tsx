import type { Metadata } from "next";
import { Reveal } from "@/components/motion/Reveal";
import { SplitWords } from "@/components/motion/SplitWords";
import { Button } from "@/components/ui/Button";
import { getDictionary } from "@/i18n/get-dictionary";
import { getLocale } from "@/i18n/get-locale";
import { withLocale } from "@/i18n/paths";
import { buildMetadata, jsonLdScript } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    path: "/faq",
    title: dict.faqPage.metaTitle,
    description: dict.faqPage.metaDescription,
    locale,
  });
}

/**
 * /faq: what clients ask before a project, answered from what the site
 * already says (the services, how we work, and the refund policy and terms
 * for prices, payment and cancelling). Every answer is shown open, in the
 * same words as the FAQPage schema beside it, and the page ends with the
 * way to ask anything else.
 */
export default async function FaqPage() {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  const faq = dict.faqPage;
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <section aria-labelledby="faq-title" className="pb-24 pt-6 sm:pb-32 sm:pt-10">
      <div className="container-mtc">
        <Reveal as="p" variant="fade" className="text-eyebrow text-ink-muted">
          {faq.eyebrow}
        </Reveal>
        <SplitWords as="h1" id="faq-title" text={faq.title} className="text-display-hero mt-3 text-ink" />
        <Reveal as="p" delay={0.12} className="mt-6 max-w-xl text-lead text-ink-muted sm:mt-8">
          {faq.supporting}
        </Reveal>

        <dl className="mt-12 border-t border-line lg:mt-16">
          {faq.items.map((item) => (
            <Reveal key={item.question} className="grid gap-3 border-b border-line py-8 sm:py-10 lg:grid-cols-12 lg:gap-8">
              <dt className="text-title text-ink lg:col-span-5">{item.question}</dt>
              <dd className="max-w-2xl text-body text-ink-muted lg:col-span-7">{item.answer}</dd>
            </Reveal>
          ))}
        </dl>

        <Reveal className="mt-12 rounded-[28px] bg-mist p-6 sm:mt-16 sm:rounded-[36px] sm:p-10 lg:p-12">
          <h2 className="text-title text-ink">{faq.moreTitle}</h2>
          <p className="mt-3 max-w-xl text-body text-ink-muted">{faq.moreBody}</p>
          <Button href={withLocale("/contact", locale)} size="lg" className="mt-6">
            {faq.moreCta}
          </Button>
        </Reveal>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(schema) }} />
    </section>
  );
}
