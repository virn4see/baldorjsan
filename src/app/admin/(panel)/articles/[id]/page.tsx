import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteContent, saveContent } from "@/app/admin/actions";
import { BodyField } from "@/components/admin/body-field";
import { AdminForm, Check, DeleteButton, Field } from "@/components/admin/form";
import { PhotoField } from "@/components/admin/photo-field";
import { Head } from "@/components/admin/ui";
import { inputClass } from "@/components/admin/input";
import { one } from "@/lib/admin-data";
import { requireUser } from "@/lib/auth";
import { blocksToText, categories } from "@/lib/content-types";

export const metadata: Metadata = { title: "Нийтлэл" };

export default async function Page({ params, searchParams }: PageProps<"/admin/articles/[id]">) {
  await requireUser();
  const { id } = await params;
  const doc = id === "new" ? null : await one("article", id);
  if (!doc && id !== "new") notFound();
  const a = doc?.data;
  const wanted = (await searchParams).angilal;
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ulaanbaatar" }).format(new Date());
  return (
    <>
      <Head title={doc ? "Нийтлэл засах" : "Нийтлэл нэмэх"} back={{ href: "/admin/articles", label: "Бүх нийтлэл" }} />
      {/* a new key per visit: Next keeps left pages alive, and the last article's text would still be in the form */}
      <AdminForm key={randomUUID()} action={saveContent}>
        <input type="hidden" name="kind" value="article" />
        <input type="hidden" name="id" value={doc?.id ?? ""} />
        <input type="hidden" name="version" value={doc?.version ?? ""} />
        <Field label="Гарчиг">
          <input name="title" defaultValue={a?.title} maxLength={400} className={inputClass} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Ангилал">
            <select name="category" defaultValue={a?.category ?? (typeof wanted === "string" ? wanted : "medeelel")} className={inputClass}>
              {Object.entries(categories).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Огноо" hint="Зөвхөн он нь мэдэгдэж байвал тухайн оны 1-р сарын 1-ийг сонгоно.">
            <input type="date" name="date" defaultValue={a?.date ?? today} className={inputClass} />
          </Field>
        </div>
        <Field label="Зохиогч" hint="Шүүмж, эсээнд заавал бичвэл сайн. Мэдээнд хоосон байж болно.">
          <input name="author" defaultValue={a?.author} maxLength={300} className={inputClass} />
        </Field>
        <PhotoField name="images" label="Зураг" value={a?.images} multiple hint="Эхний зураг нүүр зураг болно. Зураггүй мэдээ нүүр хуудсанд гарахгүй." />
        <BodyField value={a ? blocksToText(a.blocks) : ""} />
        <Check name="published" defaultChecked={doc?.published ?? true}>
          Сайтад харуулах
        </Check>
      </AdminForm>
      {doc && (
        <div className="mt-10 border-t border-line pt-5">
          <DeleteButton action={deleteContent} fields={{ kind: "article", id: doc.id }} label="Нийтлэлийг устгах" />
        </div>
      )}
    </>
  );
}
