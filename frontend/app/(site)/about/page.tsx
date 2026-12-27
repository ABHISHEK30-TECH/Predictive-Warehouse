import { BellRing, ClipboardCheck, TrendingUp } from "lucide-react";
import { getPage, safeUrl } from "../../../lib/public";
import { Prose } from "../../../components/public/Prose";
import { cmsMeta } from "../../../lib/seo";

const PHOTO = "/images/services-hero.webp";

const STEPS = [
  {
    icon: TrendingUp,
    title: "Forecast",
    text: "Estimate the demand for your products.",
  },
  {
    icon: BellRing,
    title: "Alert",
    text: "Warn your team about stockout risks.",
  },
  {
    icon: ClipboardCheck,
    title: "Approve",
    text: "A manager approves each purchase order.",
  },
];

export default async function AboutPage() {
  const page = await getPage("about");
  return (
    <>
      <section
        className="bg-ocean-800 bg-cover bg-center text-white"
        style={{
          backgroundImage: `linear-gradient(rgba(11,42,74,0.78), rgba(11,42,74,0.78)), url('${PHOTO}')`,
        }}
      >
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          <h1 className="text-4xl font-extrabold sm:text-5xl">{page.title}</h1>
          {page.subtitle && (
            <p className="mt-4 max-w-prose text-lg text-slate-100">
              {page.subtitle}
            </p>
          )}
        </div>
      </section>

      {page.sections
        .filter((s) => s.heading || s.body)
        .map(
          (
            s,
            i, // CHANGED
          ) => (
            <section key={i} className={i % 2 ? "bg-ocean-50" : "bg-white"}>
              <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 md:grid-cols-2">
                <div>
                  <h2 className="mb-5 text-3xl font-bold text-ocean-900">
                    {s.heading}
                  </h2>
                  <Prose text={s.body} />
                </div>
                <img
                  src={safeUrl(s.imageUrl) || PHOTO}
                  alt=""
                  className={`h-80 w-full rounded-2xl object-cover shadow-xl ${s.imagePosition === "left" ? "md:order-first" : ""}`}
                />
              </div>
            </section>
          ),
        )}

      <section className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="mb-10 text-center text-3xl font-bold text-ocean-900">
            How it works
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-xl border-t-4 border-ocean-600 bg-white p-7 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ocean-50 text-ocean-700">
                  <Icon className="h-7 w-7" />
                </span>
                <h3 className="mt-4 text-xl font-bold text-ocean-900">
                  {title}
                </h3>
                <p className="mt-2 text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ocean-900 px-5 py-16 text-center text-white">
        <h2 className="text-3xl font-bold">Want to know more?</h2>
        <p className="mt-3 text-slate-200">
          Tell us about your warehouse, or ask a question.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href="/onboarding"
            className="rounded-[10px] bg-ocean-600 px-6 py-3 font-bold hover:bg-ocean-700"
          >
            Get started
          </a>
          <a
            href="/contact"
            className="rounded-[10px] border border-white/40 px-6 py-3 font-semibold hover:bg-white/10"
          >
            Contact us
          </a>
        </div>
      </section>
    </>
  );
}

export const generateMetadata = () => cmsMeta("about", "/about");
