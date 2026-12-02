import { PLAN } from "@phosphoros/plan";
import type { ExplorerGroup, Outcome, SliderMargin } from "@phosphoros/site/components/Explorer";
import { Footer } from "@phosphoros/site/components/Footer";
import { Header } from "@phosphoros/site/components/Header";
import { pageMeta } from "@phosphoros/site/lib/meta";
import { model, readPlanFile } from "@phosphoros/site/lib/model";
import { repoUrl } from "@phosphoros/site/lib/site";
import type { Metadata } from "next";
import { VenusExplorer } from "./VenusExplorer";

export const metadata: Metadata = pageMeta(PLAN.explore);

const GROUPS: ExplorerGroup[] = [
  {
    title: "Ouroboros Foundry",
    ids: ["foundry-doubling-days", "foundry-seed-mass", "foundry-energy-per-kg"],
  },
  {
    title: "Helios Lattice",
    ids: ["helios-power", "helios-film-efficiency", "helios-laser-efficiency"],
  },
  { title: "Hesperus Veil", ids: ["veil-momentum-fraction"] },
  { title: "Photonic Exhaust", ids: ["exhaust-peak", "exhaust-effective-temp"] },
  { title: "Water", ids: ["ice-mass", "ice-arrival-weight", "ceres-water-fraction"] },
  { title: "Ceres factories", ids: ["ceres-doubling-days", "ceres-seed-mass"] },
];

const OUTCOMES: Outcome[] = [
  { id: "traj-earth-like", better: "earlier" },
  { id: "budget-demand", better: "lower" },
  { id: "helios-supply", better: "higher" },
  { id: "budget-spare", better: "higher" },
  { id: "frost-sealing-slack", better: "higher" },
  { id: "foundry-full-scale", better: "earlier" },
  { id: "veil-affordable", better: "earlier" },
  { id: "traj-clear-rain", better: "earlier" },
  { id: "traj-scavenged", better: "earlier" },
  { id: "traj-rewarm", better: "lower" },
  { id: "helios-area", better: "none" },
  { id: "exhaust-area-installed", better: "none" },
  { id: "traj-pump-energy", better: "lower" },
  { id: "veil-mass", better: "none" },
  { id: "ocean-depth", better: "none" },
  { id: "ice-ceres-water-share", better: "lower" },
  { id: "ceres-ready", better: "earlier" },
  { id: "crown-mass", better: "none" },
];

export default function ExplorePage() {
  const { r, content } = model();
  const inputs = [...r.inputs.values()];
  // How far each input can move alone, from tools/margins.ts (cached by pnpm docs).
  const margins: SliderMargin[] = (
    JSON.parse(readPlanFile("data/margins.json")) as {
      inputs: { id: string; below: { holds: number } | null; above: { holds: number } | null }[];
    }
  ).inputs.map((m) => ({ id: m.id, low: m.below?.holds ?? null, high: m.above?.holds ?? null }));
  return (
    <>
      <Header current="/explore" />
      <main id="content" className="page page-wide">
        <div className="page-hero">
          <p className="eyebrow">Fork the plan</p>
          <h1>Explorer</h1>
          <div className="lead">
            <p>
              This page runs the same model the site is built from, in your browser. Move an
              assumption and every consequence is recomputed, including the day-by-day simulation of
              Venus's air, every physics check, the schedule and the energy budget. The link in your
              address bar keeps your variant. To change anything else, edit{" "}
              <a href={repoUrl("data/assumptions.yaml")}>data/assumptions.yaml</a> and run{" "}
              <code>pnpm calc</code>.
            </p>
          </div>
        </div>
        <VenusExplorer
          inputs={inputs}
          groups={GROUPS}
          outcomes={OUTCOMES}
          timeline={content.timeline}
          margins={margins}
        />
      </main>
      <Footer doc="model/index.ts" />
    </>
  );
}
