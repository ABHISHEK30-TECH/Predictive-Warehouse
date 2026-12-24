import type { Metadata } from "next";
import { getPage, getSite } from "./public";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/$/, "");

export async function pageMeta(
  title: string,
  path: string,
  description = "",
  image = "",
): Promise<Metadata> {
  const site = await getSite();
  const full = path === "/" ? title : `${title} | ${site.siteName}`;
  const text = (description || site.tagline)
    .replace(/[#*_>`\[\]]/g, "")
    .slice(0, 160);
  return {
    title: full,
    description: text,
    alternates: { canonical: path },
    openGraph: {
      title: full,
      description: text,
      url: path,
      siteName: site.siteName,
      type: "website",
      images: image ? [image] : undefined,
    },
  };
}

// Uses the meta title and description you saved in the CMS
export async function cmsMeta(
  key: "home" | "about" | "privacy" | "terms",
  path: string,
): Promise<Metadata> {
  const page = await getPage(key);
  return pageMeta(
    page.seo?.metaTitle || page.title,
    path,
    page.seo?.metaDescription || page.subtitle,
    page.heroImageUrl,
  );
}
