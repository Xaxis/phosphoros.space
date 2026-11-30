# Phosphoros

A speculative engineering plan to make Venus Earth-like between 2027 and 2036, published at
phosphoros.space. The repository is the source of truth; the site renders it. It holds one engine
and one folder per world: Venus in `plans/venus/`, the Mars stub (Pyroeis) in `plans/mars/`.
`plans/README.md` says what a plan holds and how to start one.

## Rules that are easy to break

- **Every number comes from the model.** In each plan (`plans/<id>/`), inputs live in
  `data/constants.yaml` (measured) and `data/assumptions.yaml` (chosen). Everything else is computed
  in `model/`. Docs cite a number as a ledger link, `[any text](numbers.md#id)` (dates:
  `numbers.md?date=day#id`), and `pnpm docs` rewrites the link text to the model's value. Data prose
  uses `{id}` templates. Never type a model number by hand; `node tools/style.ts` catches most
  attempts.
- **No em dashes**, anywhere: docs, data, code comments, commit messages, issues.
- **Physics is never bent to make the plan work.** If the model shows a design fails, keep it as a
  failing check (`r.c(...)` with `issue:`), add an `open` entry to `data/corrections.yaml`, and open
  a GitHub issue. Some checks fail on purpose: `pnpm calc | grep FAIL` lists them, and a test
  fails if one has no issue or an `open` entry has no failing check. Prose cites the count as
  `numbers.md#checks-failing`.
- **A changed published number is a correction.** Record it in `data/corrections.yaml` with its
  `before` values and the reason, so the About page and CHANGELOG show it.
- **Every number shows its basis**: physics, precedent, invented or design choice. Set `basis` on
  each quantity and keep it honest.

## Commands

A command acts on the plan whose folder it runs in, or on `--plan <id>`. Without either, `pnpm calc`
runs Venus and the rest run every plan.

```sh
pnpm calc                     # run the model; lists every check
pnpm calc --only <id>         # one number: value, formula, inputs
pnpm calc --set id=value      # a variant
pnpm run docs                 # sync docs/ and data/outputs.json from the model
pnpm figures                  # render figures/svg/ from figures/src/
pnpm lint                     # biome, types, docs check, figures check, cards check, style
pnpm test
pnpm build                    # every plan's site, static (Venus: 35 pages)
node tools/look.ts --plan venus DIR id...  # PNGs of figures in both themes, for review
node tools/new-plan.ts ...    # start a plan (plans/README.md)
tools/deploy.sh --plan venus  # production deploy of HEAD, then proves it live
```

After changing data or the model, run `pnpm docs` and `pnpm figures` before `pnpm lint`; the
checks fail when docs or SVGs are stale.

## Layout

`packages/engine/` the registry, formatting, dates, content checks, physics and `pnpm calc`
(browser-safe index; `load.ts` and `plans.ts` are Node only), `packages/figures/` the figure kits and
renderer, `packages/site/` the shared Next.js pages, components, styles and the 3D journey's engine,
driven by the plan's `plan.ts` through the alias `@phosphoros/plan`. Each `plans/<id>/` holds `plan.ts`, `data/` inputs and
content, `model/`, `docs/` the Markdown the site renders, `figures/` (Venus: 16 figures as React SVG,
shared by the site and `figures/svg/`), `test/` and `web/`, the plan's Next.js app (Venus's carries
the journey's scene, `web/journey/`, and the Explorer's kit). `tools/` sync, style, figures, assets, the scaffold and
deploy, for every plan.

`.claude/skills/verify/` says how to launch, drive and prove each feature.

## Deploy

Venus is the Vercel project `phosphoros` in the `xaxis-projects` team; each plan's `plan.ts` names its
project and domain. `tools/deploy.sh --plan <id>` uploads a git archive of HEAD (uncommitted work is
not deployed), sets the project's root directory to `plans/<id>/web`, waits for it, checks headers,
assets and every sitemap page, and reports the DNS records still missing. `VERCEL_TOKEN` is in
`.env`, never on a command line. Pyroeis is not deployed.
