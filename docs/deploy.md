# Deployment Guide — System Design Canvas

**System Design Canvas** v1.0.0 is a 100% static client-side application built with Vite + React + TypeScript. It requires **no backend server, no database, no API keys, and zero environment variables** in production.

---

## 1. Build Prerequisites & Output

- **Node.js:** `20+` (verified with `npm`)
- **Build command (from repository root):**

```bash
npm run build
```

*(Equivalent to `npm --prefix frontend run build`, which runs `tsc -b && vite build`.)*

- **Output directory:** `frontend/dist/`
- **Asset path configuration:** `frontend/vite.config.ts` sets `base: './'`, so all JavaScript, CSS, and favicon assets use relative paths. This ensures the site works both at a root domain (`https://example.com/`) and under a repository subpath (`https://user.github.io/repo/`).
- **Environment variables required:** **None** (`0` required variables, `0` secrets).
- **Routing note:** v1 has a single entry point (`index.html`) and uses no server-dependent URL path routing, so direct page refreshes work on any static host.

### Local Production Preview Check

Before uploading to any host, verify the production bundle locally:

```bash
npm run preview
```

Open the printed local URL (typically `http://localhost:4173`) and confirm the canvas loads with zero console errors.

---

## 2. Publish to Static Hosts

Choose any one of the four static hosts below.

### Option A: Cloudflare Pages

#### Via Dashboard (Git integration)
1. Push your repository to GitHub or GitLab.
2. Open **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Select your repository and configure the build settings:
   - **Framework preset:** `None` (or `Vite`)
   - **Root directory:** `frontend` *(or leave empty and use `npm run build` with output `frontend/dist`)*
   - **Build command:** `npm run build` (if Root directory is `frontend`) **or** `npm run build` from repo root
   - **Build output directory:** `dist` (if Root directory is `frontend`) **or** `frontend/dist` (if Root directory is repo root)
   - **Environment variables:** None required (optional: `NODE_VERSION = 20`)
4. Click **Save and Deploy**.

#### Via Wrangler CLI (Direct upload, no Git build step needed)
```bash
npm run build
npx wrangler pages deploy frontend/dist --project-name=system-design-canvas
```

---

### Option B: Vercel

#### Via Vercel CLI
```bash
npm run build
npx vercel --prod frontend/dist
```
When prompted, accept defaults for a static site (no build override needed when deploying `frontend/dist` directly).

#### Via Vercel Dashboard (Git integration)
1. Import the repository in **Vercel → Add New Project**.
2. Configure **Project Settings**:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Environment Variables:** None
3. Click **Deploy**.

---

### Option C: Netlify

#### Via Netlify CLI
```bash
npm run build
npx netlify-cli deploy --prod --dir=frontend/dist
```

#### Via Netlify Dashboard (Git integration or Drag-and-Drop)
- **Drag-and-drop:** Run `npm run build`, then drag `frontend/dist/` into **Netlify → Sites → Deploy manually**.
- **Git integration:**
  - **Base directory:** `frontend`
  - **Build command:** `npm run build`
  - **Publish directory:** `dist`
  - **Environment variables:** None

---

### Option D: GitHub Pages

Because `frontend/vite.config.ts` sets `base: './'`, the app works cleanly on `https://<username>.github.io/<repo-name>/` with no extra path config.

1. In your GitHub repository, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
2. Add `.github/workflows/deploy-pages.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: "npm"
          cache-dependency-path: frontend/package-lock.json
      - run: npm --prefix frontend ci
      - run: npm --prefix frontend run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: frontend/dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

3. Commit and push to `main`. GitHub Actions will build `frontend/dist` and publish it over HTTPS.

---

## 3. Post-Deploy Verification Checklist (HTTPS & Incognito)

Run through this checklist on your live URL before sharing or recording:

- [ ] **HTTPS active:** Confirm the URL starts with `https://` and shows a valid browser certificate with no mixed-content warnings.
- [ ] **Private / Incognito load:** Open the live URL in an incognito/private window to verify zero reliance on local cache or developer storage.
- [ ] **Assets & refresh:** Confirm fonts, icons, styles, and grid render cleanly, then press `F5` / refresh directly on the page to confirm zero `404` responses.
- [ ] **Local persistence:** Move a node or edit a title, wait for `Saved`, refresh the page, and confirm the change persists in `localStorage`.
- [ ] **Export & import round-trip:** Export `.json`, export `.svg` and `.png`, then import the `.json` file back in and confirm nodes, edges, notes, and visual style match.
- [ ] **Zero console errors:** Open browser DevTools (`Console` and `Network` tabs) and verify no uncaught runtime errors or failed asset requests.

---

## 4. Rollback & Redeploy Steps

Because deployment is purely static files (`frontend/dist`), rollbacks are fast and stateless:

- **Cloudflare Pages:** Open **Deployments** in your Pages project → click `...` on the previous working deployment → **Rollback to this deployment**.
- **Vercel:** Open **Deployments** → select the previous known-good deployment → **Promote to Production**.
- **Netlify:** Open **Deploys** → click the previous working deploy → **Publish deploy**.
- **GitHub Pages:** Revert the commit on `main` (`git revert <sha> && git push`) or re-run the **Deploy to GitHub Pages** workflow from a known-good tag/commit.

### Release Record Template

| Release Version | Date | Host | Live URL | Verified By |
| :--- | :--- | :--- | :--- | :--- |
| `v1.0.0` | `YYYY-MM-DD` | *(e.g., Cloudflare Pages)* | *(paste published HTTPS URL)* | *(your name)* |
