# Notes

Fast, private notes app. Vanilla HTML/CSS/JS, zero dependencies.

## Features
- Create, edit, pin, color-label, search and delete notes
- Autosave (or manual save), word counter, JSON backup / restore
- **Settings**: language (EN / ΕΛ), autosave, delete confirmation, sorting, word count, spellcheck, data tools
- **Appearance**: light / dark / system theme, accent color (presets + custom), font family, text size, line spacing, density, corner roundness, list or grid layout, animations toggle, live preview
- Fully responsive (desktop sidebar, mobile bottom tab bar)
- Shortcuts: `Ctrl/Cmd + K` search, `Alt + N` new note, `Ctrl/Cmd + S` save

## Run locally
```bash
npm start
# http://localhost:3000
```

## Deploy
1. Push to GitHub:
   ```bash
   git init && git add . && git commit -m "Notes app"
   git branch -M main
   git remote add origin https://github.com/<you>/notes-app.git
   git push -u origin main
   ```
2. Railway → **New Project → Deploy from GitHub repo** → pick the repo.
3. Railway detects Node, runs `node server.js`, health-checks `/healthz`.
4. Settings → Networking → **Generate Domain**.

## Data
Notes and settings are stored in the browser (`localStorage`). Use Settings → Export backup to move them between devices.
