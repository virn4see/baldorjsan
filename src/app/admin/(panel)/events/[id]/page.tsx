import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteContent, saveContent } from "@/app/admin/actions";
import { AdminForm, Check, DeleteButton, Field } from "@/components/admin/form";
import { inputClass } from "@/components/admin/input";
import { PhotoField } from "@/components/admin/photo-field";
import { Head } from "@/components/admin/ui";
import { one } from "@/lib/admin-data";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Үйл явдал" };

export default async function Page({ params }: PageProps<"/admin/events/[id]">) {
  await requireUser();
  const { id } = await params;
  const doc = id === "new" ? null : await one("event", id);
  if (!doc && id !== "new") notFound();
  const e = doc?.data;
  return (
    <>
      <Head title={doc ? "Үйл явдал засах" : "Үйл явдал нэмэх"} back={{ href: "/admin/events", label: "Бүх үйл явдал" }} />
      <AdminForm key={randomUUID()} action={saveContent}>
        <input type="hidden" name="kind" value="event" />
        <input type="hidden" name="id" value={doc?.id ?? ""} />
        <input type="hidden" name="version" value={doc?.version ?? ""} />
        <Field label="Гарчиг">
          <input name="title" defaultValue={e?.title} maxLength={300} className={inputClass} />
        </Field>
        <Field label="Он">
          <input name="year" inputMode="numeric" maxLength={4} defaultValue={e?.year ?? new Date().getFullYear()} className={inputClass} />
        </Field>
        <Field label="Товч тайлбар">
          <textarea name="text" rows={4} maxLength={1500} defaultValue={e?.text} className={`${inputClass} resize-y`} />
        </Field>
        <PhotoField name="image" label="Зураг" value={e ? [e.image] : []} hint="Хэвтээ зураг хамгийн сайн харагдана." />
        <div>
          <Check name="home" defaultChecked={e?.home ?? true}>
            Нүүр хуудсанд гаргах (хамгийн сүүлийн дөрөв нь харагдана)
          </Check>
          <Check name="published" defaultChecked={doc?.published ?? true}>
            Сайтад харуулах
          </Check>
        </div>
      </AdminForm>
      {doc && (
        <div className="mt-10 border-t border-line pt-5">
          <DeleteButton action={deleteContent} fields={{ kind: "event", id: doc.id }} label="Үйл явдлыг устгах" />
        </div>
      )}
    </>
  );
}
