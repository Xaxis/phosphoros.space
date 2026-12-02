# Plans

One folder per world. Each plan has its own data, model, documents, figures and site, and shares
the engine, the figure kits and the site's pages and components in [`packages/`](../packages/).

| Plan | World | Site | State |
| --- | --- | --- | --- |
| [`venus/`](venus/) | Venus | [phosphoros.space](https://phosphoros.space) | Phosphoros, the complete plan |
| [`mars/`](mars/) | Mars | pyroeis.space, not deployed | Pyroeis, as the scaffold made it: the problem in numbers |

## What a plan holds

| Path | What it is |
| --- | --- |
| `plan.ts` | `PLAN`: the name, the world, the domain and Vercel project, the pages, the header and the mark's colours. The site, the tools and the deploy read it (the type is `Plan` in [`packages/site/plan.ts`](../packages/site/plan.ts)). |
| `data/constants.yaml` | Measured facts and established physics, each with a source and a basis |
| `data/assumptions.yaml` | The plan's choices; one with a `range:` is a slider in the Explorer |
| `data/sources.yaml` | Every source the plan cites, with the date its link was last checked |
| `data/*.yaml` | Content: technologies, timeline, experiments, risks, missions, literature, corrections, the world against Earth. Every file must exist; an empty list is fine. `claims.yaml` is optional. |
| `model/index.ts` | `compute(inputs)`: every derived number, series and check, from the inputs alone |
| `docs/` | One Markdown document per page. `README.md` is the home page, the rest are the sections `plan.ts` lists; `numbers.md` and `sources.md` are generated. |
| `figures/src/index.ts` | `FIGURES`: every figure, drawn with the kits in `@phosphoros/figures`; `figures/svg/` holds the static copies |
| `test/` | The plan's own invariants. The ones every plan keeps (every input is used, every reference resolves, every failing check names its problem) run over every plan from [`packages/engine/test/`](../packages/engine/test/). |
| `tools.ts` | Optional: tables only this plan's documents use (`TABLES`), and the Explorer's what-if scenarios (`scenarios`) |
| `checks/` | Optional: browser checks for what only this plan's site draws (Venus: the journey hero, the Explorer) |
| `web/` | The site: a Next.js app whose route files re-export the shared pages in `@phosphoros/site/routes`, plus what the plan draws its own way (Venus: the Explorer's kit, and the scene of the home page's 3D journey). Its `next.config.ts` and `tsconfig.json` point the alias `@phosphoros/plan` at this folder. |
| `web/journey/scene.ts` | Optional: the 3D journey's scene, for a plan whose site shows one: its world, the camera's script and what the reader can follow (a `Scene`, in [`packages/site/journey/types.ts`](../packages/site/journey/types.ts)). The app aliases it as `@phosphoros/plan/scene`; the engine, the hero, the full-screen dialog and the Explorer's panel are shared, and `plan.ts` gives the journey's words (`journey`). |

Inside a plan, paths are relative to its folder: a number's `file` is `data/constants.yaml`, a
module is `model/ice.ts`, and the site turns them into links to `plans/<id>/...` on GitHub.

## Conventions the shared code relies on

- The model registers each module's numbers under its path: `r.in("model/<file>.ts")`.
- The Explorer, and the margins and what-if tables in the documents, read the ids `deadline` (an
  assumption, a date) and `traj-earth-like` (the date the model says the world is Earth-like). A
  plan with an Explorer defines both.
- The documents' `baseline` and `finish` tables read `data/world.yaml`, and the `finish` table's last
  column is headed by the year of `deadline`.
- A technology page links each experiment that proves it to `/research#<id>`, or to the heading its
  `anchor` names (Venus's cloud-life gate has a section of its own), so a plan with technologies
  explains its experiments on a `research` page.
- Number templates in data prose are `{id}`; numbers in documents are ledger links,
  `[text](numbers.md#id)`, and `pnpm run docs` writes the text.

## Known next steps

- **Shared constants.** Every plan carries its own copy of the universal constants (the Stefan-
  Boltzmann constant, the Sun's luminosity, the astronomical unit and the rest) in its
  `data/constants.yaml`, each with its source. One shared file would keep them in step. Moving
  Venus's copies there changes the file each input is defined in, which regroups its ledger
  (`numbers.md` groups inputs by file) and its assumptions table, so it waits for a change that can
  show that move as a correction.
- **One epoch.** Every plan counts days from 2027-01-01 (`EPOCH_MS` in the engine). A plan that
  starts later still works, with larger day numbers; a per-plan epoch would have to be threaded
  through every pure function that dates something.

- **The site's look.** The shared stylesheet (`packages/site/styles/globals.css`) still wears
  Venus: its still planet in the hero, the journey's chapter colours (`[data-chapter]`) and the hot
  and temperate colour pair. A second plan's site shows them until the site takes its colours from
  `plan.ts`, the way it takes the mark's.

## Commands

Every command acts on the plan whose folder it runs in; from the root, `--plan <id>` names one.
With neither, `pnpm calc` runs the default plan (Venus), and `pnpm run docs`, `pnpm figures`,
`pnpm assets`, `pnpm lint`, `pnpm test` and `pnpm build` run every plan.

```sh
pnpm calc --plan mars                     # one plan's numbers and checks
pnpm run docs --plan mars                 # its docs/ and data/outputs.json
pnpm figures --plan mars                  # its figures/svg/
~/.claude/claude-core/bin/heavy pnpm assets --plan mars   # its share cards and icons (a browser)
pnpm --filter @phosphoros/mars-web dev    # its site
tools/deploy.sh --plan venus              # deploy one plan's site
```

## Starting a plan

[`tools/new-plan.ts`](../tools/new-plan.ts) writes a plan that runs, builds and passes every check,
from four measured facts about the world and the fact sheet they come from. Its first model is the
one every plan starts from: the sunlight the world gets, the temperature it would have with no air,
the warming its air adds, and how far its temperature and pressure are from Earth's. Pyroeis was
made with:

```sh
node tools/new-plan.ts --id mars --name Pyroeis --world Mars --domain pyroeis.space \
  --tagline "Mars, Earth-like." \
  --description "The start of an open plan to make Mars Earth-like, built on the same engine as Phosphoros. It begins where every plan begins: how far Mars is from Earth-like today, with every number computed from open data." \
  --mark "#ffe7d1,#e2734a,#93321d" \
  --orbit 227.956e9 --albedo 0.250 --temp 214 --pressure 636 \
  --source nasa-mars-factsheet --source-title "Mars Fact Sheet" \
  --source-authors "Williams, D. R. (NASA Goddard Space Flight Center, NSSDCA)" \
  --source-year 2025 --source-url https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html \
  --checked 2026-11-30
```

Then:

```sh
pnpm install
pnpm run docs --plan mars && pnpm figures --plan mars
~/.claude/claude-core/bin/heavy pnpm assets --plan mars
pnpm lint && pnpm test && pnpm --filter @phosphoros/mars-web build
```

From there the plan grows the way Phosphoros did: add measured facts with sources to
`data/constants.yaml`, the plan's choices to `data/assumptions.yaml`, a module per system to
`model/`, a document per section to `docs/` (and its entry in `plan.ts`), and technologies with
their pages under `docs/technologies/` (add `app/technologies/` routes to the site, as Venus has).
