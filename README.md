# Senators Integrated Firm Limited (SIFL) Platform

2-in-1 **Public Corporate Website** and **Private Free JAMB CBT Tutorial Portal** built with React, Tailwind CSS, Framer Motion (`motion/react`), Firebase (Firestore, Auth, Cloud Functions), Gemini AI Admission Chatbot, and PWA Offline Mode.

## Project Structure

- `/` & `/frontend`: Vite + React + TypeScript + Tailwind v4 + PWA application ready for Netlify (`netlify.toml` included).
- `/backend`: Firebase project configuration (`firebase.json`, `firestore.rules`, `.env.example`) and Cloud Functions v2 (`/backend/functions/src/index.ts`).
- `/server.ts`: Full-stack Express server hosting the `/api/chat` Gemini AI Admission Chatbot and `/api/notify-email` endpoints alongside the Vite frontend on port `3000`.

## Implemented Roles & Hard Limits

- **Primary Admin (`kingsleydeesilver@gmail.com`)**: 1 Primary Admin only. Receives notifications on platform actions, manages Partner Admins/Tutors, toggles `isMockEnabled` lock, and edits CMS homepage copy/services.
- **Partner Admins**: Maximum 5 enforced in Cloud Functions and Admin workflows.
- **Tutors**: Maximum 3 per department (`Science`, `Art`, `Commercial`, `General`).
- **Students**: Unlimited capacity with multi-department membership (`departments: string[]`).

## Quick Local Run

```bash
npm install
npm run dev
```

## Deploy Frontend to Netlify

1. Run `npm run build` (outputs `dist/`).
2. Connect the repository or drag `dist/` to Netlify with `netlify.toml` (SPA fallback `/* -> /index.html`).
3. Add environment variables in Netlify (`GEMINI_API_KEY` if using Netlify Functions or point `/api/*` proxy to your Express backend).

## Deploy Backend to Firebase

```bash
cd backend/functions
npm install
npm run build
cd ..
firebase deploy --only firestore:rules,functions
```

## Generate `SIFL-PLATFORM.zip`

```bash
node scripts/package-zip.mjs
```
