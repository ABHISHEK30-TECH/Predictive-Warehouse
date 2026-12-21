import { PublicItem, safeUrl } from "../../lib/public";
import { Prose } from "./Prose";
import { ChevronDown } from "lucide-react";

export function HeroBar({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <section className="bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
        <h1 className="text-4xl font-bold sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-prose text-lg text-slate-300">{subtitle}</p>
      </div>
    </section>
  );
}

export function Empty() {
  return <p className="text-slate-500">This content is coming soon.</p>;
}

const ext = (url: string) =>
  url.startsWith("http")
    ? { target: "_blank", rel: "noreferrer noopener" }
    : {};

export function ServicesGrid({ items }: { items: PublicItem[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it) => (
        <article
          key={it.id}
          className="overflow-hidden rounded-lg border border-slate-200 bg-white"
        >
          {safeUrl(it.imageUrl) && (
            <img
              src={it.imageUrl}
              alt=""
              className="h-44 w-full object-cover"
            />
          )}
          <div className="p-5">
            <h3 className="text-lg font-semibold">{it.title}</h3>
            {it.subtitle && (
              <p className="text-sm text-slate-500">{it.subtitle}</p>
            )}
            {it.body && (
              <div className="mt-3">
                <Prose text={it.body} />
              </div>
            )}
            {safeUrl(it.linkUrl) && (
              <a
                href={it.linkUrl}
                {...ext(it.linkUrl)}
                className="mt-2 inline-block font-medium text-brand-600 underline"
              >
                Learn more
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

export function ClientsGrid({ items }: { items: PublicItem[] }) {
  return (
    <ul className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((it) => {
        const inner = safeUrl(it.imageUrl) ? (
          <img
            src={it.imageUrl}
            alt={it.title}
            className="mx-auto h-16 object-contain"
          />
        ) : (
          <span className="font-semibold text-slate-700">{it.title}</span>
        );
        return (
          <li
            key={it.id}
            className="flex flex-col items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white p-5 text-center"
          >
            {safeUrl(it.linkUrl) ? (
              <a href={it.linkUrl} {...ext(it.linkUrl)}>
                {inner}
              </a>
            ) : (
              inner
            )}
            {it.subtitle && (
              <span className="text-xs text-slate-500">{it.subtitle}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function TestimonialsGrid({ items }: { items: PublicItem[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((it) => (
        <figure
          key={it.id}
          className="rounded-lg border border-slate-200 bg-white p-6"
        >
          <blockquote className="whitespace-pre-line text-slate-700">
            {it.body}
          </blockquote>
          <figcaption className="mt-4 flex items-center gap-3">
            {safeUrl(it.imageUrl) && (
              <img
                src={it.imageUrl}
                alt=""
                className="h-10 w-10 rounded-full object-cover"
              />
            )}
            <div>
              <div className="font-semibold">{it.title}</div>
              {it.subtitle && (
                <div className="text-xs text-slate-500">{it.subtitle}</div>
              )}
            </div>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export function FaqList({ items }: { items: PublicItem[] }) {
  return (
    <div className="mx-auto max-w-3xl divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
      {items.map((it) => (
        <details key={it.id} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
            {it.title}
            <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
          </summary>
          <div className="px-5 pb-5">
            <Prose text={it.body} />
          </div>
        </details>
      ))}
    </div>
  );
}

// Strips for the Home page: they hide themselves when the list is empty
export function ClientsStrip({ items }: { items: PublicItem[] }) {
  if (!items.length) return null;
  return (
    <section className="bg-slate-100">
      <div className="mx-auto max-w-6xl px-5 py-14">
        <h2 className="mb-6 text-2xl font-bold">Our clients and partners</h2>
        <ClientsGrid items={items.slice(0, 8)} />
      </div>
    </section>
  );
}

export function TestimonialsStrip({ items }: { items: PublicItem[] }) {
  if (!items.length) return null;
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-6xl px-5 py-14">
        <h2 className="mb-6 text-2xl font-bold">What our customers say</h2>
        <TestimonialsGrid items={items.slice(0, 3)} />
      </div>
    </section>
  );
}
