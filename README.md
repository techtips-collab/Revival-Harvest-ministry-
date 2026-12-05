# Revival Harvest Ministry – Church Management System

गढवा-५, सुतैया, दाङ, नेपाल

**Developer:** Gobinda Sunar

<img src="developer.jpg" alt="Gobinda Sunar" width="160">

## Features
- Multiple church branches (address, pastor, contact)
- Separate offering and expense records per branch, with CSV and print reports
- Admin and branch login
- Live fellowship links (Zoom, Meet, YouTube, Facebook)
- Bible articles, notices and events
- Members, committee, attendance and certificates
- Contact by phone, WhatsApp, SMS and message form

## Files
| File | Purpose |
|---|---|
| `index.html` | Web app |
| `Code.gs` | Google Apps Script backend (Google Sheets) |
| `firebase-config.js` | Firebase settings |
| `firestore.rules` | Firestore security rules |
| `developer.jpg` | Developer photo (add this file) |
| `profile.jpg` | Banner photo (optional) |

## Setup option A: Firebase
1. Create a Firebase project; enable Authentication → Email/Password.
2. Create a Firestore database (production mode).
3. Paste `firestore.rules` into Firestore → Rules → Publish.
4. Add the admin user in Authentication → Users and copy its UID.
5. In Firestore create collection `users`, document ID = that UID, string field `role` = `admin`.
6. Register a Web app and put its config in `firebase-config.js`.
7. In Authentication → Settings → Authorized domains add your `USERNAME.github.io`.
8. Branches: add a user in Authentication, then paste its UID into the branch form in the app.

## Setup option B: Google Sheets
1. Create a Google Sheet and paste `Code.gs` into Extensions → Apps Script.
2. Add `ADMIN_PASSWORD` in Project Settings → Script properties.
3. Deploy as Web app (Execute as: Me, Who has access: Anyone).
4. Put the `/exec` URL in `API_URL` inside `index.html`.
5. Enable GitHub Pages: Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

With neither Firebase nor `API_URL` configured, the app runs in demo mode (password: `demo`).

## Deploy on Cloudflare (free)
Workers & Pages → Create application → connect this repository. Project name: `revival-harvest-church`. Leave the build command empty; deploy command `npx wrangler deploy`.
