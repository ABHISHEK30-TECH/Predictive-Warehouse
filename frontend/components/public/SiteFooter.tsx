import { Site, safeUrl } from "../../lib/public";

const link = "w-fit underline-offset-4 hover:text-white hover:underline";
const heading = "mb-2 text-sm font-bold uppercase tracking-wider text-white";

export function SiteFooter({
  site,
  pages,
  legal,
}: {
  site: Site;
  pages: string[][];
  legal: string[][];
}) {
  const quick = pages.filter(([h]) => h !== "/login" && h !== "/onboarding");
  const social = Object.entries(site.social).filter(([, url]) => safeUrl(url));

  return (
    <footer className="border-t-4 border-ocean-600 bg-ocean-950 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xl font-bold text-white">{site.siteName}</p>
          <p className="mt-3 leading-7">{site.tagline}</p>
        </div>
        <div className="flex flex-col gap-2">
          <p className={heading}>Explore</p>
          {quick.map(([href, label]) => (
            <a key={href} href={href} className={link}>
              {label}
            </a>
          ))}
        </div>
        <div className="flex flex-col gap-2 break-words">
          <p className={heading}>Contact</p>
          {site.contactEmail && (
            <a href={`mailto:${site.contactEmail}`} className={link}>
              {site.contactEmail}
            </a>
          )}
          {site.contactPhone && <p>{site.contactPhone}</p>}
          {site.address && <p>{site.address}</p>}
        </div>
        <div className="flex flex-col gap-2">
          <p className={heading}>Information</p>
          {legal.map(([href, label]) => (
            <a key={href} href={href} className={link}>
              {label}
            </a>
          ))}
          {social.map(([name, url]) => (
            <a
              key={name}
              href={url}
              target="_blank"
              rel="noreferrer"
              className={`${link} capitalize`}
            >
              {name}
            </a>
          ))}
        </div>
      </div>
      {site.footerText && (
        <p className="border-t border-white/10 px-5 py-4 text-center text-sm">
          {site.footerText}
        </p>
      )}
    </footer>
  );
}
