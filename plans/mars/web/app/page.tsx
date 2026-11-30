/** The home page: the plan's README, until the plan has a hero of its own. */
import { DocPage } from "@phosphoros/site/components/DocPage";
import { HOME, TAGLINE } from "@phosphoros/site/lib/site";

export default function Home() {
  return <DocPage file={HOME.doc} current="/" eyebrow={TAGLINE} />;
}
