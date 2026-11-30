# Figures

Charts and diagrams drawn from the model, rendered live on the site and exported as static SVGs.

<!-- covers: cli:figures, cli:look, export:@phosphoros/figures, export:@phosphoros/figures/*, export:@phosphoros/figures/theme, export:@phosphoros/figures/types, export:@phosphoros/figures/render -->

## Sub-features

- registry: `FIGURES` in `plans/venus/figures/src/index.ts`, filled from `set-charts.ts`, `set-space.ts`, `set-structure.ts` plus `foundry-growth.tsx`, `acid-sweep.tsx` and `aegis-shield.tsx` (16 figures).
- acid-sweep: the Acid Sweep page's figure. Three cross-sections (grind and dust, the Clear Rain, the oceans with the pH gate) over the SO₂, lime and basalt masses to scale. Links to Exhaust, Genesis and Cryo.
- aegis-shield: the Aegis page's figure. The bubble in the solar wind along the Sun-Venus line (bubble, coil and Venus to scale), the grey "?" on whether the shelter reaches Venus, the coil magnified with its hoop tension, structure mass and stored energy from the model, and the Mini-Aegis to switch-on steps. Links to the Veil, the Research Agenda and the Ice Train.
- export: `pnpm figures` (every plan, or `--plan ID`) writes `plans/<id>/figures/svg/<fig>.svg` through `figureSvg` (`packages/figures/src/render.ts`), as `plans/venus/figures/svg/<id>.svg` with the theme stylesheet and a surface, so each SVG follows light or dark on GitHub.
- check: `pnpm figures --check` (`pnpm figures:check`) fails on a missing or stale SVG.
- look: `node tools/look.ts [--plan ID] DIR FIG...` renders each SVG in both themes to PNGs.
- theme: `figureCss()` is the one stylesheet the site (in `packages/site/routes/layout.tsx`) and the SVGs share.

## How to reach it

- `pnpm figures`, `pnpm figures:check`, `node tools/look.ts --plan venus /tmp/look foundry-growth`.
- On the site, every page whose doc has `<!-- figure:ID -->` draws the component, with "The data in words" below it.

## How to check it

Static: `cd packages/figures && pnpm typecheck`; `pnpm lint` runs the figures check.

Runtime:

```sh
pnpm figures && pnpm figures:check; echo "exit $?"
mkdir -p /tmp/look && node tools/look.ts --plan venus /tmp/look foundry-growth acid-sweep aegis-shield && ls /tmp/look
curl -s localhost:$PORT/plan | grep -c 'data-figure='
curl -s localhost:$PORT/technologies/acid | grep -c 'data-figure="acid-sweep"'
curl -s localhost:$PORT/technologies/aegis | grep -c 'data-figure="aegis-shield"'
```

Proves it when: the check says "Figures are current: mars (1), venus (16)." and exits 0; each `-dark.png` and `-light.png` exists and, read as images, shows the drawing with legible, unclipped labels that cross no line; each page carries its `data-figure=` SVG.

## Gotchas

- Node cannot run `.tsx` alone: `tools/lib/register.ts` compiles it with sucrase (`node --import ./tools/lib/register.ts ...`; the scripts do this).
- Colour only through theme classes (`f-<token>`); a hex in a figure breaks the dark or light theme.
- Every number in a figure comes from the model through `show()`; never type one.
- A figure with links passes `links` to `Frame` (it becomes a group named by its title), draws each link with `Link` and everything else inside `Art`, which hides it from assistive technology. Each link must light a visible box on focus in both themes; a link whose only shape is a thin bar needs a box round its whole row.
- Numbers come out of `packages/engine/src/format.ts` joined with no-break spaces (U+00A0), so "7.8 × 10²⁷ J" never splits. Type a plain space next to a unit in a figure and it can split again.
- No line may run through a label. Move the label first: `clearOf` (`charts-kit.tsx`) puts a value label past a vertical reference line it would straddle, and `wrap` (`kit.tsx`) breaks a long note into lines. Use a halo only where no clear spot exists, and on a tinted region pass `wash` to `Lines` (`space-kit.tsx`) so the halo takes the tint rather than showing as a pale box. Today two labels rely on a halo: "Venus / at arrival" in `ice-orbits` and "margin, 7,100 km" in `veil-geometry`.
- A span too short to see (Genesis seeding on the deadline, a 13-day build) is drawn at least 6 px wide and dated in words, in the static Gantt, `foundry-growth` and the site's interactive Gantt alike.
