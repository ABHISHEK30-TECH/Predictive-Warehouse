import { PageView } from "../../../components/public/PageView";
import { getPage } from "../../../lib/public";

export default async function AboutPage() {
  return <PageView page={await getPage("about")} />;
}
import { cmsMeta } from "../../../lib/seo";
export const generateMetadata = () => cmsMeta("about", "/about");