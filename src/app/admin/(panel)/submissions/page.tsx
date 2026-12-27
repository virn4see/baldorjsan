import type { Metadata } from "next";
import Link from "next/link";
import { deleteSubmission, updateSubmission } from "@/app/admin/actions";
import { AdminForm, DeleteButton, Field } from "@/components/admin/form";
import { inputClass } from "@/components/admin/input";
import { Head, stamp } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { SUBMISSION_STATUS, type SubmissionStatus } from "@/lib/content-types";
import { query } from "@/lib/db";

export const metadata: Metadata = { title: "Ирсэн бүтээл" };

type Row = { id: number; type: string; name: string; outlet: string; phone: string; email: string; work: string; status: SubmissionStatus; note: string; created_at: Date };
const PER_PAGE = 30;

/** Only http(s) addresses become links; everything else stays text. */
function Work({ text }: { text: string }) {
  return text.split(/(https?:\/\/[^\s<>"]+)/).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} target="_blank" rel="noreferrer nofollow" className="text-accent">
        {part}
      </a>
    ) : (
      part
    ),
  );
}

export default async function Page({ searchParams }: PageProps<"/admin/submissions">) {
  await requireUser();
  const p = await searchParams;
  const status = typeof p.tuluv === "string" && Object.hasOwn(SUBMISSION_STATUS, p.tuluv) ? (p.tuluv as SubmissionStatus) : null;
  const page = Math.min(10000, Math.max(1, Number(p.khuudas) || 1) | 0);
  const counts = Object.fromEntries((await query<{ status: string; n: number }>("select status, count(*)::int as n from submissions group by status")).map((r) => [r.status, r.n]));
  const rows = await query<Row>("select * from submissions where $1::text is null or status = $1 order by created_at desc, id desc limit $2 offset $3", [status, PER_PAGE + 1, (page - 1) * PER_PAGE]);
  const href = (s: string | null, n = 1) => `/admin/submissions?${new URLSearchParams({ ...(s && { tuluv: s }), ...(n > 1 && { khuudas: String(n) }) })}`;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return (
    <>
      <Head title="Ирсэн бүтээл" ok={p.ok as string} />
      <div className="mb-6 flex flex-wrap gap-2">
        {([[null, "Бүгд"], ...Object.entries(SUBMISSION_STATUS)] as [SubmissionStatus | null, string][]).map(([key, label]) => (
          <Link
            key={label}
            href={href(key)}
            aria-current={status === key ? "true" : undefined}
            className="inline-flex min-h-10 items-center rounded-full border border-line px-3.5 text-sm no-underline aria-[current=true]:border-ink aria-[current=true]:bg-ink aria-[current=true]:text-white"
          >
            {label} <span className="tabular ml-1.5 opacity-65">{key ? (counts[key] ?? 0) : total}</span>
          </Link>
        ))}
      </div>
      {rows.length === 0 && <p className="border-y border-line py-10 text-muted">Энд харуулах бүтээл алга. Холбоо барих хуудасны маягтаар илгээсэн бүтээл энд ирнэ.</p>}
      <ul className="divide-y divide-line border-y border-line empty:hidden">
        {rows.slice(0, PER_PAGE).map((r) => (
          <li key={r.id} className="grid gap-6 py-7 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div className="wrap-anywhere">
              <p className="text-xs text-muted">
                {stamp(r.created_at)}, {r.type}
              </p>
              <h2 className="mt-1 font-sans text-lg font-semibold">{r.name}</h2>
              <p className="text-sm text-muted">{r.outlet}</p>
              <p className="mt-3 whitespace-pre-wrap">
                <Work text={r.work} />
              </p>
              <p className="mt-3 flex flex-wrap gap-x-5 text-sm">
                {r.phone && (
                  <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-11 items-center">
                    {r.phone}
                  </a>
                )}
                {r.email && (
                  <a href={`mailto:${encodeURIComponent(r.email)}`} className="inline-flex min-h-11 items-center">
                    {r.email}
                  </a>
                )}
              </p>
            </div>
            <div>
              <AdminForm key={`${r.status}-${r.note}`} action={updateSubmission} quiet className="grid gap-4">
                <input type="hidden" name="id" value={r.id} />
                <Field label="Төлөв">
                  <select name="status" defaultValue={r.status} className={inputClass}>
                    {Object.entries(SUBMISSION_STATUS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Тэмдэглэл" hint="Зөвхөн удирдлагад харагдана.">
                  <textarea name="note" rows={2} maxLength={2000} defaultValue={r.note} className={`${inputClass} resize-y`} />
                </Field>
              </AdminForm>
              <div className="mt-2">
                <DeleteButton action={deleteSubmission} fields={{ id: r.id }} />
              </div>
            </div>
          </li>
        ))}
      </ul>
      <nav aria-label="Хуудас" className="mt-6 flex gap-6 text-sm">
        {page > 1 && (
          <Link href={href(status, page - 1)} className="inline-flex min-h-11 items-center">
            Шинэ рүү
          </Link>
        )}
        {rows.length > PER_PAGE && (
          <Link href={href(status, page + 1)} className="inline-flex min-h-11 items-center">
            Хуучин руу
          </Link>
        )}
      </nav>
    </>
  );
}
