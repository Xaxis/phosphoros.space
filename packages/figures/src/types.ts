/** The contract every figure keeps: pure data in, an accessible SVG out. */
import type { Content } from "@phosphoros/engine/content";
import type { Registry } from "@phosphoros/engine/registry";
import type { ComponentType } from "react";

export interface FigureContext {
  r: Registry;
  content: Content;
}

export interface FigureDef<P = unknown> {
  id: string;
  title: string;
  /** One or two sentences: what the figure shows and the point it makes. */
  caption: (p: P) => string;
  /** The text alternative: the figure's data in words or a small table. */
  describe: (p: P) => { summary: string; rows?: string[][]; head?: string[] };
  /** The model numbers the figure is drawn from (for its cards and "View source"). */
  numbers: (p: P) => string[];
  /** The source file of the figure, for "View source". */
  file: string;
  build: (ctx: FigureContext) => P;
  Component: ComponentType<P>;
}

/** A Gantt figure's rows. The site draws a figure with the id "gantt" as an interactive chart. */
export interface GanttRow {
  id: string;
  label: string;
  lane: string;
  kind: "bar" | "milestone" | "gate";
  start: number;
  end?: number;
  startText: string;
  endText?: string;
  startId: string;
  endId?: string;
  href?: string;
  critical: boolean;
  accent: boolean;
}

export interface GanttProps {
  lanes: { id: string; label: string }[];
  rows: GanttRow[];
  from: number;
  to: number;
  earthLike: number;
  earthLikeText: string;
  deadline: number;
  deadlineText: string;
  /** Days between the Earth-like date and the deadline, as text, without a sign. */
  slack: string;
  /** Earth-like after the deadline (a variant in the Explorer). */
  late: boolean;
  criticalPath: string;
}
