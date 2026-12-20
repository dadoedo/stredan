"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LOCALE_COOKIE, localizedHref, stripLocalePrefix } from "@/lib/i18n-path";
import type { Locale } from "@/lib/translations";

export async function setLocale(locale: Locale, pathname = "/") {
  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  redirect(localizedHref(locale, stripLocalePrefix(pathname)));
}
