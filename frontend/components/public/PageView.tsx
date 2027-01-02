import ReactMarkdown from "react-markdown";
import { Page, safeUrl } from "../../lib/public";

const prose =
  "max-w-prose leading-7 text-slate-700 [&_p]:mb-4 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-forest [&_a]:underline [&_a]:decoration-coral";

export function PageView({
  page,
  actions = false,
}: {
  page: Page;
  actions?: boolean;
}) {
  // On Home, underline the last two words of the CMS title
  const words = page.title.trim().split(/\s+/);
  const cut = actions && words.length > 2 ? words.length - 2 : words.length;
  const start = words.slice(0, cut).join(" ");
  const end = words.slice(cut).join(" ");

  // CMS image first; Home falls back to a local image
  const hero =
    safeUrl(page.heroImageUrl) || (actions ? "/images/services-hero.webp" : "");

  return (
    <>
      <section className="bg-cream text-forest">
        <div
          className={`mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:items-center ${hero ? "lg:grid-cols-2" : ""}`}
        >
          <div>
            <h1 className="font-display text-5xl font-semibold leading-tight sm:text-6xl">
              {start}
              {end && (
                <>
                  {" "}
                  <em className="whitespace-nowrap underline decoration-coral decoration-[6px] underline-offset-8">
                    {end}
                  </em>
                </>
              )}
            </h1>
            {page.subtitle && (
              <p className="mt-6 max-w-prose text-lg leading-8">
                {page.subtitle}
              </p>
            )}
            {actions && (
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="/onboarding"
                  className="rounded-[10px] bg-coral px-6 py-3 font-bold text-ink hover:brightness-95"
                >
                  Get started →
                </a>
                <a
                  href="/login"
                  className="rounded-[10px] border-2 border-forest px-6 py-3 font-semibold hover:bg-forest hover:text-cream"
                >
                  Sign in
                </a>
              </div>
            )}
          </div>
          {hero && (
            <div className="relative mx-auto mb-6 w-[calc(100%-1rem)] max-w-[500px]">
              <div className="absolute inset-0 translate-x-4 translate-y-4 bg-coral" />
              <img
                src={hero}
                alt=""
                className="relative aspect-square w-full border-4 border-forest object-cover"
              />
              {actions && (
                <div className="absolute -bottom-2 left-4 max-w-[260px] bg-cream p-4 shadow-xl">
                  <p className="font-display text-lg font-semibold">
                    Stay ahead of stockouts
                  </p>
                  <p className="text-sm">
                    Forecast, alert and reorder in time.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {page.sections.map((s, i) => (
        <section key={i} className={i % 2 ? "bg-cream" : "bg-white"}>
          {/* SPACING CHANGE: equal columns when there is an image */}
          <div
            className={`mx-auto grid max-w-6xl gap-12 px-5 py-16 md:items-center ${safeUrl(s.imageUrl) ? "md:grid-cols-2" : ""}`}
          >
            {/* SPACING CHANGE */}
            <div className="min-w-0">
              {s.heading && (
                <h2 className="mb-4 font-display text-3xl font-semibold text-forest">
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
                      className="rounded-[10px] border-t-4 border-coral bg-white p-6 shadow-lg shadow-forest/10"
                    >
                      <dt className="font-semibold text-forest">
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
                  className="mt-5 inline-block rounded-[10px] bg-coral px-5 py-3 font-semibold text-ink hover:brightness-95"
                >
                  {s.buttonLabel}
                </a>
              )}
            </div>
            {safeUrl(s.imageUrl) && (
              <img
                src={s.imageUrl}
                alt=""
                // SPACING CHANGE: fill the column with the same shape
                className={`aspect-[3/2] w-full rounded-[10px] object-cover ${s.imagePosition === "left" ? "md:order-first" : ""}`}
              />
            )}
          </div>
        </section>
      ))}
    </>
  );
}
