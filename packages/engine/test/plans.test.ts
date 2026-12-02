/**
 * What every plan keeps, whatever its world: every input is used, every reference resolves, every
 * number in a brief is explained, and every failing check names its problem. Runs over plans/.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { type Claim, checkClaims } from "../src/claims.ts";
import { CONTENT_FILES, checkContent, loadContent } from "../src/content.ts";
import { loadInputs, readYaml, sourceLines } from "../src/load.ts";
import { loadPlan, planIds } from "../src/plans.ts";
import { NUMBER_LINK, refsIn, stringsIn } from "../src/template.ts";

const docFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? docFiles(path.join(dir, e.name))
      : e.name.endsWith(".md")
        ? [path.join(dir, e.name)]
        : [],
  );

for (const id of planIds()) {
  const plan = await loadPlan(id);
  const { root } = plan;
  const r = plan.compute(loadInputs(root));

  test(`${id}: every input in data/ is read by the model or shown in the content`, () => {
    const read = new Set<string>();
    for (const d of r.derived.values()) for (const i of d.inputs) read.add(i);
    for (const s of r.series.values()) for (const i of s.inputs) read.add(i);
    for (const c of r.checks.values()) for (const i of c.inputs) read.add(i);
    for (const f of CONTENT_FILES.filter((x) => existsSync(path.join(root, x))))
      for (const s of stringsIn(readYaml(root, f).data)) for (const ref of refsIn(s)) read.add(ref);
    const content = loadContent(root);
    for (const t of content.timeline.rows) for (const d of [t.start, t.end]) if (d) read.add(d);
    for (const t of content.technologies) read.add(t.online);
    for (const f of docFiles(path.join(root, "docs")))
      for (const m of readFileSync(f, "utf8").matchAll(NUMBER_LINK)) read.add(m[4] as string);
    const unused = [...r.inputs.keys()].filter((x) => !read.has(x));
    assert.deepEqual(unused, [], `inputs nobody reads or shows: ${unused.join(", ")}`);
  });

  test(`${id}: every number the content refers to exists, and every cross-reference resolves`, () => {
    assert.deepEqual(checkContent(root, r, loadContent(root)), []);
  });

  test(`${id}: every number in its brief is reproduced, corrected on purpose, or explained`, (t) => {
    if (!existsSync(path.join(root, "data/claims.yaml"))) return t.skip("no brief");
    const results = checkClaims(r, readYaml(root, "data/claims.yaml").data as Claim[]);
    assert.ok(results.length > 0);
    const unexplained = results.filter((c) => c.status === "differs" && !c.note);
    assert.deepEqual(
      unexplained.map((c) => c.model),
      [],
    );
    const corrections = new Set(
      (readYaml(root, "data/corrections.yaml").data as { id: string }[]).map((c) => c.id),
    );
    for (const c of results) {
      if (c.correction) assert.ok(corrections.has(c.correction), c.correction);
      if (c.retired) assert.ok(corrections.has(c.retired), c.retired);
      // A retired claim names a number the model no longer has; one it still has is not retired.
      if (c.retired) assert.ok(!r.derived.has(c.model) && !r.inputs.has(c.model), c.model);
    }
  });

  test(`${id}: input notes are plain text: only content prose fills {id} templates`, () => {
    for (const input of r.inputs.values())
      assert.ok(!/\{[a-z0-9-]+\}/.test(input.note ?? ""), `${input.id} has a template in its note`);
  });

  test(`${id}: every failing check names its problem, and every open problem has a failing check`, () => {
    // A design that fails stays a failing check, tied to a corrections entry and a GitHub issue;
    // an open entry whose check passes would claim a problem the model no longer shows.
    const entries = readYaml(root, "data/corrections.yaml").data as {
      id: string;
      kind: string;
      issue?: number;
    }[];
    const named = new Set<string>();
    for (const c of r.checks.values()) {
      if (c.pass) continue;
      const entry = entries.find((e) => e.id === c.issue);
      assert.ok(entry, `${c.id} fails without a corrections entry`);
      assert.ok(entry?.issue, `${c.issue} has no GitHub issue`);
      named.add(entry?.id ?? "");
    }
    for (const e of entries.filter((x) => x.kind === "open"))
      assert.ok(named.has(e.id), `open problem ${e.id} has no failing check`);
  });

  test(`${id}: every number links to the line that defines it`, () => {
    for (const q of r.inputs.values()) {
      const line = readFileSync(path.join(root, q.file), "utf8").split("\n")[q.line - 1];
      assert.match(line ?? "", new RegExp(`^${q.id}:`), `${q.id} at ${q.file}:${q.line}`);
    }
    for (const [qid, where] of sourceLines(root, r))
      assert.ok(existsSync(path.join(root, where.file)), `${qid}: no ${where.file}`);
  });
}
