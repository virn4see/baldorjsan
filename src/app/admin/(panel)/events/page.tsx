import type { Metadata } from "next";
import Link from "next/link";
import { Draft, Head } from "@/components/admin/ui";
import { Img } from "@/components/img";
import { list } from "@/lib/admin-data";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Үйл явдал" };

export default async function Page({ searchParams }: PageProps<"/admin/events">) {
  await requireUser();
  const { ok } = await searchParams;
  const docs = (await list("event")).sort((a, b) => b.data.year - a.data.year || b.id - a.id);
  // the same four the home page picks
  const home = new Set(docs.filter((d) => d.published && d.data.home).slice(0, 4).map((d) => d.id));
  return (
    <>
      <Head title="Үйл явдал" ok={ok as string}>
        <Link href="/admin/events/new" className="btn">
          Нэмэх
        </Link>
      </Head>
      {docs.length === 0 && <p className="text-muted">Үйл явдал алга. “Нэмэх” товчоор эхнийхийг оруулна уу.</p>}
      <ul className="divide-y divide-line border-y border-line empty:hidden">
        {docs.map((d) => (
          <li key={d.id}>
            <Link href={`/admin/events/${d.id}`} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-4 py-3 no-underline hover:text-accent">
              <span className="aspect-[3/2] overflow-hidden rounded bg-card">
                <Img name={d.data.image} alt="" sizes="72px" className="size-full object-cover" />
              </span>
              <span>
                <span className="block font-medium wrap-anywhere">{d.data.title}</span>
                <span className="flex flex-wrap items-center gap-x-3 text-xs text-muted">
                  <span className="tabular">{d.data.year}</span>
                  {home.has(d.id) && <span>Нүүр хуудсанд гарч байгаа</span>}
                  {!d.published && <Draft />}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
