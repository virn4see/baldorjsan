import type { Metadata } from "next";
import { connection } from "next/server";
import { AdminForm, Field } from "@/components/admin/form";
import { inputClass } from "@/components/admin/input";
import { dbConfigured, query, tablesMissing } from "@/lib/db";
import { setup } from "../actions";

export const metadata: Metadata = { title: "Эхний тохиргоо" };

async function hasUsers() {
  try {
    return (await query("select 1 from users limit 1")).length > 0;
  } catch (e) {
    if (tablesMissing(e)) return false;
    throw e;
  }
}

export default async function Page() {
  await connection();
  const missing = [!dbConfigured && "DATABASE_URL", (process.env.ADMIN_SETUP_KEY ?? "").length < 12 && "ADMIN_SETUP_KEY"].filter(Boolean);
  const done = dbConfigured && (await hasUsers());
  return (
    <main className="mx-auto max-w-md px-5 py-[clamp(3rem,10vh,7rem)]">
      <h1 className="mb-4 font-sans text-xl font-semibold">Удирдлагын эхний тохиргоо</h1>
      {done ? (
        <p>
          Тохиргоо хийгдсэн байна. <a href="/admin/login">Нэвтрэх хуудас руу очих</a>
        </p>
      ) : missing.length > 0 ? (
        <p>Vercel төслийн тохиргоонд дараах утга дутуу байна: {missing.join(", ")}. Нэмээд сайтыг дахин deploy хийнэ үү. ADMIN_SETUP_KEY 12-оос доошгүй тэмдэгттэй байна.</p>
      ) : (
        <>
          <p className="mb-8 text-sm text-muted">Сайтын одоогийн бүх агуулгыг өгөгдлийн санд хуулж, анхны хэрэглэгчийг үүсгэнэ. Нэг л удаа хийнэ.</p>
          <AdminForm action={setup} submit="Эхлүүлэх">
            <Field label="Тохируулах түлхүүр" hint="Vercel дээр нэмсэн ADMIN_SETUP_KEY.">
              <input name="key" type="password" autoComplete="off" maxLength={300} className={inputClass} />
            </Field>
            <Field label="Таны нэр">
              <input name="name" autoComplete="name" maxLength={300} className={inputClass} />
            </Field>
            <Field label="Имэйл">
              <input name="email" type="email" autoComplete="username" maxLength={300} className={inputClass} />
            </Field>
            <Field label="Нууц үг" hint="10-аас доошгүй тэмдэгт.">
              <input name="password" type="password" autoComplete="new-password" maxLength={200} className={inputClass} />
            </Field>
          </AdminForm>
        </>
      )}
    </main>
  );
}
