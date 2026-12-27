import type { Metadata } from "next";
import Link from "next/link";
import { Draft, Head } from "@/components/admin/ui";
import { list } from "@/lib/admin-data";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Шагналын жилүүд" };

export default async function Page({ searchParams }: PageProps<"/admin/awards">) {
  await requireUser();
  const { ok } = await searchParams;
  const docs = (await list("award")).sort((a, b) => b.data.year - a.data.year);
  return (
    <>
      <Head title="Шагналын жилүүд" ok={ok as string}>
        <Link href="/admin/awards/new" className="btn">
          Жил нэмэх
        </Link>
      </Head>
      <p className="mb-6 max-w-[65ch] text-sm text-muted">Энд засахад нүүр хуудасны шагналтнууд, шагналын хуудасны хүснэгт, тоон мэдээ бүгд хамт шинэчлэгдэнэ.</p>
      <ul className="divide-y divide-line border-y border-line">
        {docs.map((d) => {
          const first = d.data.entries.find((e) => e.place === "first");
          return (
            <li key={d.id}>
              <Link href={`/admin/awards/${d.id}`} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-4 py-4 no-underline hover:text-accent">
                <span className="tabular font-semibold">{d.data.year}</span>
                <span>
                  <span className="block font-medium">
                    {first?.names} {!d.published && <Draft />}
                  </span>
                  <span className="text-sm text-muted">
                    {first?.outlet}
                    {d.data.entries.length > 1 ? `, нийт ${d.data.entries.length} шагналтан` : ""}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
