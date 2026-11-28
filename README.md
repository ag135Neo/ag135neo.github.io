# Abhinav Gupta's academic homepage

A single static page with academic content in `index.html`, local fonts and styles in `src/styles/site.css`, and a progressive canvas enhancement for the decorative spin lattice.

## Preview and build

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5190
npm run build
```

The dev URL is http://127.0.0.1:5190/. The production build is in `dist/`. Use `npm run preview` to serve that build locally.

All academic content and in-page links work directly in HTML. The lattice uses a static WebP on narrow screens and for visitors who prefer reduced motion. On wider screens the canvas enhancement loads after the page becomes visible.

## Update and publish

Follow [the content guide](CONTENT_GUIDE.md) to edit the page, add assets, or replace the CV. The workflow in `.github/workflows/deploy.yml` builds and deploys the `main` branch to GitHub Pages using the **GitHub Actions** source in **Settings → Pages**.
