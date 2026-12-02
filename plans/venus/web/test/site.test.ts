/**
 * Links from the site into the repository: a path the plan names is in its folder, plans/venus; a
 * line link must show the lines the site was built from, so it pins to the build's commit;
 * everything else follows main.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

process.env.PHOSPHOROS_BUILD = "abc1234";
const { inRepo, repoUrl, routeFor } = await import("@phosphoros/site/lib/site");
const GITHUB = "https://github.com/Xaxis/phosphoros.space";

test("line links pin to the build's commit", () => {
  assert.equal(repoUrl("model/ice.ts", 42), `${GITHUB}/blob/abc1234/plans/venus/model/ice.ts#L42`);
  assert.equal(
    routeFor("../data/assumptions.yaml#L222", "docs/budget.md"),
    `${GITHUB}/blob/abc1234/plans/venus/data/assumptions.yaml#L222`,
  );
});

test("a pinned link without a line pins to the build's commit too", () => {
  assert.equal(
    repoUrl("figures/src/tech-stack.tsx", undefined, true),
    `${GITHUB}/blob/abc1234/plans/venus/figures/src/tech-stack.tsx`,
  );
  assert.equal(
    repoUrl("figures/svg/tech-stack.svg", undefined, true),
    `${GITHUB}/blob/abc1234/plans/venus/figures/svg/tech-stack.svg`,
  );
});

test("other repository links follow main", () => {
  assert.equal(repoUrl("data/sources.yaml"), `${GITHUB}/blob/main/plans/venus/data/sources.yaml`);
  assert.equal(repoUrl("model/"), `${GITHUB}/tree/main/plans/venus/model`);
  assert.equal(routeFor("../plan.md#the-veil", "docs/technologies/veil.md"), "/plan#the-veil");
});

test("a path the page prints is the file's path in the repository, a folder keeping its slash", () => {
  assert.equal(inRepo("model/ice.ts"), "plans/venus/model/ice.ts");
  assert.equal(inRepo("data/"), "plans/venus/data/");
  assert.equal(inRepo("../../packages/engine/src/physics.ts"), "packages/engine/src/physics.ts");
});

test("a link out of the plan's folder reaches the shared code", () => {
  assert.equal(
    routeFor("../../../../packages/engine/src/physics.ts", "docs/technologies/ice-train.md"),
    `${GITHUB}/blob/main/packages/engine/src/physics.ts`,
  );
  assert.equal(
    routeFor("../../../CONTRIBUTING.md", "docs/contribute.md"),
    `${GITHUB}/blob/main/CONTRIBUTING.md`,
  );
});
