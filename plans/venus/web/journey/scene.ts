/**
 * The Venus journey's scene, as the shared engine draws it (the app's @phosphoros/plan/scene): the
 * inner solar system and the plan's machines, the director's script, and the worlds the reader can
 * follow (plan.ts lists them).
 */
import { RAD } from "@phosphoros/site/journey/camera";
import type { Pose, Scene, Vec3 } from "@phosphoros/site/journey/types";
import type { World } from "@phosphoros/venus/model/places";
import { director } from "./director.ts";
import { placer, RADIUS } from "./orbits.ts";
import { holds } from "./stage.ts";
import type { JourneyData } from "./types.ts";
import { buildWorld, mapCache } from "./world.ts";

function dirFrom(azimDeg: number, elevDeg: number): Vec3 {
  const a = azimDeg * RAD;
  const e = elevDeg * RAD;
  return [Math.cos(a) * Math.cos(e), Math.sin(e), -Math.sin(a) * Math.cos(e)];
}

export const scene: Scene<JourneyData> = {
  cache: mapCache,
  build: buildWorld,
  holds,
  director,
  follow(data) {
    const { at } = placer(data);
    return (who, day): Pose => {
      if (who === "sun")
        return {
          target: [0, 0, 0],
          dir: dirFrom(20, 35),
          frame: 22,
          skyTurn: 0,
          chapter: "lattice",
        };
      const world = who as World;
      const p = at(world, day);
      const sunward = Math.atan2(p[2], -p[0]);
      const a = sunward + 60 * RAD;
      const e = 20 * RAD;
      const extra =
        who === "ceres"
          ? data.crownFins * 1.15
          : who === "venus"
            ? 3.2
            : who === "earth"
              ? 3.6
              : 2.2;
      return {
        target: p,
        dir: [Math.cos(a) * Math.cos(e), Math.sin(e), -Math.sin(a) * Math.cos(e)],
        frame: RADIUS[world] * extra,
        skyTurn: (Math.atan2(-p[2], p[0]) + 2 * Math.PI) % (2 * Math.PI),
        chapter: who,
      };
    };
  },
};
