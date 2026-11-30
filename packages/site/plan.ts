/**
 * What a plan tells the shared site, the tools and the deploy about itself. Each plan's
 * plans/<id>/plan.ts exports one as PLAN; the site reads it through the @phosphoros/plan alias its
 * app sets (next.config.ts and tsconfig.json), and tools import it by path.
 */

/** A page's metadata: where it is served, and what its title, description and share card say. */
export interface Page {
  href: string;
  title: string;
  description: string;
}

/** A page that renders one of the plan's documents. */
export interface DocPage extends Page {
  /** The document, in the plan's folder (docs/plan.md). */
  doc: string;
}

/** A document page served at /<slug>, listed in the page menu. */
export interface Section extends DocPage {
  slug: string;
  /** Its name in the header and as its eyebrow, when shorter than the title. */
  nav?: string;
}

export interface Plan {
  /** The plan's folder under plans/, and its key in every command (--plan venus). */
  id: string;
  /** The plan's name, which is the site's name. */
  name: string;
  /** The world it changes, as prose names it. */
  world: string;
  /** The domain the site is served at (www redirects to it). */
  domain: string;
  /** The GitHub repository the plan lives in. */
  repo: string;
  /** The Vercel project (team xaxis-projects) tools/deploy.sh deploys the site to. */
  vercel: string;
  /** The Overlook site id for cookieless page views, if the site counts them. */
  analytics?: string;
  /** The port `next dev` and `next start` use for this plan's site. */
  port: number;
  tagline: string;
  description: string;
  /** The mark's gradient, from its bright centre out. */
  mark: [string, string, string];
  sections: Section[];
  home: DocPage;
  techIndex: DocPage & { eyebrow: string };
  /** The Explorer's page, for a plan whose app has one (app/explore). */
  explore?: Page;
  numbers: Page;
  sources: Page;
  /** The header's links, in order. */
  nav: { href: string; label: string }[];
  /** Every page, in the order the page menu and the footer list them. */
  pages: { href: string; label: string }[];
  /** Where a technology works, by the key its data gives: the label on its page, and its card's words. */
  places: Record<string, { label: string; card: string }>;
  /**
   * The 3D journey's words, for a plan whose site shows one. Its scene is the app's module
   * @phosphoros/plan/scene (a `Scene`, in packages/site/journey/types.ts).
   */
  journey?: {
    /** What the hero's picture shows. */
    label: string;
    /** The dialog's readings of the model on the day shown. */
    readings: string;
    /** Each chapter's name, by the chapter its events give. */
    chapters: Record<string, string>;
    /** What the reader can follow besides the story, by the scene's follow ids. */
    follow: { id: string; label: string }[];
  };
}
