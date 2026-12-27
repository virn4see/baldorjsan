import type { Metadata } from "next";
import { changePassword } from "@/app/admin/actions";
import { AdminForm, Field } from "@/components/admin/form";
import { inputClass } from "@/components/admin/input";
import { Head } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Нууц үг" };

export default async function Page() {
  const me = await requireUser();
  return (
    <>
      <Head title="Нууц үг солих" />
      <AdminForm action={changePassword} clear className="grid max-w-md gap-5">
        <input type="email" name="email" value={me.email} readOnly hidden autoComplete="username" />
        <Field label="Одоогийн нууц үг">
          <input name="current" type="password" autoComplete="current-password" maxLength={200} className={inputClass} />
        </Field>
        <Field label="Шинэ нууц үг" hint="10-аас доошгүй тэмдэгт.">
          <input name="next" type="password" autoComplete="new-password" maxLength={200} className={inputClass} />
        </Field>
      </AdminForm>
    </>
  );
}
