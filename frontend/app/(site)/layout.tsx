import { Fraunces } from "next/font/google"; // DESIGN
import { getSite, getItems, getPosts, safeUrl } from "../../lib/public";
import { getJobs } from "../../lib/careers";
import { NavLink } from "../../components/public/NavLink";
import { SiteFooter } from "../../components/public/SiteFooter";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display" }); // DESIGN

const FOOTER_ONLY = ["/blog", "/careers"]; // ADDED: hidden from the navbar, kept in the footer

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
    ["/", "Home"],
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

  const nav = LINKS.filter(([href]) => !FOOTER_ONLY.includes(href)).map(
    // CHANGED
    ([href, label]) =>
      href === "/onboarding" ? (
        <a
          key={href}
          href={href}
          className="rounded-[10px] bg-coral px-4 py-2 text-center font-bold text-ink hover:brightness-95" // DESIGN
        >
          {label}
        </a>
      ) : (
        <NavLink key={href} href={href} label={label} />
      ),
  );

  return (
    <div className={`${display.variable} flex min-h-screen flex-col bg-cream`}>
      {" "}
      {/* DESIGN */}
      <header className="border-b border-forest/15">
        {" "}
        {/* DESIGN */}
        <div className="relative mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <a
            href="/"
            className="flex items-center gap-2 font-display text-xl font-semibold text-forest" // DESIGN
          >
            <img
              src={safeUrl(site.logoUrl) || "/images/logo.svg"}
              alt=""
              className="h-10 w-10 object-contain"
            />
            {site.siteName}
          </a>
          <nav className="hidden items-center gap-6 lg:flex">{nav}</nav>
          <details className="lg:hidden">
            <summary className="cursor-pointer list-none rounded-md border border-forest px-3 py-1.5 text-forest">
              {" "}
              {/* DESIGN */}
              Menu
            </summary>
            <nav className="absolute inset-x-0 top-full z-20 flex flex-col border-b bg-cream px-5 py-3">
              {" "}
              {/* DESIGN */}
              {nav}
            </nav>
          </details>
        </div>
      </header>
      <div className="flex-1">{children}</div>
      <SiteFooter
        site={site}
        pages={LINKS.filter(([href]) => href !== "/")}
        legal={FOOTER_LINKS}
      />{" "}
      {/* CHANGED */}
    </div>
  );
}
