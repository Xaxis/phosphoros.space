/**
 * Pyroeis: the plan to make Mars Earth-like, served at pyroeis.space. The shared site, the
 * tools and the deploy read everything they need to know about the plan from here.
 */
import type { Plan } from "@phosphoros/site/plan";

export const PLAN = {
  id: "mars",
  name: "Pyroeis",
  world: "Mars",
  domain: "pyroeis.space",
  repo: "https://github.com/Xaxis/phosphoros.space",
  vercel: "pyroeis",
  port: 3418,
  tagline: "Mars, Earth-like.",
  description:
    "The start of an open plan to make Mars Earth-like, built on the same engine as Phosphoros. It begins where every plan begins: how far Mars is from Earth-like today, with every number computed from open data.",
  mark: ["#ffe7d1", "#e2734a", "#93321d"],
  sections: [
    {
      slug: "problem",
      href: "/problem",
      doc: "docs/problem.md",
      title: "The Problem",
      nav: "Problem",
      description:
        "How far Mars is from Earth-like today, in measured facts and the numbers the model computes from them.",
    },
  ],
  home: { href: "/", doc: "docs/README.md", title: "Pyroeis", description: "" },
  techIndex: {
    href: "/technologies",
    doc: "docs/technologies/README.md",
    title: "Technologies",
    description: "The inventions the plan needs, each labelled.",
    eyebrow: "Inventions",
  },
  numbers: {
    href: "/numbers",
    title: "Every number",
    description:
      "Every number Pyroeis publishes: its value, basis, formula, inputs and the line of code or data that defines it.",
  },
  sources: {
    href: "/sources",
    title: "Sources",
    description: "Every source Pyroeis cites, with the date its link was last checked.",
  },
  nav: [
    { href: "/problem", label: "Problem" },
    { href: "/numbers", label: "Numbers" },
    { href: "/sources", label: "Sources" },
  ],
  pages: [
    { href: "/problem", label: "The Problem" },
    { href: "/numbers", label: "Every number" },
    { href: "/sources", label: "Sources" },
  ],
  places: {},
} satisfies Plan;
