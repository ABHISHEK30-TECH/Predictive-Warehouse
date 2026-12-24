import { PageView } from "../../../components/public/PageView";
import { getPage } from "../../../lib/public";

export default async function TermsPage() {
  return <PageView page={await getPage("terms")} />;
}
import { cmsMeta } from "../../../lib/seo";
export const generateMetadata = () => cmsMeta("terms", "/terms");