# bestnote

Notes app with **accounts (sign up / log in), cross-device sync, Settings and Appearance**.
Node.js, vanilla JS front end, zero dependencies. Data in a JSON file on a Railway Volume.

## Features
- Sign up, log in, log out, delete account. Passwords hashed with scrypt, sessions in the database (HttpOnly, SameSite=Lax cookie), login/signup rate limiting
- Notes sync per account across devices (last edit wins). Guest mode works offline-only
- Pin, color-label, search, autosave, word count, JSON backup/restore
- Settings: language (EN / ΕΛ), autosave, sorting, spellcheck and more. Synced with your account
- Appearance: theme, accent color, font, text size, spacing, density, roundness, layout, animations

## Run locally
```bash
npm start          # http://localhost:3000, data in ./data/db.json
```

## Deploy on Railway (no database needed)
1. Railway → your project → the `bestnote` service is already connected to this repo.
2. Service → **Settings → Volumes → + Add Volume**, mount path `/data`.
   Railway then sets `RAILWAY_VOLUME_MOUNT_PATH` automatically and the app stores everything there.
3. Settings → Networking → **Generate Domain**.

Without the Volume, accounts and notes are wiped on every deploy (the app logs a warning).
One instance only: do not scale to multiple replicas (a Volume attaches to one).

## Environment variables (all optional)
| Name | Purpose |
|---|---|
| `PORT` | Set by Railway |
| `DATA_DIR` | Override where `db.json` lives |

## Backups
Download `/data/db.json` from the Volume (Railway shell or volume backups). Users can also export their own notes from Settings.

## API
`POST /api/signup` · `POST /api/login` · `POST /api/logout` · `GET /api/me` · `PUT /api/settings` ·
`GET /api/notes` · `PUT|DELETE /api/notes/:id` · `POST /api/sync` · `DELETE /api/account`
