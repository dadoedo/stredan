import type { Metadata } from "next";
import { localePath } from "@/lib/i18n-path";
import type { Locale } from "@/lib/translations";

export const SITE_ORIGIN = "https://stredan.sk";

export function ogImage(locale: Locale = "sk") {
  return {
    url: "/og.jpg",
    width: 1200,
    height: 630,
    alt:
      locale === "en"
        ? "One AI agent. One process."
        : "Jeden AI agent. Jeden proces.",
  };
}

export function absoluteUrl(path: string): string {
  if (path === "/" || path === "") return `${SITE_ORIGIN}/`;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_ORIGIN}${normalized}`;
}

export function languageAlternates(path: string) {
  const sk = absoluteUrl(localePath("sk", path));
  const en = absoluteUrl(localePath("en", path));
  return {
    sk,
    en,
    "x-default": sk,
  };
}

export function routeMetadata(input: {
  path: string;
  title: string;
  description: string;
  locale?: Locale;
}): Metadata {
  const locale = input.locale ?? "sk";
  const url = absoluteUrl(localePath(locale, input.path));
  return {
    title: input.title,
    description: input.description,
    alternates: {
      canonical: url,
      languages: languageAlternates(input.path),
    },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: "Stredan",
      locale: locale === "en" ? "en_US" : "sk_SK",
      type: "website",
      images: [ogImage(locale)],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [ogImage(locale)],
    },
  };
}
