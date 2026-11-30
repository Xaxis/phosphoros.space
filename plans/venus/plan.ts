/**
 * Phosphoros: the plan to make Venus Earth-like by 2036, served at phosphoros.space. The shared
 * site, the tools and the deploy read everything they need to know about the plan from here.
 */
import type { Plan } from "@phosphoros/site/plan";

export const PLAN = {
  id: "venus",
  name: "Phosphoros",
  world: "Venus",
  domain: "phosphoros.space",
  repo: "https://github.com/Xaxis/phosphoros.space",
  vercel: "phosphoros",
  analytics: "ws_5hjtiobsjw",
  port: 3417,
  tagline: "Venus, Earth-like, by 2036.",
  description:
    "A complete, open plan to make Venus Earth-like in ten years by inventing the technology it needs. Every number is computed from open data, every invention is labelled, and the physics always closes.",
  mark: ["#fff4d6", "#f3c463", "#d9792f"],
  sections: [
    {
      slug: "problem",
      href: "/problem",
      doc: "docs/problem.md",
      title: "The Problem",
      nav: "Problem",
      description:
        "Venus today, why ten years is impossible by conventional means, and what earlier plans proposed.",
    },
    {
      slug: "plan",
      href: "/plan",
      doc: "docs/plan.md",
      title: "The Plan",
      nav: "Plan",
      description:
        "Five moves, twelve inventions and a simulated atmosphere that is Earth-like before the end of 2036.",
    },
    {
      slug: "budget",
      href: "/budget",
      doc: "docs/budget.md",
      title: "Energy and Mass Budget",
      nav: "Budget",
      description:
        "Every joule the plan needs, where it comes from, and the physics checks that test whether the budget closes.",
    },
    {
      slug: "timeline",
      href: "/timeline",
      doc: "docs/timeline.md",
      title: "Timeline",
      nav: "Timeline",
      description:
        "Every workstream and milestone from 2027 to 2036, with the dates the model derives.",
    },
    {
      slug: "research",
      href: "/research",
      doc: "docs/research.md",
      title: "Research Agenda",
      nav: "Research",
      description:
        "Nine proof experiments, each with a pass mark and a kill signal, starting in 2027.",
    },
    {
      slug: "risks",
      href: "/risks",
      doc: "docs/risks.md",
      title: "Risks and Governance",
      nav: "Risks",
      description: "What could go wrong, the safeguards, the ethics and the treaties.",
    },
    {
      slug: "precursors",
      href: "/precursors",
      doc: "docs/precursors.md",
      title: "Precursor Science",
      nav: "Missions",
      description: "The real missions to Venus and what each one tells the plan.",
    },
    {
      slug: "contribute",
      href: "/contribute",
      doc: "docs/contribute.md",
      title: "Contribute",
      description:
        "Challenge a number, propose an invention, add a source, or rerun the model yourself.",
    },
    {
      slug: "about",
      href: "/about",
      doc: "docs/about.md",
      title: "About and Changelog",
      nav: "About",
      description:
        "What Phosphoros is, where the name comes from, and every correction since version 1.",
    },
  ],
  home: {
    href: "/",
    doc: "docs/README.md",
    title: "Phosphoros",
    description: "",
  },
  techIndex: {
    href: "/technologies",
    doc: "docs/technologies/README.md",
    title: "Technologies",
    description:
      "Twelve inventions, each of which may assume engineering we do not have but none of which breaks a law of physics.",
    eyebrow: "Twelve inventions",
  },
  explore: {
    href: "/explore",
    title: "Explorer",
    description:
      "Change any of the plan's key assumptions and watch every consequence, the simulated atmosphere and the physics checks recompute in your browser.",
  },
  numbers: {
    href: "/numbers",
    title: "Every number",
    description:
      "Every number Phosphoros publishes: its value, basis, formula, inputs and the line of code or data that defines it.",
  },
  sources: {
    href: "/sources",
    title: "Sources",
    description: "Every source Phosphoros cites, with the date its link was last checked.",
  },
  nav: [
    { href: "/plan", label: "Plan" },
    { href: "/technologies", label: "Technologies" },
    { href: "/budget", label: "Budget" },
    { href: "/timeline", label: "Timeline" },
    { href: "/explore", label: "Explore" },
  ],
  pages: [
    { href: "/problem", label: "The Problem" },
    { href: "/plan", label: "The Plan" },
    { href: "/technologies", label: "Technologies" },
    { href: "/budget", label: "Energy and Mass Budget" },
    { href: "/timeline", label: "Timeline" },
    { href: "/research", label: "Research Agenda" },
    { href: "/risks", label: "Risks and Governance" },
    { href: "/precursors", label: "Precursor Science" },
    { href: "/explore", label: "Explorer" },
    { href: "/numbers", label: "Every number" },
    { href: "/sources", label: "Sources" },
    { href: "/contribute", label: "Contribute" },
    { href: "/about", label: "About and Changelog" },
  ],
  places: {
    earth: { label: "Earth", card: "at Earth" },
    mercury: { label: "Mercury", card: "at Mercury" },
    space: { label: "Near Venus", card: "near Venus" },
    ceres: { label: "Ceres", card: "at Ceres" },
    venus: { label: "Venus", card: "on Venus" },
    everywhere: { label: "Everywhere", card: "everywhere the plan works" },
  },
  journey: {
    label: "The plan from 2027 to 2036, across the inner solar system",
    readings: "Venus on the day shown, from the model",
    chapters: {
      earth: "Earth",
      mercury: "Mercury",
      ceres: "Ceres",
      lattice: "The Lattice",
      venus: "Venus",
    },
    follow: [
      { id: "sun", label: "Sun" },
      { id: "mercury", label: "Mercury" },
      { id: "venus", label: "Venus" },
      { id: "earth", label: "Earth" },
      { id: "ceres", label: "Ceres" },
    ],
  },
} satisfies Plan;
