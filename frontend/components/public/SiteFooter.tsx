import { Mail, MapPin, Phone } from "lucide-react";
import { Site, safeUrl } from "../../lib/public";

const link =
  "list-item list-inside list-disc marker:text-teal-400 w-fit underline-offset-4 hover:text-white hover:underline";
const heading = "mb-2 text-sm font-bold uppercase tracking-wider text-white";
const icon = "mt-1 h-4 w-4 shrink-0 text-teal-400";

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
      {/* CHANGED: wider Contact column */}
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1.4fr_1fr]">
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

        <div className="flex min-w-0 flex-col gap-3">
          <p className={heading}>Contact</p>
          {site.contactEmail && (
            <a
              href={`mailto:${site.contactEmail}`}
              className="flex items-start gap-3 hover:text-white"
            >
              <Mail className={icon} />
              {/* CHANGED: email stays on one line */}
              <span className="whitespace-nowrap text-sm leading-6 underline-offset-4 hover:underline">
                {site.contactEmail}
              </span>
            </a>
          )}
          {site.contactPhone && (
            <a
              href={`tel:${site.contactPhone.replace(/[^\d+]/g, "")}`}
              className="flex items-start gap-3 hover:text-white"
            >
              <Phone className={icon} />
              <span className="underline-offset-4 hover:underline">
                {site.contactPhone}
              </span>
            </a>
          )}
          {site.address && (
            <p className="flex items-start gap-3">
              <MapPin className={icon} />
              <span className="whitespace-pre-line">{site.address}</span>
            </p>
          )}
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
