/** Mars today against Earth: the sunlight it gets, the temperature it would have with no air, and the gaps to close. */
import type { Registry } from "@phosphoros/engine/registry";

export function world(r: Registry) {
  const { v } = r.in("model/world.ts");

  // Sunlight thins with the square of the distance from the Sun.
  r.q(
    "earth-insolation",
    {
      label: "Sunlight at Earth, per square metre facing the Sun",
      unit: "W/m2",
      sig: 4,
      formula: "L☉ / (4π AU²)",
    },
    () => v("sun-luminosity") / (4 * Math.PI * v("au") ** 2),
  );
  r.q(
    "mars-insolation",
    {
      label: "Sunlight at Mars, per square metre facing the Sun",
      unit: "W/m2",
      sig: 4,
      formula: "L☉ / (4π a²)",
    },
    () => v("sun-luminosity") / (4 * Math.PI * v("mars-orbit") ** 2),
  );
  // With no air, the world radiates from its whole surface what its disk absorbs.
  r.q(
    "mars-blackbody-temp",
    {
      label: "Mars's temperature with no air (black body)",
      unit: "K",
      sig: 4,
      formula: "(S (1 − A) / 4σ)^¼",
    },
    () =>
      ((v("mars-insolation") * (1 - v("mars-bond-albedo"))) / (4 * v("stefan-boltzmann"))) ** 0.25,
  );
  r.q(
    "mars-greenhouse",
    { label: "Warming Mars's air adds today", unit: "K", formula: "T_surface − T_black body" },
    () => v("mars-surface-temp") - v("mars-blackbody-temp"),
  );
  r.q(
    "mars-warming-needed",
    {
      label: "Warming Mars needs to match Earth's mean",
      unit: "K",
      formula: "T_Earth − T_surface",
    },
    () => v("earth-surface-temp") - v("mars-surface-temp"),
  );
  r.q(
    "mars-pressure-share",
    {
      label: "Mars's surface pressure as a share of Earth's",
      unit: "1",
      show: "%",
      sig: 2,
      formula: "p / p_Earth",
    },
    () => v("mars-surface-pressure") / v("earth-sea-level-pressure"),
  );
}
