import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { dbConfigured, query, tablesMissing } from "./db";

const COOKIE = "admin_session";
const DAYS = 14;
const COST = { N: 16384, r: 8, p: 5 };

export type User = { id: number; email: string; name: string; owner: boolean };

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((ok, no) => scrypt(password.normalize("NFKC"), salt, 32, COST, (e, k) => (e ? no(e) : ok(k))));

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("base64")}:${(await derive(password, salt)).toString("base64")}`;
}

/** Takes as long for an unknown address as for a wrong password, so neither gives the other away. */
export async function checkPassword(password: string, stored: string | undefined) {
  const [salt, key] = (stored ?? "AAAAAAAAAAAAAAAAAAAAAA==:").split(":");
  const got = await derive(password, Buffer.from(salt, "base64"));
  const want = Buffer.from(key, "base64");
  return want.length === got.length && timingSafeEqual(want, got);
}

export const sameSecret = (a: string, b: string) => timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));

export async function startSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  await query("delete from sessions where expires_at < now()");
  await query("insert into sessions (token, user_id, expires_at) values ($1, $2, now() + make_interval(days => $3))", [sha(token), userId, DAYS]);
  const host = (await headers()).get("host") ?? "";
  const local = /^(localhost|127\.0\.0\.1)(:|$)/.test(host);
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: !local, sameSite: "lax", path: "/", maxAge: DAYS * 86400 });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query("delete from sessions where token = $1", [sha(token)]);
  jar.delete(COOKIE);
}

/** Signs a person out everywhere except, when given, the browser they are using now. */
export async function endOtherSessions(userId: number) {
  const token = (await cookies()).get(COOKIE)?.value ?? "";
  await query("delete from sessions where user_id = $1 and token <> $2", [userId, sha(token)]);
}

export const getUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !dbConfigured) return null;
  try {
    const [u] = await query<User>(
      "select u.id, u.email, u.name, u.owner from sessions s join users u on u.id = s.user_id where s.token = $1 and s.expires_at > now()",
      [sha(token)],
    );
    return u ?? null;
  } catch (e) {
    if (tablesMissing(e)) return null;
    throw e;
  }
});

/** Every admin page and every admin action starts with this. */
export async function requireUser(): Promise<User> {
  const user = await getUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function requireOwner(): Promise<User> {
  const user = await requireUser();
  if (!user.owner) redirect("/admin");
  return user;
}

export async function clientKey() {
  const h = await headers();
  return sha(`ip:${h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local"}`).slice(0, 24);
}

/** Counts this attempt and says whether `key` is still under `max` in the last `minutes`. */
export async function allow(key: string, max: number, minutes: number) {
  await query("delete from hits where at < now() - interval '1 day'");
  const [{ n }] = await query<{ n: number }>("select count(*)::int as n from hits where key = $1 and at > now() - make_interval(mins => $2)", [key, minutes]);
  if (n >= max) return false;
  await query("insert into hits (key) values ($1)", [key]);
  return true;
}
