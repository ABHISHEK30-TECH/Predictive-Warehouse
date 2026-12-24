import { getSite, getItems, getPosts, safeUrl } from "../../lib/public"; // CHANGED 
// (blog)
import { getJobs } from "../../lib/careers"; // NEW


const LEGAL = [
  ["/privacy", "Privacy Policy"],
  ["/terms", "Terms of Service"],
];

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [site, services, clients, testimonials, faqs, blog, jobs] = await Promise.all(
    [
      getSite(),
      getItems("services"),
      getItems("clients"),
      getItems("testimonials"),
      getItems("faqs"),
      getPosts(1, 1), // NEW (blog): is there at least one post?
      getJobs(), // NEW (careers)
    ],
  );

  // A link appears only when its list has content
  const LINKS: string[][] = [
    ["/", "Home"],
    ["/about", "About us"],
    ...(services.length ? [["/services", "Services"]] : []),
    ...(clients.length ? [["/clients", "Clients"]] : []),
    ...(testimonials.length ? [["/testimonials", "Testimonials"]] : []),
    ...(blog.posts.length ? [["/blog", "Blog"]] : []), // NEW (blog)
    ...(faqs.length ? [["/faq", "FAQs"]] : []),
    ...(jobs.length ? [["/careers", "Careers"]] : []), // NEW (careers)
    ["/contact", "Contact"],
    ["/onboarding", "Get started"],
    ["/login", "Sign in"],
  ];

  const nav = LINKS.map(([href, label]) => (
    <a
      key={href}
      href={href}
      className="py-2 font-medium text-slate-700 hover:text-brand-600"
    >
      {label}
    </a>
  ));

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="border-b border-slate-200">
        <div className="relative mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <a href="/" className="flex items-center gap-2 text-lg font-bold">
            {safeUrl(site.logoUrl) && (
              <img
                src={site.logoUrl}
                alt=""
                className="h-8 w-8 object-contain"
              />
            )}
            {site.siteName}
          </a>
          <nav className="hidden gap-6 md:flex">{nav}</nav>
          <details className="md:hidden">
            <summary className="cursor-pointer list-none rounded-md border px-3 py-1.5">
              Menu
            </summary>
            <nav className="absolute inset-x-0 top-full z-20 flex flex-col border-b bg-white px-5 py-3">
              {nav}
            </nav>
          </details>
        </div>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="bg-slate-900 text-slate-300">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-3">
          <div>
            <p className="font-bold text-white">{site.siteName}</p>
            <p className="mt-2">{site.tagline}</p>
          </div>
          <div className="space-y-1">
            {site.contactEmail && (
              <p>
                <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
              </p>
            )}
            {site.contactPhone && <p>{site.contactPhone}</p>}
            {site.address && <p>{site.address}</p>}
          </div>
          <div className="flex flex-col gap-1">
            {LEGAL.map(([href, label]) => (
              <a key={href} href={href} className="hover:text-white">
                {label}
              </a>
            ))}
            {Object.entries(site.social)
              .filter(([, url]) => safeUrl(url))
              .map(([name, url]) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="capitalize hover:text-white"
                >
                  {name}
                </a>
              ))}
          </div>
        </div>
        {site.footerText && (
          <p className="border-t border-slate-800 px-5 py-4 text-center text-sm">
            {site.footerText}
          </p>
        )}
      </footer>
    </div>
  );
}
