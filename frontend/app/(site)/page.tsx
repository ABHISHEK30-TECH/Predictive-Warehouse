import { PageView } from "../../components/public/PageView";
import { getPage } from "../../lib/public";

export default async function HomePage() {
  return <PageView page={await getPage("home")} actions />;
}
