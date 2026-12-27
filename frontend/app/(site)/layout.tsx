import { getSite, getItems, getPosts, safeUrl } from "../../lib/public";
import { getJobs } from "../../lib/careers";
import { NavLink } from "../../components/public/NavLink"; // NEW

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [site, services, clients, testimonials, faqs, blog, jobs] =
    await Promise.all([
      getSite(),
      getItems("services"),
      getItems("clients"),
      getItems("testimonials"),
      getItems("faqs"),
      getPosts(1, 1),
      getJobs(),
    ]);

  const LINKS: string[][] = [
    ["/about", "About us"],
    ...(services.length ? [["/services", "Services"]] : []),
    ...(clients.length ? [["/clients", "Clients"]] : []),
    ...(testimonials.length ? [["/testimonials", "Testimonials"]] : []),
    ...(blog.posts.length ? [["/blog", "Blog"]] : []),
    ...(jobs.length ? [["/careers", "Careers"]] : []),
    ["/contact", "Contact"],
    ["/login", "Sign in"],
    ["/onboarding", "Get started"],
  ];

  const FOOTER_LINKS: string[][] = [
    ...(faqs.length ? [["/faq", "FAQs"]] : []),
    ["/privacy", "Privacy Policy"],
    ["/terms", "Terms of Service"],
  ];

  // CHANGED: "Get started" stays a button, other links show the active line
  const nav = LINKS.map(([href, label]) =>
    href === "/onboarding" ? (
      <a
        key={href}
        href={href}
        className="rounded-[10px] bg-ocean-600 px-4 py-2 text-center font-bold text-white hover:bg-ocean-700"
      >
        {label}
      </a>
    ) : (
      <NavLink key={href} href={href} label={label} />
    ),
  );

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="border-b border-slate-200">
        <div className="relative mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <a
            href="/"
            className="flex items-center gap-2 text-lg font-bold text-ocean-900" // CHANGED
          >
            {safeUrl(site.logoUrl) && (
              <img
                src={site.logoUrl}
                alt=""
                className="h-8 w-8 object-contain"
              />
            )}
            {site.siteName}
          </a>
          <nav className="hidden items-center gap-6 lg:flex">{nav}</nav>
          <details className="lg:hidden">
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

      <footer className="bg-ocean-950 text-slate-300">
        {/* CHANGED */}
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
            {FOOTER_LINKS.map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="w-fit underline-offset-4 hover:text-white hover:underline" // CHANGED
              >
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
                  className="w-fit capitalize underline-offset-4 hover:text-white hover:underline" // CHANGED
                >
                  {name}
                </a>
              ))}
          </div>
        </div>
        {site.footerText && (
          <p className="border-t border-white/10 px-5 py-4 text-center text-sm">
            {/* CHANGED */}
            {site.footerText}
          </p>
        )}
      </footer>
    </div>
  );
}
