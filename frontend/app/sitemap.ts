import type { MetadataRoute } from "next";
import { getItems, getPosts } from "../lib/public";
import { getJobs } from "../lib/careers";
import { SITE_URL } from "../lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [blog, jobs, services, clients, testimonials, faqs] = await Promise.all(
    [
      getPosts(1, 50),
      getJobs(),
      getItems("services"),
      getItems("clients"),
      getItems("testimonials"),
      getItems("faqs"),
    ],
  );
  const paths = [
    "/",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    ...(services.length ? ["/services"] : []),
    ...(clients.length ? ["/clients"] : []),
    ...(testimonials.length ? ["/testimonials"] : []),
    ...(faqs.length ? ["/faq"] : []),
    ...(blog.posts.length ? ["/blog"] : []),
    ...blog.posts.map((p) => `/blog/${p.slug}`),
    ...(jobs.length ? ["/careers"] : []),
    ...jobs.map((j) => `/careers/${j.id}`),
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
