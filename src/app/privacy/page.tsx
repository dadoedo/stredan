import type { Metadata } from "next";
import Link from "next/link";
import { AnalyticsOptOut } from "@/components/AnalyticsOptOut";
import { ConsentSettingsButton } from "@/components/ConsentSettingsButton";
import { SiteShell } from "@/components/SiteShell";
import { getLocale } from "@/lib/locale";
import { routeMetadata } from "@/lib/site";
import { localizedHref } from "@/lib/i18n-path";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return routeMetadata({
    path: "/privacy",
    locale,
    title: locale === "sk" ? "Ochrana súkromia | Stredan" : "Privacy | Stredan",
    description:
      locale === "sk"
        ? "Čo stredan.sk ukladá a čo meria. Klik na e-mail ani na kalendár nie je potvrdenie, že správa odišla alebo že termín vznikol."
        : "What stredan.sk stores and measures. A click on email or the calendar is not confirmation that a message was sent or a time was booked.",
  });
}

export default async function PrivacyPage() {
  const locale = await getLocale();
  const sk = locale === "sk";

  return (
    <SiteShell locale={locale}>
      <div className="agency-shell py-24">
        <Link href={localizedHref(locale, "/")} className="agency-text-link">
          ← {sk ? "Domov" : "Home"}
        </Link>
        <h1 className="agency-h2 mt-8">
          {sk ? "Ochrana súkromia" : "Privacy"}
        </h1>
        <p className="agency-lede">
          {sk
            ? "Toto je opis toho, čo stránka robí. Nie je to právne stanovisko a nie je to sľub, že spĺňame konkrétny predpis."
            : "This describes what the site does. It is not a legal opinion, and it is not a promise that we meet a particular statute."}
        </p>

        <h2 className="agency-h2 mt-12">{sk ? "Jazyk" : "Language"}</h2>
        <p className="agency-body">
          {sk
            ? "Slovenčina je na adresách bez predpony, napríklad stredan.sk/about. Angličtina je na adresách s predponou /en/, napríklad stredan.sk/en/about. Prepínač jazyka otvorí rovnakú stránku v druhom jazyku. Cookie NEXT_LOCALE si voľbu zapamätá."
            : "Slovak is on the unprefixed addresses, for example stredan.sk/about. English is on the /en/ addresses, for example stredan.sk/en/about. The language switch opens the same page in the other language. The NEXT_LOCALE cookie remembers that choice."}
        </p>

        <h2 className="agency-h2 mt-12">{sk ? "Meranie" : "Measurement"}</h2>
        <p className="agency-body">
          {sk
            ? "Ak je nastavené NEXT_PUBLIC_GA4_ID, stránka načíta Google Analytics 4. Pred voľbou platí Google Consent Mode v2: analytics_storage, ad_storage, ad_user_data a ad_personalization sú denied. Súhlas alebo nesúhlas sa uloží v localStorage tohto prehliadača. Voľbu zmeníte cez Nastavenie cookies v pätičke alebo tlačidlom nižšie."
            : "When NEXT_PUBLIC_GA4_ID is set, the site loads Google Analytics 4. Until you choose, Google Consent Mode v2 keeps analytics_storage, ad_storage, ad_user_data, and ad_personalization denied. The choice is stored in this browser’s localStorage. You can change it with Cookie settings in the footer or the button below."}
        </p>
        <p className="agency-body">
          {sk
            ? "Ak je nastavené aj NEXT_PUBLIC_GOOGLE_ADS_ID, gtag nakonfiguruje aj Google Ads. Po úspešnom odoslaní formulára môže stránka poslať udalosť generate_lead do GA4. Ak sú nastavené NEXT_PUBLIC_GOOGLE_ADS_ID aj NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL, môže poslať aj konverziu Google Ads."
            : "When NEXT_PUBLIC_GOOGLE_ADS_ID is also set, gtag configures Google Ads as well. After a successful form submit, the site may send a generate_lead event to GA4. If both NEXT_PUBLIC_GOOGLE_ADS_ID and NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL are set, it may also send a Google Ads conversion."}
        </p>
        <p className="mt-4">
          <ConsentSettingsButton locale={locale} className="agency-btn-secondary" />
        </p>
        <p className="agency-body">
          {sk
            ? "Na ostrom webe stredan.sk a www.stredan.sk môže bežať PostHog so servermi v EÚ. Zaznamenáva zobrazenia stránok a kliknutia, ktoré sme pomenovali: otvorenie kalendára, klik na e-mail, klik na odkaz v texte a zobrazenie ponuky. Lokálny vývoj, náhľady a iné domény táto aplikácia do toho projektu neposiela."
            : "On the live site stredan.sk and www.stredan.sk, PostHog may run with servers in the EU. It records page views and the clicks we named: opening the calendar, clicking an email link, clicking an in-page link, and viewing an offer. Local development, previews, and other domains do not send from this app into that project."}
        </p>
        <p className="agency-body">
          {sk
            ? "Klik na e-mail znamená, že sa otvoril poštový program. Neznamená, že správa odišla. Klik na hovor znamená, že sa otvoril Google kalendár. Neznamená, že termín vznikol. Potvrdenie schôdzky táto stránka neposiela, lebo ho nevie."
            : "An email click means a mail program opened. It does not mean a message was sent. A call click means Google Calendar opened. It does not mean a time was booked. This site does not send a booking confirmation, because it cannot see one."}
        </p>
        <p className="agency-body">
          {sk
            ? "Do týchto udalostí nedávame vašu e-mailovú adresu, meno ani text správy. Nahrávanie obrazovky z tejto stránky nespúšťame."
            : "Those events do not include your email address, your name, or the text of a message. This site does not start session recording."}
        </p>
        <p className="agency-body">
          {sk
            ? "Po úspešnom odoslaní formulára môže stránka zaznamenať udalosť generate_lead v PostHogu. V nej je jazyk, téma, cesta stránky a zachytené UTM alebo click ID, ak prišli s návštevou. Meno, e-mail ani text správy v nej nie sú."
            : "After a successful form submit, the site may record a generate_lead event in PostHog. It carries the language, topic, page path, and any captured UTM or click IDs from the visit. It does not carry the name, email, or message text."}
        </p>
        <AnalyticsOptOut locale={locale} />

        <h2 className="agency-h2 mt-12">{sk ? "Formulár" : "Form"}</h2>
        <p className="agency-body">
          {sk
            ? "Kontaktný formulár ukladá meno, pracovný e-mail, voliteľnú firmu, správu, jazyk, cestu stránky a first-touch atribúciu z tejto návštevy: UTM parametre, gclid, fbclid, msclkid, vstupnú cestu a referrer, ak sú k dispozícii. Tieto hodnoty ostávajú v sessionStorage počas návštevy. Dávidovi príde interné upozornenie. Automatickú odpoveď odosielateľovi neposielame. Formulár chráni Cloudflare Turnstile. Skript Turnstile sa načíta, až keď je formulár na obrazovke alebo ho niekto použije."
            : "The contact form stores the name, work email, optional company, message, language, page path, and first-touch attribution from the visit: UTM parameters, gclid, fbclid, msclkid, landing path, and referrer when they are present. Those values stay in sessionStorage for the visit. David receives an internal notice. We do not send an automatic reply to the submitter. Cloudflare Turnstile protects the form. The Turnstile script loads only when the form is on screen or someone uses it."}
        </p>

        <h2 className="agency-h2 mt-12">{sk ? "Kontakt" : "Contact"}</h2>
        <p className="agency-body">
          Stredan s. r. o. · IČO 57168504 · Trieda SNP 1707/59, 974 01 Banská
          Bystrica · david@stredan.sk
        </p>
      </div>
    </SiteShell>
  );
}
