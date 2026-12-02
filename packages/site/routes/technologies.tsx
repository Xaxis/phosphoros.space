import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocPage } from "../components/DocPage";
import { hasDoc } from "../lib/docs";
import { pageMeta } from "../lib/meta";
import { TECH_INDEX } from "../lib/site";

export const metadata: Metadata = pageMeta(TECH_INDEX);

export default function TechnologiesPage() {
  // A plan with no technologies yet has no index of them.
  if (!hasDoc(TECH_INDEX.doc)) notFound();
  return <DocPage file={TECH_INDEX.doc} current="/technologies" eyebrow={TECH_INDEX.eyebrow} />;
}
