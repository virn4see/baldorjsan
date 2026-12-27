import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { SubmitForm } from "@/components/submit-form";
import { site } from "@/data/site";
import { canSubmit } from "@/lib/content";

export const metadata: Metadata = {
  title: "Холбоо барих",
  description: "Балдорж сантай холбогдох, шагналд бүтээл илгээх.",
};

export default async function Page() {
  const live = await canSubmit();
  const rows = [
    { k: "Имэйл", v: <a href={`mailto:${site.email}`}>{site.email}</a> },
    { k: "Утас", v: <a href={`tel:+976${site.phone}`}>+976 {site.phoneDisplay}</a> },
    { k: "Хаяг", v: site.address },
    {
      k: "Сошиал",
      v: (
        <a href={site.facebook} target="_blank" rel="noopener">
          Facebook хуудас
        </a>
      ),
    },
  ];
  return (
    <>
      <PageHead title="Холбоо барих">Шагналд бүтээл илгээх, хандив өгөх, хамтран ажиллах талаар бидэнд бичээрэй.</PageHead>
      <section className="wrap grid gap-16 pb-32 lg:grid-cols-[1fr_1.3fr] lg:gap-28">
        <dl className="border-t border-line">
          {rows.map((r) => (
            <div key={r.k} className="border-b border-line py-5">
              <dt className="ui mb-1 text-xs text-muted">{r.k}</dt>
              <dd className="text-lg leading-snug">{r.v}</dd>
            </div>
          ))}
        </dl>
        <div id="ilgeekh" className="rounded-2xl bg-card p-7 sm:p-10">
          <h2 className="mb-3.5 text-2xl">Бүтээл илгээх</h2>
          <p className="ui mb-8 max-w-[56ch] text-sm text-muted">
            {live
              ? "Бүтээлийнхээ нэр, холбоосыг бичээд илгээнэ үү. Файлаар өгөх бол имэйлээр явуулж болно."
              : "Маягтыг бөглөөд “Имэйл бэлтгэх” товчийг дарахад таны имэйл програм нээгдэж, мэдээлэл бөглөгдсөн захидал бэлэн болно. Бүтээлийнхээ файл эсвэл холбоосыг захидалд хавсаргана уу."}
          </p>
          <SubmitForm live={live} />
        </div>
      </section>
    </>
  );
}
