# Балдорж сан

Website of the Baldorj Foundation. Next.js, with an admin panel at `/admin`.

## Run locally

```sh
npm ci
npm run dev
```

Without a database the site shows the content in `src/data`. To try the admin panel, run
`node scripts/local-db.mjs` first, then open `/admin/setup`. It writes `.env.local` and `.data/`; neither is committed.

## Deploy on Vercel

1. Import the repository with the default settings.
2. For the admin panel, connect a Neon (Postgres) database and a public Blob store. They set `DATABASE_URL` and
   `BLOB_READ_WRITE_TOKEN`.
3. Add `ADMIN_SETUP_KEY`, a long random text, as an environment variable.
4. Redeploy, open `/admin/setup`, enter the key and create the first account. The key can be deleted afterwards.

Never commit any of these values.
