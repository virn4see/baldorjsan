import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { addPhotos, deleteContent, movePhoto, saveContent } from "@/app/admin/actions";
import { AdminForm, DeleteButton, Field } from "@/components/admin/form";
import { inputClass } from "@/components/admin/input";
import { PhotoField } from "@/components/admin/photo-field";
import { Head } from "@/components/admin/ui";
import { Img } from "@/components/img";
import { list } from "@/lib/admin-data";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Гэрэл зураг" };

export default async function Page({ searchParams }: PageProps<"/admin/photos">) {
  await requireUser();
  const { ok } = await searchParams;
  const docs = await list("photo");
  return (
    <>
      <Head title="Гэрэл зураг" ok={ok as string} />
      <section className="mb-10 rounded-xl bg-card p-6" aria-label="Зураг нэмэх">
        <AdminForm key={randomUUID()} action={addPhotos} submit="Санд нэмэх">
          <PhotoField name="images" label="Шинэ зураг" multiple hint="Хэд хэдэн зургийг зэрэг сонгож болно." />
          <Field label="Тайлбар" hint="Бүх сонгосон зурагт ижил бичигдэнэ. Дараа нь тус бүрд нь засаж болно.">
            <input name="alt" maxLength={300} className={inputClass} />
          </Field>
        </AdminForm>
      </section>
      <ol className="divide-y divide-line border-y border-line">
        {docs.map((d, i) => (
          <li key={d.id} className="grid gap-x-6 gap-y-3 py-6 sm:grid-cols-[11rem_minmax(0,1fr)]">
            <div className="aspect-[3/2] max-w-44 overflow-hidden rounded-lg bg-card">
              <Img name={d.data.image} alt={d.data.alt} sizes="176px" className="size-full object-cover" />
            </div>
            <div>
              <AdminForm key={d.version} action={saveContent} submit="Тайлбар хадгалах" quiet className="grid gap-3">
                <input type="hidden" name="kind" value="photo" />
                <input type="hidden" name="id" value={d.id} />
                <input type="hidden" name="version" value={d.version} />
                <input type="hidden" name="image" value={d.data.image} />
                <Field label={`${i + 1}-р зургийн тайлбар`}>
                  <input name="alt" defaultValue={d.data.alt} maxLength={300} className={inputClass} />
                </Field>
              </AdminForm>
              <div className="mt-2 flex flex-wrap items-center gap-x-5 text-sm">
                {(["back", "on"] as const).map((dir) => (
                  <form key={dir} action={movePhoto}>
                    <input type="hidden" name="id" value={d.id} />
                    <input type="hidden" name="dir" value={dir} />
                    <button disabled={dir === "back" ? i === 0 : i === docs.length - 1} className="min-h-11 cursor-pointer underline disabled:cursor-default disabled:no-underline disabled:opacity-40">
                      {dir === "back" ? "Урагш" : "Хойш"}
                    </button>
                  </form>
                ))}
                <DeleteButton action={deleteContent} fields={{ kind: "photo", id: d.id }} />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
