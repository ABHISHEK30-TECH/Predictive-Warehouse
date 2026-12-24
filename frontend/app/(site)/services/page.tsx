import { getItems } from "../../../lib/public";
import {
  HeroBar,
  ServicesGrid,
  Empty,
} from "../../../components/public/ItemSections";

export default async function ServicesPage() {
  const items = await getItems("services");
  return (
    <>
      <HeroBar title="Services" subtitle="What we offer." />
      <section className="mx-auto max-w-6xl px-5 py-12">
        {items.length ? <ServicesGrid items={items} /> : <Empty />}
      </section>
    </>
  );
}
import { pageMeta } from "../../../lib/seo";
export const generateMetadata = () => pageMeta("Services", "/services");