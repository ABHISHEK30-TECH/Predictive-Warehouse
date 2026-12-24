import { PageView } from "../../components/public/PageView";
import {
  ClientsStrip,
  TestimonialsStrip,
} from "../../components/public/ItemSections";
import { getPage, getItems } from "../../lib/public";

export default async function HomePage() {
  const [page, clients, testimonials] = await Promise.all([
    getPage("home"),
    getItems("clients"),
    getItems("testimonials"),
  ]);
  return (
    <>
      <PageView page={page} actions />
      <ClientsStrip items={clients} />
      <TestimonialsStrip items={testimonials} />
    </>
  );
}

import { cmsMeta } from "../../lib/seo";
export const generateMetadata = () => cmsMeta("home", "/");
