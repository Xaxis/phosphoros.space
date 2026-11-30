/**
 * What the Venus plan adds to the shared tools: two generated tables for its documents, and a
 * what-if for its margins. tools/docs.ts and tools/margins.ts read this file when a plan has one.
 */
import type { Registry } from "@phosphoros/engine/registry";
import { DEMANDS } from "./model/budget.ts";

/** A generated table: `md` writes a data template as Markdown, `table` lays out the rows. */
export interface TableKit {
  md: (text: string) => string;
  table: (headers: string[], rows: string[][]) => string;
}

/** `<!-- table:budget -->` and `<!-- table:mass -->`. */
export const TABLES: Record<string, (kit: TableKit) => string> = {
  budget({ md, table }) {
    const rows = DEMANDS.map(([id, label]) => [md(label), md(`{${id}}`)]);
    rows.push(["**Total demand**", `**${md("{budget-demand}")}**`]);
    rows.push([`Supply: the Lattice from full power to the deadline`, md("{helios-supply}")]);
    rows.push(["Spare", md("{budget-spare}")]);
    return table(["Task", "Light the Lattice delivers"], rows);
  },
  mass({ md, table }) {
    return table(
      ["Mass item", "Amount", "From"],
      [
        ["Ouroboros machinery at peak", md("{foundry-final-mass}"), "Mercury regolith"],
        ["Helios Lattice", md("{helios-mass}"), "Mercury"],
        ["Hesperus Veil", md("{veil-mass}"), "Mercury"],
        [
          "Tiles, chimneys, receivers and Lanterns for Venus",
          md("{venus-hardware-mass}"),
          "Mercury",
        ],
        ["Ceres factories at peak", md("{ceres-final-mass}"), "Ceres rock"],
        ["Railheads and Crown", md("{ceres-build-mass}"), "Ceres"],
        ["Water delivered", md("{ice-mass}"), md("Ceres ({ice-ceres-water-share} of its water)")],
        ["CO₂ sealed in cryo-continents", md("{venus-co2-mass}, {cryo-volume}"), "Venus's air"],
        ["Oxygen made", md("{o2-mass}"), "Split from Venus's CO₂"],
        ["Graphite made", md("{forge-graphite}"), "Forge by-product"],
      ],
    );
  },
};

/** What-ifs for data/margins.json, beyond the plan itself. */
export function scenarios(plan: Registry) {
  return [
    {
      id: "seed-waits",
      label: "The seeds wait for every proof experiment to pass before they launch",
      set: {
        "foundry-seed-launch": plan.get("experiments-end").value,
        "ceres-seed-launch": plan.get("experiments-end").value,
      },
    },
  ];
}
