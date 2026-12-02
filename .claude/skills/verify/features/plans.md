# Plans

One folder per world under `plans/`, each a package of its own, sharing the engine, the figure kits and the site package. The scaffold starts a new one; the Mars stub is its output.

<!-- covers: cli:new-plan, site:mars, export:@phosphoros/venus, export:@phosphoros/venus/*, export:@phosphoros/mars, export:@phosphoros/mars/*, export:@phosphoros/site/* -->

## Sub-features

- plan packages: `@phosphoros/<id>` exports the plan's config (`plan.ts`, `PLAN`), `/model` (`compute`), `/model/*`, `/figures` (`FIGURES`) and `/figures/*`. `packages/engine/test/plans.test.ts` runs the invariants every plan keeps over each folder under `plans/`.
- site package: `@phosphoros/site` holds the shared pages (`routes/`), components, lib and styles. It reaches its plan through the alias `@phosphoros/plan` (`/model`, `/figures`), which each app sets in `next.config.ts` (`turbopack.resolveAlias`) and `tsconfig.json` (`paths`), and Node through `tools/lib/register.ts` (the plan of the working directory, or `PHOSPHOROS_PLAN`). Route files in `plans/<id>/web/app/` re-export a shared page; `dynamicParams` stays in the route file, where Next reads it.
- plan config: `plans/<id>/plan.ts` names the site, domain, Vercel project, port, sections, nav, page list, mark colours and technology places (`Plan` in `packages/site/plan.ts`).
- scaffold: `node tools/new-plan.ts --id ... ` writes a plan that runs, builds and passes every check from four measured facts and their fact sheet, and registers its site in `featuremap.config.json`. Usage at the top of the file and in `plans/README.md`.
- Mars stub: `plans/mars` (Pyroeis), made by the scaffold: nine sourced constants, six derived numbers in `model/world.ts`, the problem page, the `temperatures` figure, three model tests and a site of five pages (home, `/problem`, `/numbers`, `/sources`, not-found) at port 3418. Not deployed.

## How to reach it

- `pnpm calc --plan mars`, `pnpm run docs --plan mars`, `pnpm figures --plan mars`, `pnpm --filter @phosphoros/mars-web build`, `pnpm --filter @phosphoros/mars-web exec next start --port $PORT`.
- `node tools/new-plan.ts` with no arguments prints which are missing.

## How to check it

Static: `pnpm lint` and `pnpm test` cover every plan; `cd plans/mars && pnpm typecheck`; `cd plans/mars/web && pnpm typecheck`.

Runtime:

```sh
pnpm calc --plan mars | tail -6
cd plans/mars && pnpm calc | tail -1; cd -
PHOSPHOROS_BUILD=dev ~/.claude/claude-core/bin/heavy pnpm --filter @phosphoros/mars-web build
pnpm --filter @phosphoros/mars-web exec next start --port $PORT > /tmp/pyroeis-$PORT.log 2>&1 & echo $! > /tmp/pyroeis-$PORT.pid
for p in / /problem /numbers /sources /sitemap.xml; do printf '%s %s\n' "$(curl -s -o /dev/null -w '%{http_code}' localhost:$PORT$p)" "$p"; done
curl -s localhost:$PORT/problem | grep -o 'data-figure="temperatures"\|popoverTarget="q-mars-warming-needed"' | sort -u
curl -s localhost:$PORT/ | grep -o '<title>[^<]*</title>'
```

The scaffold, in a scratch copy so the real plans stay as they are:

```sh
git worktree add /tmp/scaffold-check HEAD && cd /tmp/scaffold-check && pnpm install --offline
bash -c "$(sed -n '/^node tools\/new-plan.ts/,/^  --checked/p' plans/README.md | sed 's/--id mars/--id mars2/')"
pnpm install --offline && pnpm run docs --plan mars2 && pnpm figures --plan mars2 && pnpm calc --plan mars2 | tail -3
node --test plans/mars2/test/*.test.ts && node --test packages/engine/test/*.test.ts
cd - && git worktree remove --force /tmp/scaffold-check
```

Proves it when: the Mars model prints `mars-insolation 586.2 W/m²`, `mars-blackbody-temp 209.8 K` (the fact sheet's black-body temperature) and `mars-warming-needed 74 K`; the folder picks the plan without `--plan`; every path answers 200; the problem page has the figure and the number button; the home title is `Pyroeis: Mars, Earth-like.`; the scaffold copy computes, writes its docs and figure, and passes its own and the every-plan tests.

## Gotchas

- The feature map cannot tell two apps' routes apart (a route id is `page:/...` whatever the app), so only Venus's app routes are mapped. Every other plan's `web/app/**` is in `ignore` in `featuremap.config.json`, and its site is one manual feature, `site:<id>`. The scaffold adds both.
- The shared pages are in `packages/site/routes/`, not `pages/`: a `pages/` folder in a package that lists `next` reads as a Pages Router to the feature map.
- A plan's content files must all exist (an empty list is fine); `data/claims.yaml` is the one that may be missing.
- `pnpm docs` with arguments is npm's own `docs` command: use `pnpm run docs`.
- Commands that load the site's config through the alias (`tools/assets.ts`) bind one plan per process, so with several plans they run one child process per plan.
- The ledger header and a few Venus documents still say `calc/` for the model's folder: the split kept every Venus text as it was.
