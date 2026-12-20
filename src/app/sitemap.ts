import type { MetadataRoute } from "next";
import { careers } from "@/data/careers";
import { localePath } from "@/lib/i18n-path";
import { PUBLIC_OFFERS } from "@/lib/public-offers";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, languageAlternates } from "@/lib/site";

export const dynamic = "force-dynamic";

function sitemapEntry(
  path: string,
  options?: { changeFrequency?: "weekly" | "monthly"; priority?: number },
): MetadataRoute.Sitemap {
  const languages = languageAlternates(path);
  return (["sk", "en"] as const).map((locale) => ({
    url: absoluteUrl(localePath(locale, path)),
    changeFrequency: options?.changeFrequency ?? "monthly",
    priority: options?.priority ?? 0.6,
    alternates: { languages },
  }));
}

async function projectPaths(): Promise<string[]> {
  try {
    const projects = await prisma.project.findMany({
      where: { visible: true },
      select: { slug: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return projects.map((project) => `/projects/${project.slug}`);
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [
    "/",
    "/about",
    "/privacy",
    "/books",
    "/essays",
    "/careers",
    ...PUBLIC_OFFERS.map((offer) => `/offers/${offer.slug}`),
    ...careers.map((role) => `/careers/${role.slug}`),
    ...(await projectPaths()),
  ];

  return paths.flatMap((path) =>
    sitemapEntry(path, {
      changeFrequency: path === "/" ? "weekly" : "monthly",
      priority: path === "/" ? 1 : path.startsWith("/offers/") ? 0.8 : 0.6,
    }),
  );
}
