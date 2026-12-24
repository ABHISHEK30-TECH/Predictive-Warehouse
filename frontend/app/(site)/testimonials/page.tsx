import { getItems } from "../../../lib/public";
import {
  HeroBar,
  TestimonialsGrid,
  Empty,
} from "../../../components/public/ItemSections";

export default async function TestimonialsPage() {
  const items = await getItems("testimonials");
  return (
    <>
      <HeroBar title="Testimonials" subtitle="What our customers say." />
      <section className="mx-auto max-w-6xl px-5 py-12">
        {items.length ? <TestimonialsGrid items={items} /> : <Empty />}
      </section>
    </>
  );
}
import { pageMeta } from "../../../lib/seo";
export const generateMetadata = () => pageMeta("Testimonials", "/testimonials");