import { PageView } from "../../../components/public/PageView";
import { getPage } from "../../../lib/public";

export default async function PrivacyPage() {
  return <PageView page={await getPage("privacy")} />;
}
import { cmsMeta } from "../../../lib/seo";
export const generateMetadata = () => cmsMeta("privacy", "/privacy");