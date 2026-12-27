import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminForm, Field } from "@/components/admin/form";
import { inputClass } from "@/components/admin/input";
import { Emblem } from "@/components/emblem";
import { getUser } from "@/lib/auth";
import { login } from "../actions";

export const metadata: Metadata = { title: "Нэвтрэх" };

export default async function Page() {
  if (await getUser()) redirect("/admin");
  return (
    <main className="mx-auto max-w-sm px-5 py-[clamp(3rem,12vh,8rem)]">
      <Emblem className="mb-8 h-20 w-auto text-logo" />
      <h1 className="mb-6 font-sans text-xl font-semibold">Балдорж сан, удирдлага</h1>
      <AdminForm action={login} submit="Нэвтрэх">
        <Field label="Имэйл">
          <input name="email" type="email" autoComplete="username" maxLength={300} className={inputClass} />
        </Field>
        <Field label="Нууц үг">
          <input name="password" type="password" autoComplete="current-password" maxLength={200} className={inputClass} />
        </Field>
      </AdminForm>
      <p className="mt-8 text-sm text-muted">Нууц үгээ мартсан бол хэрэглэгч удирдах эрхтэй хүнээр шинэчлүүлнэ үү.</p>
    </main>
  );
}
