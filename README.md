# Vanshaj Singh Bhadauria: Portfolio

A static portfolio site (HTML, CSS, vanilla JS; no build step) hosted on Vercel.

## Edit your content
Everything personal is in [`js/data.js`](js/data.js):

| Field | What it does |
|---|---|
| `email` | Public email shown on the site and used by the contact form fallback |
| `linkedin` | Your LinkedIn URL (adds icons and a contact card) |
| `formspreeId` | Free form backend. Create a form at https://formspree.io and paste its ID |
| `resume` | Put your PDF at `assets/resume.pdf` and set this to `"assets/resume.pdf"` |
| `projects` | Featured project cards (`category`: `data`, `analytics`, `ml` or `web`; optional `demo` URL) |
| `skills`, `about`, `timeline`, `experience`, `education` | The matching sections |

The "All public repositories" list, language breakdown and repo count load live from the GitHub API.

## Run locally
```
npx serve .
```

## Deploy
```
npx vercel --prod
```
Or connect this GitHub repo in the Vercel dashboard so every `git push` redeploys automatically.

## Signature features (js/features.js)
- **Query me:** an in-browser SQL console over the portfolio data (`projects`, `skills`, `experience`, `education`, `contact`). Supports SELECT / WHERE (=, !=, <, >, LIKE, IN, AND, OR, NOT) / GROUP BY / ORDER BY / LIMIT / COUNT(*), SHOW TABLES, DESCRIBE. Ctrl+K jumps to it. Hidden command: `HIRE vanshaj;`
- **Skill galaxy:** draggable 3D sphere of every skill in `skills`; clicking a skill runs a query for it.
- **Decoding headings:** section titles resolve from random glyphs when scrolled into view.
- **30-second view:** floating button that opens a one-screen recruiter summary with a 30-second timer.

All of them respect "reduce motion" settings.

## Alternate designs (for comparison)

Three extra designs read the same `js/data.js`, so editing content there updates every version:

| URL | Design | Files |
| --- | --- | --- |
| `/os` | Portfolio OS: draggable windows, dock, project Finder, a terminal that runs the SQL engine | `os/` |
| `/glass` | Spatial Glass: frosted panels over a blurred photo, 3D tilt | `glass/` |
| `/cinematic` | Cinematic: title sequence, chapters, scroll-lit story, film-strip timeline | `cinematic/` |
| `/compare` | All four side by side | `compare/` |

`js/variants.js` holds the shared helpers (asset paths, contact form, the "Designs" switcher). These pages are marked `noindex`. To retire a design, delete its folder.

