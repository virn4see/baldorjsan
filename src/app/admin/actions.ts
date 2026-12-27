"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { allow, checkPassword, clientKey, endOtherSessions, endSession, hashPassword, requireOwner, requireUser, sameSecret, startSession } from "@/lib/auth";
import { CONTENT_TAG, seed } from "@/lib/content";
import {
  type ArticleData,
  type AwardData,
  categories,
  type DocData,
  type EventData,
  type Honor,
  type Kind,
  mediaLabel,
  placeLabel,
  SUBMISSION_STATUS,
  textToBlocks,
} from "@/lib/content-types";
import { dbConfigured, pgCode, query, SCHEMA, tablesMissing, transaction } from "@/lib/db";
import { isPhotoName } from "@/lib/images";
import { savePhoto, uploadsReady } from "@/lib/uploads";

/** Every action below that touches content starts with requireUser() or requireOwner(): a page's own check does not protect its actions. */
export type FormState = { error?: string; ok?: string };

const text = (form: FormData, key: string, max = 300) => String(form.get(key) ?? "").trim().slice(0, max);
const int = (v: unknown) => (/^\d{1,9}$/.test(String(v)) ? Number(v) : 0);
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const MIN_PASSWORD = 10;

// ---- signing in ----

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!email || !password) return { error: "Имэйл, нууц үгээ бичнэ үү." };
  if (!dbConfigured) return { error: "Өгөгдлийн сан холбогдоогүй байна." };
  try {
    const who = await clientKey();
    if (!(await allow(`login:${who}`, 20, 15)) || !(await allow(`login:${email}`, 40, 15))) return { error: "Хэт олон удаа оролдлоо. 15 минутын дараа дахин оролдоно уу." };
    const [user] = await query<{ id: number; password: string }>("select id, password from users where email = $1", [email]);
    const right = await checkPassword(password, user?.password);
    if (!user || !right) return { error: "Имэйл эсвэл нууц үг буруу байна." };
    await startSession(user.id);
  } catch (e) {
    if (tablesMissing(e)) return { error: "Удирдлагыг эхлээд тохируулах шаардлагатай: /admin/setup" };
    throw e;
  }
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/** Creates the tables, copies in the site's current content and makes the first account. Works once, with the key from Vercel. */
export async function setup(_: FormState, form: FormData): Promise<FormState> {
  const key = process.env.ADMIN_SETUP_KEY ?? "";
  if (!dbConfigured || key.length < 12) return { error: "Өгөгдлийн сан эсвэл тохируулах түлхүүр дутуу байна." };
  if (!sameSecret(text(form, "key"), key)) {
    // slows down guessing without needing a table that may not exist yet
    await new Promise((r) => setTimeout(r, 1500));
    return { error: "Тохируулах түлхүүр буруу байна." };
  }
  const name = text(form, "name");
  const email = text(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!name || !isEmail(email)) return { error: "Нэр, имэйлээ зөв бичнэ үү." };
  if (password.length < MIN_PASSWORD) return { error: `Нууц үг ${MIN_PASSWORD}-аас доошгүй тэмдэгттэй байна.` };
  const hash = await hashPassword(password);
  const id = await transaction(async (c) => {
    await c.query("select pg_advisory_xact_lock(4101)");
    await c.query(SCHEMA);
    if ((await c.query("select 1 from users limit 1")).rowCount) return null;
    if (!(await c.query("select 1 from content limit 1")).rowCount) {
      const rows = (Object.keys(seed) as Kind[]).flatMap((kind) => seed[kind].map((r, i) => ({ id: r.id, kind, data: r.data, sort: kind === "photo" ? i + 1 : 0 })));
      await c.query("insert into content (id, kind, data, sort) select id, kind, data, sort from jsonb_to_recordset($1::jsonb) as x(id int, kind text, data jsonb, sort int)", [
        JSON.stringify(rows),
      ]);
      await c.query("alter table content alter column id restart with 1000");
    }
    return (await c.query<{ id: number }>("insert into users (email, name, password, owner) values ($1, $2, $3, true) returning id", [email, name, hash])).rows[0].id;
  });
  if (id === null) return { error: "Удирдлага аль хэдийн тохируулагдсан байна. Нэвтрэх хуудсаар орно уу." };
  await startSession(id);
  updateTag(CONTENT_TAG);
  redirect("/admin");
}

// ---- content ----

/** Thrown by the readers below; the message is shown to the editor. */
class Invalid extends Error {}

function photo(form: FormData, key: string, required: string) {
  const name = text(form, key, 300);
  if (!name) throw new Invalid(required);
  if (!isPhotoName(name)) throw new Invalid("Зургийн хаяг буруу байна. Зургаа дахин оруулна уу.");
  return name;
}

function year(form: FormData) {
  const y = int(form.get("year"));
  if (y < 1990 || y > 2100) throw new Invalid("Оныг дөрвөн оронтой тоогоор бичнэ үү.");
  return y;
}

const read: { [K in Kind]: (form: FormData) => DocData[K] } = {
  article(form): ArticleData {
    const title = text(form, "title", 400);
    if (!title) throw new Invalid("Гарчиг бичнэ үү.");
    const date = text(form, "date", 10);
    if (!/^(19|20)\d\d-\d\d-\d\d$/.test(date) || new Date(`${date}T00:00:00Z`).toJSON()?.slice(0, 10) !== date) throw new Invalid("Огноог зөв сонгоно уу.");
    const category = text(form, "category") as ArticleData["category"];
    if (!Object.hasOwn(categories, category)) throw new Invalid("Ангилал сонгоно уу.");
    const images = form.getAll("images").map(String);
    if (images.length > 30 || !images.every(isPhotoName)) throw new Invalid("Зургийн хаяг буруу байна. Зургаа дахин оруулна уу.");
    const blocks = textToBlocks(String(form.get("body") ?? "").slice(0, 300_000));
    if (!blocks.length && !images.length) throw new Invalid("Бичвэр эсвэл зураг оруулна уу.");
    const author = text(form, "author");
    return { title, date, category, images, blocks, ...(author && { author }) };
  },
  award(form): AwardData {
    const y = year(form);
    const edition = int(form.get("edition"));
    if (!edition) throw new Invalid("Хэд дэх удаагийн шагнал болохыг тоогоор бичнэ үү.");
    let raw: unknown;
    try {
      raw = JSON.parse(String(form.get("entries") ?? "[]"));
    } catch {
      raw = null;
    }
    if (!Array.isArray(raw) || raw.length > 40) throw new Invalid("Шагналтнуудын жагсаалт буруу байна.");
    const entries = raw.map((e: Record<string, unknown>): Honor => {
      const s = (k: string, max = 300) => String(e?.[k] ?? "").trim().slice(0, max);
      const place = s("place") as Honor["place"];
      const media = s("media") as Honor["media"];
      if (!Object.hasOwn(placeLabel, place) || !Object.hasOwn(mediaLabel, media)) throw new Invalid("Байр, хэвлэлийн төрлийг сонгоно уу.");
      if (!s("names") || !s("works")) throw new Invalid("Шагналтан бүрийн нэр, бүтээлийг бичнэ үү.");
      const article = int(e.article);
      return { place, media, names: s("names"), works: s("works", 1000), ...(s("outlet") && { outlet: s("outlet") }), ...(s("org") && { org: s("org") }), ...(article && { article }) };
    });
    if (entries.filter((e) => e.place === "first").length !== 1) throw new Invalid("Тэргүүн байрын яг нэг шагналтан байх ёстой.");
    const note = text(form, "note");
    return { year: y, edition, image: photo(form, "image", "Шагналтны зураг оруулна уу."), entries, ...(note && { note }) };
  },
  event(form): EventData {
    const title = text(form, "title");
    if (!title) throw new Invalid("Гарчиг бичнэ үү.");
    return { year: year(form), title, text: text(form, "text", 1500), image: photo(form, "image", "Зураг оруулна уу."), home: form.get("home") === "on" };
  },
  photo(form) {
    const alt = text(form, "alt");
    if (!alt) throw new Invalid("Зургийн тайлбар бичнэ үү.");
    return { image: photo(form, "image", "Зураг оруулна уу."), alt };
  },
};

const LIST: Record<Kind, string> = { article: "/admin/articles", award: "/admin/awards", event: "/admin/events", photo: "/admin/photos" };
const kindOf = (form: FormData): Kind => {
  const kind = text(form, "kind") as Kind;
  if (!Object.hasOwn(LIST, kind)) throw new Error("Unknown kind of content");
  return kind;
};

export async function saveContent(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const kind = kindOf(form);
  const id = int(form.get("id"));
  const published = kind === "photo" || form.get("published") === "on";
  let data: DocData[Kind];
  try {
    data = read[kind](form);
  } catch (e) {
    if (e instanceof Invalid) return { error: e.message };
    throw e;
  }
  try {
    if (id) {
      // `version` is when the editor opened it: a save never silently replaces somebody else's newer one
      const saved = await query("update content set data = $1, published = $2, updated_at = now(), updated_by = $3 where id = $4 and kind = $5 and updated_at::text = $6 returning id", [
        JSON.stringify(data),
        published,
        user.name,
        id,
        kind,
        text(form, "version"),
      ]);
      if (!saved.length) return { error: "Таныг засаж байх хооронд өөр хүн үүнийг өөрчилсөн эсвэл устгасан байна. Бичсэнээ хуулж аваад хуудсаа дахин ачаална уу." };
    } else {
      await query("insert into content (kind, data, published, updated_by, sort) values ($1, $2, $3, $4, case when $1 = 'photo' then (select coalesce(max(sort), 0) + 1 from content where kind = 'photo') else 0 end)", [
        kind,
        JSON.stringify(data),
        published,
        user.name,
      ]);
    }
  } catch (e) {
    if (pgCode(e) === "23505") return { error: "Энэ оны шагнал аль хэдийн бүртгэгдсэн байна. Жагсаалтаас нээж засна уу." };
    throw e;
  }
  updateTag(CONTENT_TAG);
  redirect(`${LIST[kind]}?ok=saved`);
}

export async function deleteContent(form: FormData) {
  await requireUser();
  const kind = kindOf(form);
  await query("delete from content where id = $1 and kind = $2", [int(form.get("id")), kind]);
  updateTag(CONTENT_TAG);
  redirect(`${LIST[kind]}?ok=deleted`);
}

/** Adds several photos to the gallery with one caption, which can be changed photo by photo afterwards. */
export async function addPhotos(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const alt = text(form, "alt");
  const images = form.getAll("images").map(String);
  if (!images.length || images.length > 40 || !images.every(isPhotoName)) return { error: "Зураг сонгоно уу." };
  if (!alt) return { error: "Зургийн тайлбар бичнэ үү." };
  await query(
    "insert into content (kind, data, updated_by, sort) select 'photo', jsonb_build_object('image', x.image, 'alt', $2::text), $3, x.n + (select coalesce(max(sort), 0) from content where kind = 'photo') from unnest($1::text[]) with ordinality as x(image, n)",
    [images, alt, user.name],
  );
  updateTag(CONTENT_TAG);
  redirect("/admin/photos?ok=saved");
}

export async function movePhoto(form: FormData) {
  await requireUser();
  const id = int(form.get("id"));
  const step = form.get("dir") === "back" ? -1 : 1;
  await transaction(async (c) => {
    const ids = (await c.query<{ id: number }>("select id from content where kind = 'photo' order by sort, id for update")).rows.map((r) => r.id);
    const from = ids.indexOf(id);
    const to = from + step;
    if (from < 0 || to < 0 || to >= ids.length) return;
    [ids[from], ids[to]] = [ids[to], ids[from]];
    await c.query("update content set sort = x.n from unnest($1::int[]) with ordinality as x(id, n) where content.id = x.id", [ids]);
  });
  updateTag(CONTENT_TAG);
}

/** Two sizes of one photo, already made in the browser. */
export async function uploadPhoto(form: FormData): Promise<{ name?: string; error?: string }> {
  await requireUser();
  if (!uploadsReady) return { error: "Зургийн сан (Vercel Blob) холбогдоогүй байна." };
  const [big, small] = [form.get("big"), form.get("small")];
  if (!(big instanceof File) || !(small instanceof File)) return { error: "Зураг ирсэнгүй. Дахин оролдоно уу." };
  try {
    const name = await savePhoto(big, small);
    return name ? { name } : { error: "Энэ файл зураг биш байна." };
  } catch (e) {
    console.error("Photo upload failed:", e);
    return { error: "Зургийг хадгалж чадсангүй. Дахин оролдоно уу." };
  }
}

// ---- submitted works ----

export async function updateSubmission(_: FormState, form: FormData): Promise<FormState> {
  await requireUser();
  const status = text(form, "status");
  if (!Object.hasOwn(SUBMISSION_STATUS, status)) return { error: "Төлөв сонгоно уу." };
  await query("update submissions set status = $1, note = $2 where id = $3", [status, text(form, "note", 2000), int(form.get("id"))]);
  return { ok: "Хадгаллаа" };
}

export async function deleteSubmission(form: FormData) {
  await requireUser();
  await query("delete from submissions where id = $1", [int(form.get("id"))]);
  redirect("/admin/submissions?ok=deleted");
}

// ---- people ----

export async function addUser(_: FormState, form: FormData): Promise<FormState> {
  await requireOwner();
  const name = text(form, "name");
  const email = text(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!name || !isEmail(email)) return { error: "Нэр, имэйлийг зөв бичнэ үү." };
  if (password.length < MIN_PASSWORD) return { error: `Нууц үг ${MIN_PASSWORD}-аас доошгүй тэмдэгттэй байна.` };
  try {
    await query("insert into users (email, name, password, owner) values ($1, $2, $3, $4)", [email, name, await hashPassword(password), form.get("owner") === "on"]);
  } catch (e) {
    if (pgCode(e) === "23505") return { error: "Энэ имэйлтэй хэрэглэгч байна." };
    throw e;
  }
  redirect("/admin/users?ok=saved");
}

export async function removeUser(form: FormData) {
  const me = await requireOwner();
  const id = int(form.get("id"));
  // nobody can remove themselves, so one owner always stays
  if (id !== me.id) await query("delete from users where id = $1", [id]);
  redirect("/admin/users?ok=deleted");
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireOwner();
  const id = int(form.get("id"));
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (id === me.id) return { error: "Өөрийн нууц үгийг “Нууц үг” хэсгээс солино уу." };
  if (password.length < MIN_PASSWORD) return { error: `Нууц үг ${MIN_PASSWORD}-аас доошгүй тэмдэгттэй байна.` };
  await query("update users set password = $1 where id = $2", [await hashPassword(password), id]);
  await query("delete from sessions where user_id = $1", [id]);
  return { ok: "Шинэ нууц үг хадгалагдлаа. Хуучнаар нэвтэрсэн төхөөрөмжүүд гарсан." };
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser();
  if (!(await allow(`password:${me.id}`, 10, 15))) return { error: "Хэт олон удаа оролдлоо. 15 минутын дараа дахин оролдоно уу." };
  const next = String(form.get("next") ?? "").slice(0, 200);
  const [row] = await query<{ password: string }>("select password from users where id = $1", [me.id]);
  if (!(await checkPassword(String(form.get("current") ?? "").slice(0, 200), row?.password))) return { error: "Одоогийн нууц үг буруу байна." };
  if (next.length < MIN_PASSWORD) return { error: `Шинэ нууц үг ${MIN_PASSWORD}-аас доошгүй тэмдэгттэй байна.` };
  await query("update users set password = $1 where id = $2", [await hashPassword(next), me.id]);
  await endOtherSessions(me.id);
  return { ok: "Нууц үг солигдлоо. Бусад төхөөрөмж дээрх нэвтрэлт гарсан." };
}
