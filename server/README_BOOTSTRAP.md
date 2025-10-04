Setup instructions:

1) Create and fill .env in server from .env.example
2) Create Postgres DB and run migration:
   - npm --prefix server run dev to ensure connectivity
   - npx tsx server/db/migrate.ts (or npm run migrate if you add a script)

3) Start server:
   - cd server && npm run dev

4) Start client:
   - cd client && npm install && npm run dev

Google auth requires:
- Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, ALLOWED_GOOGLE_DOMAIN, and GOOGLE_CALLBACK_URL.
- On Google Cloud console, add Authorized redirect URI: http://localhost:3001/api/auth/google/callback
