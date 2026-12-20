import { headers } from "next/headers";
import {
  LOCALE_COOKIE,
  LOCALE_HEADER,
  localeFromPathname,
} from "@/lib/i18n-path";
import type { Locale } from "./translations";

export { LOCALE_COOKIE };

export async function getLocale(): Promise<Locale> {
  const headerStore = await headers();
  const fromHeader = headerStore.get(LOCALE_HEADER);
  if (fromHeader === "en" || fromHeader === "sk") return fromHeader;

  const pathname =
    headerStore.get("x-stredan-pathname") ??
    headerStore.get("next-url") ??
    "";
  if (pathname) return localeFromPathname(pathname);

  return "sk";
}
