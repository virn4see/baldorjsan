// A small Postgres for trying the admin panel on this computer: node scripts/local-db.mjs
// Data stays in .data/pg. The live site uses the database connected in Vercel instead.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const root = path.join(import.meta.dirname, "..");
const port = Number(process.env.DB_PORT ?? 5439);
mkdirSync(path.join(root, ".data"), { recursive: true });
const env = path.join(root, ".env.local");
if (!existsSync(env)) {
  const key = randomBytes(18).toString("base64url");
  writeFileSync(env, `DATABASE_URL=postgres://postgres@127.0.0.1:${port}/postgres?sslmode=disable\nADMIN_SETUP_KEY=${key}\n`, { mode: 0o600 });
  console.log("Wrote .env.local (local database address and setup key)");
}
const db = await PGlite.create(process.env.DB_DIR ?? path.join(root, ".data", "pg"));
const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 20 });
await server.start();
console.log(`Local database on 127.0.0.1:${port}`);
const stop = async () => {
  await server.stop();
  await db.close();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
