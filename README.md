# Phosphoros

**Venus, Earth-like, by 2036.** A complete, open engineering plan to make Venus Earth-like in ten
years by inventing the technology it needs, with every number computed from open data and the
physics checked on every change.

Read it at **[phosphoros.space](https://phosphoros.space)**, or here on GitHub, starting with
[the plan in one page](plans/venus/docs/README.md).

This repository holds one engine and one folder per world. Phosphoros, the Venus plan, is in
[`plans/venus/`](plans/venus/). [`plans/mars/`](plans/mars/) is the start of Pyroeis, a plan for
Mars: so far only how far Mars is from Earth-like today. [`plans/README.md`](plans/README.md) says
how a plan is built and how to start another.

## What makes it different

- **Every number is reproducible.** Nothing is typed by hand. Inputs live in
  [`data/`](plans/venus/data/), the model in [`model/`](plans/venus/model/) derives everything else,
  and the [ledger](plans/venus/docs/numbers.md) lists every number with its formula, its inputs and
  the line that defines it.
- **The physics is checked, not assumed.** Energy must be conserved, the second law must hold,
  everything that hovers must be held by something, and no machine may be asked for more than it can
  give. The model checks all of it on every change. Where a design fails a check, the failure is
  published with an open issue, not hidden.
- **Real and invented are never mixed up.** Every input is marked as physics, precedent, invented
  or a design choice, and the site shows the mark on every number.
- **Anyone can fork it.** Change an assumption in the [Explorer](https://phosphoros.space/explore)
  or in [`data/assumptions.yaml`](plans/venus/data/assumptions.yaml) and watch every consequence
  move.

## Rerun the numbers

You need Node 24 and pnpm 10.

```sh
pnpm install
pnpm calc                                   # every derived number, then the physics checks
pnpm calc --only veil-distance              # one number: value, formula, inputs, where it is defined
pnpm calc --set foundry-doubling-days=70    # change an assumption and see what follows
pnpm calc --claims                          # the version 2 brief's numbers against the model
pnpm test                                   # every plan's invariants, the engine's and the sites'
pnpm dev                                    # the site, at http://localhost:3417
pnpm calc --plan mars                       # another plan's model (inside plans/mars, no --plan)
```

## The repository

| Path | What it holds |
| --- | --- |
| [`plans/venus/`](plans/venus/) | Phosphoros: its config ([`plan.ts`](plans/venus/plan.ts)), [`data/`](plans/venus/data/), [`model/`](plans/venus/model/) (one module per system, a day-by-day simulation and the physics checks), [`docs/`](plans/venus/docs/) (one document per page), [`figures/`](plans/venus/figures/) and its site, [`web/`](plans/venus/web/) |
| [`plans/mars/`](plans/mars/) | Pyroeis, the Mars plan, as the scaffold made it |
| [`packages/engine/`](packages/engine/) | What every plan's model is built on: the registry, units and formatting, dates, content checks, physics helpers and the `pnpm calc` CLI |
| [`packages/figures/`](packages/figures/) | The figure kits and the SVG renderer every plan's figures use |
| [`packages/site/`](packages/site/) | The site every plan is published with, driven by the plan's `plan.ts` |
| [`tools/`](tools/) | Docs sync, style checks, figure export, share cards, the new-plan scaffold and deploy, for every plan |

## Contribute

Challenge a number, propose an invention or add a source: see [CONTRIBUTING.md](CONTRIBUTING.md).
Every accepted change to a published number goes in the corrections log, with credit. What changed
in each version is in [CHANGELOG.md](plans/venus/CHANGELOG.md).

## Licence

Code is MIT; text, data and figures are CC BY 4.0. See [LICENSE](LICENSE).
