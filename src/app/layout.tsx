import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { getLocale } from "@/lib/locale";
import LocaleScript from "@/components/LocaleScript";
import { SkipLink } from "@/components/SkipLink";
import { JsonLd } from "@/components/JsonLd";
import { AttributionCapture } from "@/components/AttributionCapture";
import { ConsentBanner } from "@/components/ConsentBanner";
import { CONSENT_STORAGE_KEY, googleTagIds } from "@/lib/consent";
import { organizationJsonLd } from "@/lib/json-ld";
import { ogImage, SITE_ORIGIN } from "@/lib/site";
import {
  CloudflareEmailOffEnd,
  CloudflareEmailOffStart,
} from "@/components/CloudflareEmailOff";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});


export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const isSk = locale === "sk";
  const title = isSk
    ? "Jeden agent na jeden proces | Stredan"
    : "One agent for one process | Stredan";
  const description = isSk
    ? "Jednorazovo nasadíme jedného AI agenta na jeden konkrétny proces vo firme. Konzultácia patrí k implementácii."
    : "A one-off implementation of one AI agent for one concrete company process, plus consultation.";
  return {
    metadataBase: new URL(SITE_ORIGIN),
    title,
    description,
    icons: {
      icon: [
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      ],
      apple: "/apple-touch-icon.png",
    },
    manifest: "/site.webmanifest",
    formatDetection: {
      telephone: false,
      date: false,
      email: false,
      address: false,
    },
    openGraph: {
      title,
      description,
      siteName: "Stredan",
      locale: isSk ? "sk_SK" : "en_US",
      type: "website",
      images: [ogImage(locale)],
    },
    twitter: {
      card: "summary_large_image",
      images: [ogImage(locale)],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const { ga4Id, adsId, loaderId } = googleTagIds({
    ga4Id: process.env.NEXT_PUBLIC_GA4_ID,
    adsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID,
  });
  const gtagConfig = [
    ga4Id ? `gtag('config', ${JSON.stringify(ga4Id)});` : "",
    adsId ? `gtag('config', ${JSON.stringify(adsId)});` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <html lang={locale} suppressHydrationWarning>
      <body
        className={`${dmSans.variable} antialiased`}
        suppressHydrationWarning
      >
        <CloudflareEmailOffStart />
        {loaderId ? (
          <>
            <Script id="google-consent-default" strategy="beforeInteractive">
              {`
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  wait_for_update: 500
});
try {
  var stored = window.localStorage.getItem(${JSON.stringify(CONSENT_STORAGE_KEY)});
  if (stored === 'granted' || stored === 'denied') {
    gtag('consent', 'update', {
      analytics_storage: stored,
      ad_storage: stored,
      ad_user_data: stored,
      ad_personalization: stored
    });
  }
} catch (e) {}
              `}
            </Script>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(loaderId)}`}
              strategy="afterInteractive"
            />
            <Script id="google-gtag-config" strategy="afterInteractive">
              {`
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = window.gtag || gtag;
gtag('js', new Date());
${gtagConfig}
              `}
            </Script>
          </>
        ) : null}
        <JsonLd data={organizationJsonLd()} />
        <LocaleScript locale={locale} />
        <SkipLink locale={locale} />
        <AttributionCapture />
        {children}
        <ConsentBanner locale={locale} />
        <CloudflareEmailOffEnd />
      </body>
    </html>
  );
}
