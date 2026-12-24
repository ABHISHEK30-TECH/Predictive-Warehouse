import { getItems } from "../../../lib/public";
import {
  HeroBar,
  FaqList,
  Empty,
} from "../../../components/public/ItemSections";

export default async function FaqPage() {
  const items = await getItems("faqs");
  return (
    <>
      <HeroBar
        title="Frequently asked questions"
        subtitle="Quick answers to common questions."
      />
      <section className="mx-auto max-w-6xl px-5 py-12">
        {items.length ? <FaqList items={items} /> : <Empty />}
      </section>
      {/* NEW: the ending of the page */}
      <section className="bg-slate-100">
        <div className="mx-auto max-w-3xl px-5 py-12 text-center">
          <h2 className="text-2xl font-bold">Still have questions?</h2>
          <p className="mt-2 text-slate-600">
            Tell us about your warehouse and we will get back to you.
          </p>
          <a
            href="/onboarding"
            className="mt-5 inline-block rounded-md bg-amber-400 px-5 py-3 font-semibold text-slate-950 hover:bg-amber-300"
          >
            Get started
          </a>
        </div>
      </section>
    </>
  );
}
import { pageMeta } from "../../../lib/seo";
export const generateMetadata = () => pageMeta("FAQs", "/faq");