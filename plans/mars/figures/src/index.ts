/** Every figure, by id. Docs place them with <!-- figure:id -->; the site draws them live. */
import type { FigureDef } from "@phosphoros/figures/types";
import { temperatures } from "./temperatures.tsx";

export type { FigureContext, FigureDef } from "@phosphoros/figures/types";

// biome-ignore lint/suspicious/noExplicitAny: each figure has its own props
export const FIGURES: Record<string, FigureDef<any>> = Object.fromEntries(
  [temperatures].map((f) => [f.id, f]),
);
