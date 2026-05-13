# Layer Nine — Landing Page

Static one-page site. No build step.

## Local preview
Just open `index.html` in a browser, or serve it:
```
npx serve .
```

## Deploy to Vercel

**Option A — drag & drop**
1. Go to https://vercel.com → New Project
2. Drag this folder onto the import area
3. Click Deploy

**Option B — CLI**
```
npm i -g vercel
vercel
```

**Option C — GitHub**
1. Push this folder to a new GitHub repo
2. On Vercel: Add New → Project → Import the repo
3. Framework preset: Other · Build command: (empty) · Output: `./`
4. Deploy

## Files
- `index.html` — the page
- `styles.css` — all styling
- `app.js` — scroll/nav/tweaks logic
- `vercel.json` — clean URLs config
