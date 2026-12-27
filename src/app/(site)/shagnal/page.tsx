import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/arrow";
import { Numbers } from "@/components/home/numbers";
import { Img } from "@/components/img";
import { LaureateIndex } from "@/components/laureate-index";
import { PageHead } from "@/components/page-head";
import { Reveal } from "@/components/reveal";
import { topTen } from "@/data/laureates";
import { getYears } from "@/lib/content";
import type { Honor } from "@/lib/content-types";
import { awardStats } from "@/lib/stats";

export const metadata: Metadata = {
  title: "Балдорж шагнал",
  description: "2009 оноос хойш олгож буй Балдорж шагналын шагналтнууд, дэд байр, шилдэг арав.",
};

const link = (e: Honor) => (e.article ? `/niitlel/${e.article}` : undefined);

function EntryBlock({ e, big = false }: { e: Honor; big?: boolean }) {
  const href = link(e);
  const name = <span className={big ? "font-serif text-lg leading-snug font-medium" : "font-serif text-base font-medium"}>{e.names}</span>;
  return (
    <div className="[&+&]:mt-4 [&+&]:border-t [&+&]:border-line [&+&]:pt-4">
      {href ? (
        <Link href={href} className="block no-underline hover:text-accent">
          {name}
        </Link>
      ) : (
        <span className="block">{name}</span>
      )}
      {e.outlet && <span className="ui block text-xs text-muted">{e.outlet}</span>}
      <span className="mt-1.5 block text-sm text-muted">{e.works}</span>
    </div>
  );
}

export default async function Page() {
  const years = await getYears();
  const stats = awardStats(years);
  const rows = [...years].reverse();

  return (
    <>
      <PageHead title="Балдорж шагнал">
        Монголын сэтгүүл зүйн шилдэг бүтээлд 2009 оноос хойш олгож буй шагнал. Салбарын бусад урамшууллаас ялгарах онцлог нь сэтгүүлчийн эр зориг, авьяасыг
        өндрөөр үнэлдэгт оршино.
      </PageHead>

      <section className="wrap grid items-end gap-12 pb-[clamp(2.75rem,5vw,4.5rem)] lg:grid-cols-[1.5fr_1fr] lg:gap-24">
        <figure>
          <Reveal className="aspect-[16/10] overflow-hidden bg-line/40">
            <Img name="ceremony-2018-group" alt="2018 оны Балдорж шагналтнууд" sizes="(min-width: 1024px) 60vw, 100vw" eager className="size-full object-cover" />
          </Reveal>
          <figcaption className="ui mt-2.5 text-xs text-muted">2018 оны Балдорж шагнал гардуулах ёслол</figcaption>
        </figure>
        <div className="prose-mn">
          <p className="text-lg">
            Монголын сэтгүүл зүйн хөгжлийг дэмжих, чөлөөт хэвлэлийн зоримог дуу хоолойг олон нийтэд хүргэх зорилгоор Балдорж сан энэ шагналыг бий болгосон.
          </p>
          <p className="text-muted">
            Бүтэн жилийн турш сэтгүүлчид бүтээлээ сойж, шүүгчид дөрвөн удаа хуралдан, улирал бүр шилдэг арвыг тодруулдаг. Жилийн нэгдсэн дүнг ёслолын үеэр
            зарлахад Монголын үе үеийн Төрийн тэргүүн, УИХ-ын гишүүд, төр, нийгмийн зүтгэлтнүүд хүрэлцэн ирдэг.
          </p>
          <Link href="/holboo-barih#ilgeekh" className="more">
            Бүтээлээ нэр дэвшүүлэх <Arrow />
          </Link>
        </div>
      </section>

      <section id="shagnaltnuud" className="section-tight bg-card" aria-labelledby="t-h">
        <div className="wrap">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-t border-ink pt-8">
            <h2 id="t-h" className="text-2xl">
              Балдорж шагналтнууд
            </h2>
            <p className="ui text-sm text-muted">{stats.firstYear}–{stats.lastYear} он, {stats.rounds} удаагийн шалгаруулалт</p>
          </div>
          <LaureateIndex years={years} />
        </div>
      </section>

      <Numbers stats={stats} />

      <section id="dun" className="section-tight bg-card" aria-labelledby="r-h">
        <div className="wrap">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-t border-ink pt-8">
            <h2 id="r-h" className="text-2xl">
              Он оны дүн
            </h2>
            <p className="ui text-sm text-muted">Тэргүүн байр, дэд байр, тусгай байр</p>
          </div>
          <table className="results w-full border-collapse text-left">
            <thead className="ui text-xs text-muted max-md:hidden">
              <tr className="border-b border-ink">
                <th scope="col" className="pr-5 pb-3 font-medium">
                  Он
                </th>
                <th scope="col" className="pr-5 pb-3 font-medium">
                  Тэргүүн байр
                </th>
                <th scope="col" className="pb-3 font-medium">
                  Дэд байр, тусгай байр
                </th>
              </tr>
            </thead>
            <tbody className="max-md:block">
              {rows.map((y) => (
                <tr key={y.year} className="border-b border-ink align-top max-md:block max-md:py-5">
                  <th scope="row" className="py-5 pr-6 font-normal max-md:flex max-md:items-baseline max-md:gap-3 max-md:py-0 max-md:pb-2.5 md:w-[12%]">
                    <span className="tabular block font-display text-2xl leading-none text-accent">{y.year}</span>
                    <span className="ui text-xs text-muted">{y.edition} дахь удаа</span>
                  </th>
                  <td className="py-5 pr-6 max-md:block max-md:py-0 md:w-[44%]">
                    <EntryBlock e={y.first} big />
                  </td>
                  <td className="py-5 max-md:mt-4 max-md:block max-md:border-l-2 max-md:border-line max-md:py-0 max-md:pl-3.5 md:w-[44%]">
                    {y.others.map((e) => (
                      <EntryBlock key={e.names} e={e} />
                    ))}
                    {y.others.length === 0 && <span className="ui text-sm text-muted">{y.note ?? "Мэдээлэл оруулна"}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="shildguud" className="section-tight" aria-labelledby="s-h">
        <div className="wrap">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-t border-ink pt-8">
            <h2 id="s-h" className="text-2xl">
              Шилдгүүд
            </h2>
            <Link href="/medee?angilal=shildeg-10" className="more">
              Шилдэг аравын бүтээлүүд <Arrow />
            </Link>
          </div>
          <div className="mb-10 grid gap-12 md:grid-cols-2">
            {topTen.map((t) => (
              <div key={t.title} className="rounded-2xl bg-card p-8">
                <h3 className="mb-5 text-xl">{t.title}</h3>
                <ol className="mb-6 list-decimal space-y-2.5 pl-6 text-sm marker:text-accent">
                  {t.items.map((it, i) => (
                    <li key={it} className="pl-1.5">
                      {t.articles?.[i] ? (
                        <Link href={`/niitlel/${t.articles[i]}`} className="hover:text-accent">
                          {it}
                        </Link>
                      ) : (
                        it
                      )}
                    </li>
                  ))}
                </ol>
                {t.article && (
                  <Link href={`/niitlel/${t.article}`} className="more">
                    Дэлгэрэнгүй <Arrow />
                  </Link>
                )}
              </div>
            ))}
          </div>
          <p className="todo">Бусад оны шилдэг аравын жагсаалтыг архиваас нөхөж оруулна.</p>
        </div>
      </section>

      <section className="section-tight bg-card" aria-labelledby="c-h">
        <div className="wrap grid items-start gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-24">
          <div>
            <h2 id="c-h" className="mb-5 text-2xl">
              Шүүмжийн уралдаан
            </h2>
            <p className="mb-5 max-w-[48ch] text-muted">
              Сан Балдорж шагналт бүтээлүүдэд хийсэн шүүмж, сэтгүүл зүйн шүүмж судлалын уралдааныг 2018 оноос зохион байгуулж, шүүмжийн хурал хийдэг. 2020 онд
              “Ковид-19-ийн үеийн сэтгүүл зүй” сэдвээр шүүмжийн уралдаан болсон.
            </p>
            <p className="todo">Уралдааны шагналтнууд, бүтээлийн жагсаалтыг оруулна.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Reveal className="aspect-[4/5] overflow-hidden bg-line/40">
              <Img name="critique-covid" alt="Шүүмжийн уралдааны тэргүүн байр, Б.Баярбаясгалан" sizes="(min-width: 1024px) 28vw, 50vw" className="size-full object-cover" />
            </Reveal>
            <Reveal className="aspect-[4/5] overflow-hidden bg-line/40">
              <Img name="critique-2020" alt="2020 оны шүүмжийн уралдааны шагналтнууд" sizes="(min-width: 1024px) 28vw, 50vw" className="size-full object-cover" />
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
