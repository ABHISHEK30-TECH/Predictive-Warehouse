import {
  BarChart3,
  BellRing,
  Headphones,
  RefreshCw,
  TrendingUp,
  Truck,
} from "lucide-react";
import { getItems, safeUrl } from "../../../lib/public";
import { Empty } from "../../../components/public/ItemSections";
import { Prose } from "../../../components/public/Prose";
import { pageMeta } from "../../../lib/seo";

// Icons are used in this order, matching your six cards
const ICONS = [TrendingUp, BellRing, RefreshCw, Truck, Headphones, BarChart3];

export default async function ServicesPage() {
  const items = await getItems("services");
  return (
    <>
      {/* NEW: banner with background photo */}
      <section
        className="bg-forest bg-cover bg-[center_30%] text-white" // CHANGED
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(27,52,36,0.9), rgba(27,52,36,0.35)), url('/images/hero-services.jpg')", // CHANGED
        }}
      >
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          <h1 className="text-4xl font-extrabold sm:text-5xl">Services</h1>
          <p className="mt-4 max-w-prose text-lg text-slate-100">
            Tools that help you plan stock, reorder in time and work with your
            suppliers.
          </p>
        </div>
      </section>

      <section
        className="bg-slate-50 bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(rgba(248,250,252,0.9), rgba(248,250,252,0.9)), url('/images/services-hero.webp')",
        }}
      >
        <div className="mx-auto max-w-6xl px-5 py-16">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-ocean-900">What we offer</h2>
            <p className="mt-3 text-slate-600">
              From demand forecast to purchase order, in one platform.
            </p>
          </div>

          {items.length === 0 ? (
            <Empty />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((it, i) => {
                const Icon = ICONS[i % ICONS.length];
                return (
                  <article
                    key={it.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-ocean-600 hover:shadow-lg"
                  >
                    {safeUrl(it.imageUrl) && (
                      <img
                        src={it.imageUrl}
                        alt=""
                        className="h-44 w-full object-cover"
                      />
                    )}
                    <div className="p-6">
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ocean-50 text-ocean-700">
                        <Icon className="h-6 w-6" />
                      </span>
                      {it.subtitle && (
                        <p className="mt-5 text-xs font-bold uppercase tracking-wider text-ocean-600">
                          {it.subtitle}
                        </p>
                      )}
                      <h3 className="mb-3 mt-1 text-xl font-bold text-ocean-900">
                        {it.title}
                      </h3>
                      {it.body && <Prose text={it.body} />}
                      {safeUrl(it.linkUrl) && (
                        <a
                          href={it.linkUrl}
                          className="font-semibold text-ocean-600 hover:underline"
                        >
                          Learn more →
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-forest/15 bg-white text-forest">
        {/* CHANGED (line above) */}
        <div className="mx-auto max-w-3xl px-5 py-16 text-center">
          <h2 className="text-3xl font-bold text-forest">
            {/* CHANGED (line above) */}
            Ready to plan your stock better?
          </h2>
          <p className="mt-3 text-forest">
            {/* CHANGED (line above) */}
            Send us your details, or ask us a question first.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href="/onboarding"
              className="rounded-[10px] bg-coral px-6 py-3 font-bold text-ink hover:brightness-95" // CHANGED
            >
              Get started
            </a>
            <a
              href="/contact"
              className="rounded-[10px] border border-forest px-6 py-3 font-semibold text-forest transition hover:bg-forest hover:text-white" // CHANGED
            >
              Contact us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

export const generateMetadata = () => pageMeta("Services", "/services");
