---
name: verify
description: Verify Phosphoros (the engine in packages/engine, the Venus plan in plans/venus with its model, docs, figures and the Next.js static site at phosphoros.space, the shared site in packages/site, the Mars stub in plans/mars, and the new-plan scaffold). Has the feature map of where every page, metadata route, CLI tool and package export lives, how to launch and health-check the site, and a proven recipe for checking each feature. Use to prove a change in this repo works, to find where a feature lives, or to see what a change could break.
---

# Verify Phosphoros

`FM=~/.claude/claude-core/bin/featuremap`

- **Where does a feature live?** Look it up in `features.json` (`id`, `entry`, `reach`,
  `tests`), then read `features/<area>.md` for its recipe.
- **What did my change touch?** `$FM affected` (add `--since <base>` on a branch).
  Every feature it lists is in scope. A change to `plans/venus/data/` or `plans/venus/model/` reaches
  every Venus page: the whole site is rendered from the model. A change to `packages/` reaches every
  plan: prove Venus, and build Mars ([plans](features/plans.md)).
- **Paths:** the Venus plan lives in `plans/venus/`; inside it, `data/`, `docs/`, `model/`,
  `figures/` and `web/` are the plan's. Commands act on the plan whose folder they run in, or on
  `--plan ID`; from the root `pnpm calc` runs Venus and the rest run every plan.
- **Keeping it current:** when you add, rename, move or remove a feature, run
  `$FM generate --write`, update the matching `features/<area>.md`, and confirm
  `$FM check` exits 0. Commit this with the feature change.

## Static checks

| Check | Command | Proves | Baseline |
|---|---|---|---|
| lint | `pnpm lint` | Biome, every package's types, every plan's docs in sync with its model, figures/svg and share cards current, the ozone model's spectrum table current, no em dashes or hand-typed quantities | passes, about 40 s |
| test | `pnpm test` | every plan's invariants (packages/engine/test/plans.test.ts: every input used, content refs resolve, claims explained, failing checks named), the Venus model's (plans/venus/test/model.test.ts: energy closes, variants break the deadline), the Venus site's (links, sliders, journey) and the Mars model's | passes, about 2 s |
| build | `pnpm build` (run as `~/.claude/claude-core/bin/heavy pnpm build`) | every plan's pages prerender from its docs/ and model | passes, Venus 35 static routes, 1 to 3 min plus queue |
| typecheck:engine | `cd packages/engine && pnpm typecheck` | engine types | passes |
| typecheck:figures | `cd packages/figures && pnpm typecheck` | figure kit types | passes |
| typecheck:venus | `cd plans/venus && pnpm typecheck` | the Venus model, figures, tests and checks | passes |
| typecheck:venus-web | `cd plans/venus/web && pnpm typecheck` | the Venus site with the shared site package, and route types | passes |

Known pre-existing failures: none in the checks. Some physics checks fail on purpose and are
reported, not hidden: today only `veil-v2-hovers` (version 2's statite cannot hover). Version 4
closed the five open problems version 3 ended with by retiring the Braking Ring and pumping the
Exhaust's tiles with light. A failing check must name its `issue`, and the test "every failing check
names its problem" fails if one does not, or if an `open` corrections entry has no failing check. The schedule checks
(`frost-before-sealing`, `genesis-by-deadline`, `earth-like-by-deadline`) pass with the design point
in `plans/venus/data/assumptions.yaml`; `plans/venus/data/margins.json` says how far any input can move before they fail.
`checks-failing` in the ledger counts the failures, and the docs cite that count. `pnpm calc` lists
them; they do not fail a command.

## Launch

```sh
PORT=$(python3 -c "import json;print(json.load(open('.wt.json'))['port'])" 2>/dev/null || echo 3417)
pnpm --filter @phosphoros/venus-web exec next dev --port $PORT > /tmp/phosphoros-$PORT.log 2>&1 & echo $! > /tmp/phosphoros-$PORT.pid
```

Ready when: `curl -sf localhost:$PORT/ >/dev/null` succeeds (first compile takes a few seconds).
Needs: Node 24 and `pnpm install`. No secrets: the site is static and reads `plans/venus/data/` and `plans/venus/docs/`. Another plan's site: `pnpm --filter @phosphoros/<id>-web exec next dev --port $PORT`.

For the production build exactly as deployed:

```sh
PHOSPHOROS_BUILD=$(git rev-parse --short=7 HEAD) ~/.claude/claude-core/bin/heavy pnpm build
pnpm --filter @phosphoros/venus-web exec next start --port $PORT > /tmp/phosphoros-$PORT.log 2>&1 & echo $! > /tmp/phosphoros-$PORT.pid
```

## Doctor

```sh
curl -s localhost:$PORT/ | grep -o 'name="phosphoros-build" content="[^"]*"'
```

Prints `content="dev"` under `next dev`, or the short SHA you built. Anything else, or nothing,
means the port is not this run's server. Run it before the first drive, and again after any failure.

## Drive

- **Pages:** fetch the route and read the rendered text (`curl -s localhost:$PORT/plan`), or load
  it in Chromium with `playwright-core` (launch with `--use-angle=swiftshader`, see
  `tools/lib/chromium.ts`). Numbers are `<button class="num ...">` elements; clicking one opens
  its card (a popover `#q-<id>`).
- **CLI:** run the command and read stdout, stderr and the exit code.
- **Figures:** `pnpm figures`, then `node tools/look.ts --plan venus <dir> <id>...` and look at both PNGs.
- **Live site:** `tools/deploy.sh --plan venus --check` proves the production domain serves HEAD.

## Evidence

- Record the command and its decisive output: status plus body, the rendered text, the
  exit code, or the image you looked at.
- Capture both the action and the resulting state; check side effects through a
  second, read-only view (after `pnpm run docs`, `pnpm run docs:check` is current).
- If a path is unreachable, name the missing precondition and prove the nearest
  real path. Never report it as verified.

## Cleanup

`kill $(cat /tmp/phosphoros-$PORT.pid)`. Kill only what this run started: other sessions'
servers run on this machine. Keep evidence files outside anything you delete.
