# Book Notes

Book Notes is a React frontend deployed on Vercel, with an Express API on Render and PostgreSQL on Neon.

## Run locally

1. Copy `server/.env.example` to `server/.env`. Set `DATABASE_URL` to your Neon connection string (with `sslmode=require`) and leave `CLIENT_ORIGINS` as `http://localhost:3000`.
2. Copy `client/.env.example` to `client/.env`.
3. In `server`, run `npm install` and `npm start`.
4. In `client`, run `npm install` and `npm start`.

The API creates the `data` table on startup if it does not exist. The frontend runs at http://localhost:3000 and the API at http://localhost:5000.

## Deploy

1. Create a Render Blueprint from this repository. It deploys the API service from `server`; provide `DATABASE_URL` from Neon and `CLIENT_ORIGINS` as the exact Vercel production origin (for example, `https://your-project.vercel.app`).
2. Create a Vercel project for this repository and set its Root Directory to `client`.
3. In Vercel project settings, set `REACT_APP_API_URL` to the Render API's public URL (for example, `https://book-notes-api.onrender.com`) for every deployment environment, then deploy.

The API allows only the configured origins. For multiple Vercel domains or preview origins, put their comma-separated origins in Render's `CLIENT_ORIGINS` setting. Do not include paths or trailing slashes.
