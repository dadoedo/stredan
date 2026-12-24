import type { Metadata } from "next";
import { AgencyHome } from "@/components/AgencyHome";
import { CareersTeaser } from "@/components/CareersTeaser";
import { SiteShell } from "@/components/SiteShell";
import { homeCopy } from "@/lib/home-copy";
import { getLocale } from "@/lib/locale";
import { routeMetadata } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return routeMetadata({
    path: "/",
    locale,
    title: homeCopy[locale].metaTitle,
    description: homeCopy[locale].metaDescription,
  });
}

export default async function AgencyHomePage() {
  const locale = await getLocale();
  return (
    <SiteShell locale={locale}>
      <AgencyHome locale={locale} />
      <CareersTeaser locale={locale} />
    </SiteShell>
  );
}
