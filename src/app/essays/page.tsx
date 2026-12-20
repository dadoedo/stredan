import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { getLocale } from "@/lib/locale";
import { routeMetadata } from "@/lib/site";
import { localizedHref } from "@/lib/i18n-path";

const essaysContent = {
  en: {
    title: "Essays",
    intro: "Essays and longer-form writing. Coming soon.",
    backToHome: "Back to home",
  },
  sk: {
    title: "Eseje",
    intro: "Eseje a dlhšie texty. Už čoskoro.",
    backToHome: "Späť na domov",
  },
} as const;

export async function generateMetadata() {
  const locale = await getLocale();
  const c = essaysContent[locale];
  return routeMetadata({
    path: "/essays",
    locale,
    title: c.title,
    description: c.intro,
  });
}

export default async function EssaysPage() {
  const locale = await getLocale();
  const c = essaysContent[locale];

  return (
    <SiteShell locale={locale}>
      <div className="agency-shell py-24">
        <Link href={localizedHref(locale, "/")} className="agency-btn-ghost mb-8 inline-block text-sm">
          ← {c.backToHome}
        </Link>

        <h1 className="agency-h2 max-w-none text-4xl">{c.title}</h1>
        <p className="agency-lede">{c.intro}</p>
      </div>
    </SiteShell>
  );
}
