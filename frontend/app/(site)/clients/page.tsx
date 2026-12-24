import { getItems } from "../../../lib/public";
import {
  HeroBar,
  ClientsGrid,
  Empty,
} from "../../../components/public/ItemSections";

export default async function ClientsPage() {
  const items = await getItems("clients");
  return (
    <>
      <HeroBar
        title="Our clients and partners"
        subtitle="The companies we work with."
      />
      <section className="mx-auto max-w-6xl px-5 py-12">
        {items.length ? <ClientsGrid items={items} /> : <Empty />}
      </section>
    </>
  );
}
import { pageMeta } from "../../../lib/seo";
export const generateMetadata = () => pageMeta("Clients", "/clients");