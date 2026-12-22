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
| `skills`, `about`, `timeline`, `stats` | The matching sections |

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
