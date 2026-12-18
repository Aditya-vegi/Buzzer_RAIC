# IGNITE Buzzer (RAIC)

Students: `https://YOUR-APP.onrender.com/`      Host: `https://YOUR-APP.onrender.com/admin`

## Deploy to Render from GitHub
1. Create a Render Web Service from this GitHub repository, using the Node runtime, `npm ci` as the build command, and `npm start` as the start command.
2. In Render, set `ADMIN_PASSWORD` to a strong secret and configure Upstash Redis with `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
3. In the Render service settings, disable automatic deploys and create a deploy hook.
4. In GitHub, add that hook URL as the repository Actions secret `RENDER_DEPLOY_HOOK`.
5. Push to `main` or manually run the **Deploy to Render** workflow from the Actions tab.

The workflow requests a Render deployment; check the Render dashboard for build and deployment status.

## How "who hit first" works
Every buzz is claimed in Redis with an atomic "set if not exists", so exactly one winner is stored per round.
The host sees only that one name and its time since Start. Starting a new round clears it. No history is kept.

## Local development and tests
npm install && npm run dev   (in-memory DB, admin password: admin123)
npm test                     (1000 simultaneous buzzes)

Logos: replace public/ignite.jpg and public/raic.jpg any time.
