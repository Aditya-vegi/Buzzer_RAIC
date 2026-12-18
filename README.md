# IGNITE Buzzer (RAIC) - Vercel edition

Students: https://YOUR-APP.vercel.app/      Host: https://YOUR-APP.vercel.app/admin

## Deploy
1. Push this repo to GitHub.
2. vercel.com > Add New > Project > import the repo (no build settings needed).
3. Project > Storage > add **Upstash Redis** (Marketplace). It adds its keys automatically.
4. Project > Settings > Environment Variables: ADMIN_PASSWORD = your secret.
5. Redeploy once. Done.

## How "who hit first" works
Every buzz is claimed in Redis with an atomic "set if not exists", so exactly one winner is stored per round.
The host sees only that one name and its time since Start. Starting a new round clears it. No history is kept.

## Local test
npm install && npm run dev   (in-memory DB, admin password: admin123)
npm test                     (1000 simultaneous buzzes)

Logos: replace public/ignite.jpg and public/raic.jpg any time.
