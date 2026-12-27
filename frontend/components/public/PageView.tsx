import ReactMarkdown from "react-markdown";
import { Page, safeUrl } from "../../lib/public";

const prose =
  "max-w-prose leading-7 text-slate-700 [&_p]:mb-4 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-ocean-600 [&_a]:underline"; // CHANGED

export function PageView({
  page,
  actions = false,
}: {
  page: Page;
  actions?: boolean;
}) {
  return (
    <>
      <section
        className="bg-ocean-800 bg-cover bg-center text-white"
        style={
          actions // NEW: background photo on the Home page only
            ? {
                backgroundImage:
                  "linear-gradient(rgba(11,42,74,0.82), rgba(11,42,74,0.82)), url('/images/services-hero.webp')",
              }
            : undefined
        }
      >
        {/* CHANGED */}
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:py-24 lg:grid-cols-2 lg:items-center">
          <div>
            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">
              {page.title}
            </h1>
            {page.subtitle && (
              <p className="mt-5 max-w-prose text-lg text-slate-200">
                {page.subtitle}
              </p>
            )}
            {actions && (
              <div className="mt-8 flex flex-wrap gap-3">
                {/* CHANGED: button colours */}
                <a
                  href="/onboarding"
                  className="rounded-[10px] bg-ocean-600 px-6 py-3 font-bold text-white hover:bg-ocean-700"
                >
                  Get started
                </a>
                <a
                  href="/login"
                  className="rounded-[10px] border border-white/40 px-6 py-3 font-semibold hover:bg-white/10"
                >
                  Sign in
                </a>
              </div>
            )}
          </div>
          {safeUrl(page.heroImageUrl) && (
            <img
              src={page.heroImageUrl}
              alt=""
              className="w-full rounded-[10px] object-cover"
            />
          )}
        </div>
      </section>

      {page.sections.map((s, i) => (
        <section key={i} className={i % 2 ? "bg-ocean-50" : "bg-white"}>
          {/* CHANGED */}
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-16 md:flex-row md:items-center">
            <div className="flex-1">
              {s.heading && (
                <h2 className="mb-4 text-3xl font-bold text-ocean-900">
                  {s.heading}
                </h2>
              )}
              {s.body && (
                <div className={prose}>
                  <ReactMarkdown urlTransform={safeUrl}>{s.body}</ReactMarkdown>
                </div>
              )}
              {s.type === "features" && (
                <dl className="mt-6 grid gap-6 sm:grid-cols-3">
                  {s.items.map((item, n) => (
                    <div
                      key={n}
                      className="rounded-[10px] border-t-4 border-ocean-600 bg-white p-6 shadow-lg shadow-slate-200"
                    >
                      {/* CHANGED */}
                      <dt className="font-semibold text-ocean-900">
                        {item.title}
                      </dt>
                      <dd className="mt-2 text-slate-600">{item.text}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {s.buttonLabel && safeUrl(s.buttonUrl) && (
                <a
                  href={s.buttonUrl}
                  className="mt-5 inline-block rounded-[10px] bg-ocean-600 px-5 py-3 font-semibold text-white hover:bg-ocean-700"
                >
                  {s.buttonLabel}
                </a>
              )}
            </div>
            {safeUrl(s.imageUrl) && (
              <img
                src={s.imageUrl}
                alt=""
                className={`w-full rounded-[10px] md:w-2/5 ${s.imagePosition === "left" ? "md:order-first" : ""}`}
              />
            )}
          </div>
        </section>
      ))}
    </>
  );
}
