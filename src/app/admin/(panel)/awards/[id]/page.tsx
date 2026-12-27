import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteContent, saveContent } from "@/app/admin/actions";
import { EntriesField } from "@/components/admin/entries-field";
import { AdminForm, Check, DeleteButton, Field } from "@/components/admin/form";
import { inputClass } from "@/components/admin/input";
import { PhotoField } from "@/components/admin/photo-field";
import { Head } from "@/components/admin/ui";
import { list, one } from "@/lib/admin-data";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Шагналын жил" };

export default async function Page({ params }: PageProps<"/admin/awards/[id]">) {
  await requireUser();
  const { id } = await params;
  const doc = id === "new" ? null : await one("award", id);
  if (!doc && id !== "new") notFound();
  const [years, articles] = [await list("award"), await list("article")];
  const last = years.reduce((m, y) => (y.data.year > m.year ? y.data : m), { year: 0, edition: 0 });
  const a = doc?.data;
  const orgs = [...new Set(years.flatMap((y) => y.data.entries.map((e) => e.org ?? "")))].filter(Boolean).sort();
  return (
    <>
      <Head title={a ? `${a.year} оны шагнал` : "Шагналын жил нэмэх"} back={{ href: "/admin/awards", label: "Бүх жил" }} />
      <AdminForm key={randomUUID()} action={saveContent} className="grid gap-6">
        <input type="hidden" name="kind" value="award" />
        <input type="hidden" name="id" value={doc?.id ?? ""} />
        <input type="hidden" name="version" value={doc?.version ?? ""} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Он">
            <input name="year" inputMode="numeric" maxLength={4} defaultValue={a?.year ?? last.year + 1} className={inputClass} />
          </Field>
          <Field label="Хэд дэх удаа">
            <input name="edition" inputMode="numeric" maxLength={3} defaultValue={a?.edition ?? last.edition + 1} className={inputClass} />
          </Field>
        </div>
        <PhotoField name="image" label="Тэргүүн байрын шагналтны зураг" value={a ? [a.image] : []} hint="Босоо зураг хамгийн сайн харагдана." />
        <EntriesField
          value={a?.entries ?? []}
          orgs={orgs}
          articles={articles.sort((x, y) => y.data.date.localeCompare(x.data.date)).map((x) => ({ id: x.id, title: `${x.data.date.slice(0, 4)}: ${x.data.title}` }))}
        />
        <Field label="Тэмдэглэл" hint="Заавал биш. Жишээ: Төслийн тэтгэлэг, 30 сая төгрөг">
          <input name="note" defaultValue={a?.note} maxLength={300} className={inputClass} />
        </Field>
        <Check name="published" defaultChecked={doc?.published ?? true}>
          Сайтад харуулах
        </Check>
      </AdminForm>
      {doc && (
        <div className="mt-10 border-t border-line pt-5">
          <DeleteButton action={deleteContent} fields={{ kind: "award", id: doc.id }} label="Энэ жилийг устгах" />
        </div>
      )}
    </>
  );
}
