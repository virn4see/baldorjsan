import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { addUser, removeUser, resetPassword } from "@/app/admin/actions";
import { AdminForm, Check, DeleteButton, Field } from "@/components/admin/form";
import { inputClass } from "@/components/admin/input";
import { Head } from "@/components/admin/ui";
import { requireOwner, type User } from "@/lib/auth";
import { query } from "@/lib/db";

export const metadata: Metadata = { title: "Хэрэглэгчид" };

export default async function Page({ searchParams }: PageProps<"/admin/users">) {
  const me = await requireOwner();
  const { ok } = await searchParams;
  const users = await query<User>("select id, email, name, owner from users order by id");
  return (
    <>
      <Head title="Хэрэглэгчид" />
      {ok && (
        <p role="status" className="mb-6 rounded-lg bg-band px-4 py-3 text-sm">
          {ok === "deleted" ? "Хэрэглэгчийн эрхийг хаслаа." : "Хэрэглэгч нэмлээ. Имэйл, нууц үгийг нь өөрт нь дамжуулна уу."}
        </p>
      )}
      <ul className="mb-12 divide-y divide-line border-y border-line">
        {users.map((u) => (
          <li key={u.id} className="py-5">
            <p className="font-medium wrap-anywhere">
              {u.name}
              {u.id === me.id && <span className="font-normal text-muted"> (та)</span>}
            </p>
            <p className="text-sm wrap-anywhere text-muted">
              {u.email}
              {u.owner && ", хэрэглэгч удирдах эрхтэй"}
            </p>
            {u.id !== me.id && (
              <div className="mt-2 flex flex-wrap items-start gap-x-8">
                <details>
                  <summary className="flex min-h-11 cursor-pointer items-center text-sm underline">Нууц үг шинэчлэх</summary>
                  <AdminForm action={resetPassword} clear className="grid gap-3 py-3">
                    <input type="hidden" name="id" value={u.id} />
                    <Field label="Шинэ нууц үг" hint="10-аас доошгүй тэмдэгт.">
                      <input name="password" type="text" autoComplete="off" maxLength={200} className={inputClass} />
                    </Field>
                  </AdminForm>
                </details>
                <DeleteButton action={removeUser} fields={{ id: u.id }} label="Эрхийг хасах" confirm="Тийм, хас" />
              </div>
            )}
          </li>
        ))}
      </ul>
      <h2 className="mb-5 font-sans text-lg font-semibold">Хэрэглэгч нэмэх</h2>
      <AdminForm key={randomUUID()} action={addUser} submit="Нэмэх" className="grid max-w-md gap-5">
        <Field label="Нэр">
          <input name="name" autoComplete="off" maxLength={300} className={inputClass} />
        </Field>
        <Field label="Имэйл">
          <input name="email" type="email" autoComplete="off" maxLength={300} className={inputClass} />
        </Field>
        <Field label="Түр нууц үг" hint="10-аас доошгүй тэмдэгт. Нэвтэрсний дараа өөрөө солино.">
          <input name="password" type="text" autoComplete="off" maxLength={200} className={inputClass} />
        </Field>
        <Check name="owner">Хэрэглэгч нэмэх, хасах эрхтэй</Check>
      </AdminForm>
    </>
  );
}
