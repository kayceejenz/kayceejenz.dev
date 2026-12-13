# Precious Okolo · Portfolio

The portfolio redesign is a Vite multi-page site. Shared navigation and footer are rendered from React/TypeScript components at build time. Project pages ship as ordinary HTML, so direct URLs work without a client router or a server-side React runtime.

## Run it locally

```sh
npm ci
npm run dev
```

Use `npm run format` to format the source. Run `npm test` to check formatting and types, build the site, and verify the generated pages. Use `npm run preview` to check the production build locally.

## Where to make changes

- `site/index.html`, `site/work/`, `site/about/`, `site/projects/`: page content and routes.
- `src/build/site-layout.tsx`: shared header, navigation, and footer.
- `site/styles/`: shared styles, homepage styles, and the external-link fallback.
- `site/scripts/`: work filters, video player, profile cards, and external links.
- `public/assets/`: unbundled portfolio images.

Deploy the generated `dist/` directory at the origin root. No catch-all rewrite is needed; each route has its own `index.html`.
