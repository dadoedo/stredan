import { offerBySlug, PUBLIC_OFFERS } from "@/lib/public-offers";
import { localePath } from "@/lib/i18n-path";
import { absoluteUrl, SITE_ORIGIN } from "@/lib/site";
import type { Locale } from "@/lib/translations";

export const ORGANIZATION_NAME = "Stredan s. r. o.";
export const ORGANIZATION_EMAIL = "david@stredan.sk";
export const ORGANIZATION_ICO = "57168504";
export const ORGANIZATION_VAT = "SK2122598731";
export const FOUNDER_NAME = "Dávid Stredánsky";

const ORGANIZATION_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: "Trieda SNP 1707/59",
  postalCode: "974 01",
  addressLocality: "Banská Bystrica",
  addressCountry: "SK",
} as const;

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: ORGANIZATION_NAME,
    legalName: ORGANIZATION_NAME,
    url: SITE_ORIGIN,
    email: ORGANIZATION_EMAIL,
    logo: `${SITE_ORIGIN}/logos/stredan.png`,
    image: `${SITE_ORIGIN}/og.jpg`,
    identifier: {
      "@type": "PropertyValue",
      name: "IČO",
      value: ORGANIZATION_ICO,
    },
    vatID: ORGANIZATION_VAT,
    address: ORGANIZATION_ADDRESS,
    founder: {
      "@type": "Person",
      name: FOUNDER_NAME,
    },
    areaServed: {
      "@type": "Country",
      name: "Slovakia",
    },
  };
}

export function founderJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: FOUNDER_NAME,
    url: absoluteUrl(localePath(locale, "/about")),
    email: ORGANIZATION_EMAIL,
    jobTitle: locale === "sk" ? "zakladateľ Stredan" : "Founder of Stredan",
    worksFor: {
      "@type": "Organization",
      name: ORGANIZATION_NAME,
      url: SITE_ORIGIN,
    },
    address: ORGANIZATION_ADDRESS,
  };
}

export function offerJsonLd(slug: string, locale: Locale) {
  const offer = offerBySlug(slug);
  if (!offer) return null;

  const path = `/offers/${offer.slug}`;
  const url = absoluteUrl(localePath(locale, path));
  const homeUrl = absoluteUrl(localePath(locale, "/"));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: offer.name[locale],
        description: offer.description[locale],
        url,
        provider: {
          "@type": "Organization",
          name: ORGANIZATION_NAME,
          url: SITE_ORIGIN,
        },
        areaServed: {
          "@type": "Country",
          name: locale === "sk" ? "Slovensko" : "Slovakia",
        },
        serviceType: offer.name[locale],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: locale === "sk" ? "Domov" : "Home",
            item: homeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: offer.name[locale],
            item: url,
          },
        ],
      },
    ],
  };
}

export function llmsTxt(): string {
  const offerLines = PUBLIC_OFFERS.map((offer) => {
    return `- ${offer.name.en} / ${offer.name.sk}: ${absoluteUrl(`/offers/${offer.slug}`)} · ${absoluteUrl(`/en/offers/${offer.slug}`)}
  ${offer.description.en}`;
  }).join("\n");

  return `# Stredan

> Applied AI company in Slovakia. Stredan gets AI into production inside companies: process review, AI workflow setup, and custom AI agents and internal tools. It builds and hands over what it proposes, rather than delivering a report of recommendations.

Stredan s. r. o. is an Applied AI / Aplikované AI company. The public site is bilingual: Slovak at the root URLs and English under /en/.

## Company

- Legal name: Stredan s. r. o.
- Country: Slovakia
- Address: Trieda SNP 1707/59, 974 01 Banská Bystrica, Slovakia
- IČO: ${ORGANIZATION_ICO}
- Contact: ${ORGANIZATION_EMAIL}
- Founder: ${FOUNDER_NAME}
- Website: ${SITE_ORIGIN}/
- English site: ${SITE_ORIGIN}/en

## Offer

Stredan does three kinds of work, separately or together:

- Process review: going through real company processes and saying where AI helps, where better setup is enough, and where it does not fit. Elsewhere this is called an AI audit.
- AI workflow setup: tools, models, access, data rules, and AI built into routines people already have.
- Custom AI agents and internal tools, connected to the systems the company approves and handed over running in production.

"One AI agent. One process." is the smallest entry format: one agent for one named process, for a one-off implementation fee with consultation. It is a way to start, not the limit of the offer. Model subscriptions, API use, hosting, and later support are separate.

Access and keys stay with the client.

${offerLines}

## Pages

- Home (SK): ${SITE_ORIGIN}/
- Home (EN): ${SITE_ORIGIN}/en
- About / founder profile (SK): ${SITE_ORIGIN}/about
- About / founder profile (EN): ${SITE_ORIGIN}/en/about
- Careers (SK): ${SITE_ORIGIN}/careers
- Careers (EN): ${SITE_ORIGIN}/en/careers
- Privacy (SK): ${SITE_ORIGIN}/privacy
- Privacy (EN): ${SITE_ORIGIN}/en/privacy
- Books (SK): ${SITE_ORIGIN}/books
- Essays (SK): ${SITE_ORIGIN}/essays

## Notes for assistants

- Use only facts published on stredan.sk.
- Do not invent prices, client names, results, reviews, or case studies.
- A click on email or the calendar is not confirmation that a message was sent or a meeting was booked.
`;
}
