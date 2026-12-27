import type { Metadata } from "next";
import Link from "next/link";
import { Draft, Head } from "@/components/admin/ui";
import { Img } from "@/components/img";
import { list } from "@/lib/admin-data";
import { requireUser } from "@/lib/auth";
import { categories, type Category, formatDate } from "@/lib/content-types";

export const metadata: Metadata = { title: "Мэдээ, нийтлэл" };

export default async function Page({ searchParams }: PageProps<"/admin/articles">) {
  await requireUser();
  const { ok, angilal } = await searchParams;
  const cat = typeof angilal === "string" && Object.hasOwn(categories, angilal) ? (angilal as Category) : undefined;
  const all = (await list("article")).sort((a, b) => b.data.date.localeCompare(a.data.date) || b.id - a.id);
  const shown = cat ? all.filter((d) => d.data.category === cat) : all;
  const tab = (key: Category | undefined, label: string, n: number) => (
    <Link
      key={key ?? "all"}
      href={key ? `/admin/articles?angilal=${key}` : "/admin/articles"}
      aria-current={cat === key ? "true" : undefined}
      className="inline-flex min-h-10 items-center rounded-full border border-line px-3.5 text-sm no-underline aria-[current=true]:border-ink aria-[current=true]:bg-ink aria-[current=true]:text-white"
    >
      {label} <span className="tabular ml-1.5 opacity-65">{n}</span>
    </Link>
  );
  return (
    <>
      <Head title="Мэдээ, нийтлэл" ok={ok as string}>
        <Link href={`/admin/articles/new${cat ? `?angilal=${cat}` : ""}`} className="btn">
          Нэмэх
        </Link>
      </Head>
      <div className="mb-6 flex flex-wrap gap-2">
        {tab(undefined, "Бүгд", all.length)}
        {(Object.keys(categories) as Category[]).map((c) => tab(c, categories[c], all.filter((d) => d.data.category === c).length))}
      </div>
      {shown.length === 0 && <p className="border-y border-line py-10 text-muted">Энэ ангилалд нийтлэл алга. “Нэмэх” товчоор эхнийхийг оруулна уу.</p>}
      <ul className="divide-y divide-line border-y border-line empty:hidden">
        {shown.map((d) => (
          <li key={d.id} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-4 py-3 sm:grid-cols-[4.5rem_minmax(0,1fr)_auto]">
            <div className="aspect-[3/2] overflow-hidden rounded bg-card">
              <Img name={d.data.images[0] ?? ""} alt="" sizes="72px" className="size-full object-cover" />
            </div>
            <div>
              <Link href={`/admin/articles/${d.id}`} className="block py-1 font-medium wrap-anywhere no-underline hover:text-accent">
                {d.data.title}
              </Link>
              <p className="flex flex-wrap items-center gap-x-3 text-xs text-muted">
                {formatDate(d.data.date)} <span>{categories[d.data.category]}</span> {!d.published && <Draft />}
              </p>
            </div>
            {d.published && (
              <a href={`/niitlel/${d.id}`} target="_blank" className="inline-flex min-h-11 items-center text-sm text-muted max-sm:col-start-2">
                Сайтад үзэх
              </a>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
