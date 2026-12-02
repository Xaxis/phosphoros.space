# Metadata

What browsers, crawlers and share cards fetch: manifest, robots, sitemap, icons and the share image.

<!-- covers: api:GET /manifest.webmanifest, api:GET /robots.txt, api:GET /sitemap.xml, cli:assets -->

## Sub-features

- manifest: `/manifest.webmanifest` (`packages/site/routes/manifest.ts`).
- robots: `/robots.txt` pointing to the sitemap.
- sitemap: `/sitemap.xml` listing every page; `tools/deploy.sh` fetches each one live.
- icons: `/icon.svg` (`plans/venus/web/app/icon.svg`), `/favicon.ico` and `/apple-icon.png`.
- share card: `/opengraph-image.png`, rendered from `plans/venus/web/og.html` with its numbers filled from the model.
- assets: `tools/assets.ts` re-renders a plan's share cards, touch icon and favicon in Chromium (`--plan ID`, else every plan, one process each); `--check` compares `web/public/og/cards.json`.

## How to reach it

- `curl localhost:$PORT/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml`, `/icon.svg`, `/favicon.ico`.
- `~/.claude/claude-core/bin/heavy pnpm assets --plan venus` after changing `plans/venus/web/og.html`, `plans/venus/web/app/icon.svg` or a number on the card.

## How to check it

Static: `pnpm build` lists the metadata routes.

Runtime:

```sh
curl -s localhost:$PORT/sitemap.xml | grep -c '<loc>'
curl -s localhost:$PORT/robots.txt
curl -sI localhost:$PORT/icon.svg | grep -i content-type
~/.claude/claude-core/bin/heavy pnpm assets --plan venus
```

Proves it when: the sitemap has one `<loc>` per page (26: the home page, 9 sections, the Explorer, numbers, sources, the technologies index and 12 technologies; not-found and metadata routes are left out); robots names the sitemap; the icon is `image/svg+xml`; assets prints `{"ok":true,...}` and the PNG, read as an image, shows the headline and four numbers without overlap.

## Gotchas

- The share card loads its fonts from Google Fonts while rendering; offline it falls back to system fonts.
- After re-rendering the card, commit the PNGs: the site serves the committed files.
