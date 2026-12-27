import type { Metadata } from "next";
import Link from "next/link";
import { Img } from "@/components/img";
import { PageHead } from "@/components/page-head";
import { getYears } from "@/lib/content";
import { mediaLabel } from "@/lib/content-types";

export const metadata: Metadata = {
  title: "Видео",
  description: "Балдорж шагнал гардуулах ёслол болон шагналт телевизийн бүтээлүүд.",
};

export default async function Page() {
  const tv = (await getYears()).flatMap((y) => y.entries.filter((h) => h.media === "tv").map((h) => ({ ...h, year: y.year })));
  return (
    <>
      <PageHead title="Видео">Шагнал гардуулах ёслолын бичлэг, шагналт телевизийн нэвтрүүлгүүд.</PageHead>

      <section className="wrap">
        <div className="relative aspect-video max-h-[72vh] w-full overflow-hidden rounded-2xl bg-ground">
          <Img name="ceremony-2019-stage" alt="" sizes="(min-width: 1344px) 1240px, 100vw" className="size-full object-cover brightness-[0.55]" />
          <div className="absolute inset-x-[clamp(1.25rem,4vw,3rem)] bottom-[clamp(1.25rem,4vw,3rem)] text-white">
            <p className="max-w-[20ch] text-2xl">2019 оны Балдорж шагнал гардуулах ёслол</p>
            <p className="ui mt-2.5 text-sm text-white/85">Бичлэгийн холбоосыг оруулсны дараа энд тоглуулагч харагдана.</p>
          </div>
        </div>
      </section>

      <section className="section-y" aria-labelledby="tv-h">
        <div className="wrap">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <h2 id="tv-h" className="text-2xl">
              Шагналт телевизийн бүтээлүүд
            </h2>
            <p className="ui text-sm text-muted">
              {tv.length} бүтээл, {mediaLabel.tv.toLowerCase()}
            </p>
          </div>
          <ul className="mb-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {tv.map((e) => (
              <li key={`${e.year}-${e.names}`}>
                <Link href={e.article ? `/niitlel/${e.article}` : "/shagnal"} className="group grid grid-cols-[5ch_1fr] gap-x-4 gap-y-1 border-t border-line py-5 no-underline">
                  <span className="tabular row-span-2 text-accent">{e.year}</span>
                  <span className="group-hover:text-accent">{e.names}</span>
                  <span className="text-sm text-muted">{e.works}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="todo">Эдгээр бүтээл анх DVD-ээр түгээгдсэн. YouTube эсвэл Facebook дээрх бичлэгийн холбоосыг бүтээл бүрт нэмж оруулна.</p>
        </div>
      </section>
    </>
  );
}
