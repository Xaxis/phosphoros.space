"use client";
/** The Venus plan's Explorer: the shared Explorer with the Venus model, figures and journey. */
import { Explorer, type ExplorerKit } from "@phosphoros/site/components/Explorer";
import { JourneyPanel } from "@phosphoros/site/journey/JourneyPanel";
import { gantt } from "@phosphoros/venus/figures/gantt";
import { latticeBudget } from "@phosphoros/venus/figures/lattice-budget";
import { trajectory } from "@phosphoros/venus/figures/trajectory";
import { compute } from "@phosphoros/venus/model";
import type { ComponentProps } from "react";
import { journeyData } from "../../journey/data";
import type { JourneyData } from "../../journey/types";

const KIT: ExplorerKit<JourneyData> = {
  compute,
  world: "Venus",
  // The schedule, the air and the energy, redrawn from each variant.
  figures: [gantt, trajectory, latticeBudget],
  journey: { story: journeyData, Panel: JourneyPanel },
};

export function VenusExplorer(props: Omit<ComponentProps<typeof Explorer<JourneyData>>, "kit">) {
  return <Explorer {...props} kit={KIT} />;
}
