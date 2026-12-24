const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export type Section = {
  type: "text" | "imageText" | "features" | "cta";
  heading: string;
  body: string;
  imageUrl: string;
  imagePosition: "left" | "right";
  items: { title: string; text: string }[];
  buttonLabel: string;
  buttonUrl: string;
};
export type Page = {
  title: string;
  subtitle: string;
  heroImageUrl: string;
  sections: Section[];
  seo?: { metaTitle: string; metaDescription: string }; // NEW
};
export type Site = {
  siteName: string;
  tagline: string;
  logoUrl: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  supportHours: string;
  footerText: string;
  social: Record<string, string>;
};

async function read<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    return res.ok ? ((await res.json()).data as T) : null;
  } catch {
    return null;
  }
}

export async function getSite(): Promise<Site> {
  const s = await read<Site>("/public/site");
  return {
    siteName: s?.siteName || "Warehouse Intel Agent",
    tagline:
      s?.tagline ||
      "Predictive stockout alerts and automated reordering for warehouses.",
    logoUrl: s?.logoUrl || "",
    contactEmail: s?.contactEmail || "",
    contactPhone: s?.contactPhone || "",
    address: s?.address || "",
    supportHours: s?.supportHours || "",
    footerText: s?.footerText || "",
    social: s?.social || {},
  };
}

const page = (title: string, subtitle: string): Page => ({
  title,
  subtitle,
  heroImageUrl: "",
  sections: [],
});
const FALLBACK = {
  home: page(
    "See what will run out before it does",
    "Forecast demand, spot stockout risk and reorder in time.",
  ),
  about: page("About us", "This page is being prepared."),
  privacy: page("Privacy Policy", "This page is being prepared."),
  terms: page("Terms of Service", "This page is being prepared."),
};

export async function getPage(key: keyof typeof FALLBACK): Promise<Page> {
  return (await read<Page>(`/public/pages/${key}`)) ?? FALLBACK[key];
}

// Only web links and links inside this site
export const safeUrl = (url: string) =>
  /^(https?:\/\/|\/(?!\/))/i.test(url) ? url : "";

// Services, clients, testimonials and FAQs
export type PublicItem = {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  imageUrl: string;
  linkUrl: string;
};
export type ItemKind = "services" | "clients" | "testimonials" | "faqs";

export async function getItems(kind: ItemKind): Promise<PublicItem[]> {
  return (await read<PublicItem[]>(`/public/items/${kind}`)) ?? [];
}

// NEW (blog): everything below
export type PostSummary = {
  id: string;
  title: string;
  slug: string;
  coverUrl: string;
  excerpt: string;
  category: string;
  authorName: string;
  publishedAt: string;
};
export type Post = PostSummary & { body: string };

export async function getPosts(
  pageNumber = 1,
  limit = 9,
): Promise<{ posts: PostSummary[]; pages: number }> {
  try {
    const res = await fetch(
      `${API}/public/blog?page=${pageNumber}&limit=${limit}`,
      { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) },
    );
    if (!res.ok) return { posts: [], pages: 0 };
    const json = await res.json();
    return { posts: json.data, pages: json.pages };
  } catch {
    return { posts: [], pages: 0 };
  }
}

export async function getPost(slug: string): Promise<Post | null> {
  return read<Post>(`/public/blog/${encodeURIComponent(slug)}`);
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
