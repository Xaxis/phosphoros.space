/** Pyroeis's model: the numbers it computes keep the physics they claim to. */
import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";
import { loadInputs } from "@phosphoros/engine/load";
import { compute } from "../model/index.ts";

const r = compute(loadInputs(path.join(import.meta.dirname, "..")));
const v = (q: string) => r.get(q).value;

test("sunlight falls with the square of the distance from the Sun", () => {
  const ratio = v("mars-insolation") / v("earth-insolation");
  assert.ok(Math.abs(ratio * (v("mars-orbit") / v("au")) ** 2 - 1) < 1e-12, `${ratio}`);
});

test("with no air, Mars radiates exactly what it absorbs", () => {
  const absorbed = (v("mars-insolation") * (1 - v("mars-bond-albedo"))) / 4;
  const radiated = v("stefan-boltzmann") * v("mars-blackbody-temp") ** 4;
  assert.ok(Math.abs(radiated / absorbed - 1) < 1e-12, `${radiated} against ${absorbed}`);
});

test("the gaps add up: black body, plus the air's warming, plus what is needed, is Earth", () => {
  const sum = v("mars-blackbody-temp") + v("mars-greenhouse") + v("mars-warming-needed");
  assert.ok(Math.abs(sum - v("earth-surface-temp")) < 1e-9, `${sum}`);
});
