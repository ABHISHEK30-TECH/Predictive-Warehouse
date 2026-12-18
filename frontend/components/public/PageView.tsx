
import ReactMarkdown from "react-markdown";
import { Page, safeUrl } from "../../lib/public";

const prose =
  "max-w-prose leading-7 text-slate-700 [&_p]:mb-4 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-brand-600 [&_a]:underline";

export function PageView({ page, actions = false }: { page: Page; actions?: boolean }) {
  return (
    <>
      <section className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:py-24 lg:grid-cols-2 lg:items-center">
          <div>
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl">{page.title}</h1>
            {page.subtitle && <p className="mt-5 max-w-prose text-lg text-slate-300">{page.subtitle}</p>}
            {actions && (
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="/onboarding" className="rounded-md bg-amber-400 px-5 py-3 font-semibold text-slate-950 hover:bg-amber-300">Get started</a>
                <a href="/login" className="rounded-md border border-slate-600 px-5 py-3 font-semibold hover:bg-slate-800">Sign in</a>
              </div>
            )}
          </div>
          {safeUrl(page.heroImageUrl) && <img src={page.heroImageUrl} alt="" className="w-full rounded-lg object-cover" />}
        </div>
      </section>

      {page.sections.map((s, i) => (
        <section key={i} className={i % 2 ? "bg-slate-100" : "bg-white"}>
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-14 md:flex-row md:items-center">
            <div className="flex-1">
              {s.heading && <h2 className="mb-4 text-2xl font-bold">{s.heading}</h2>}
              {s.body && (
                <div className={prose}>
                  <ReactMarkdown urlTransform={safeUrl}>{s.body}</ReactMarkdown>
                </div>
              )}
              {s.type === "features" && (
                <dl className="mt-6 grid gap-6 sm:grid-cols-3">
                  {s.items.map((item, n) => (
                    <div key={n} className="border-t-4 border-amber-400 pt-3">
                      <dt className="font-semibold">{item.title}</dt>
                      <dd className="mt-1 text-slate-600">{item.text}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {s.buttonLabel && safeUrl(s.buttonUrl) && (
                <a href={s.buttonUrl} className="mt-5 inline-block rounded-md bg-brand-600 px-5 py-3 font-semibold text-white">{s.buttonLabel}</a>
              )}
            </div>
            {safeUrl(s.imageUrl) && (
              <img src={s.imageUrl} alt="" className={`w-full rounded-lg md:w-2/5 ${s.imagePosition === "left" ? "md:order-first" : ""}`} />
            )}
          </div>
        </section>
      ))}
    </>
  );
}
