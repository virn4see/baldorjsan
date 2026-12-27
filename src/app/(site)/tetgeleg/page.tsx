import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/article-card";
import { Arrow } from "@/components/arrow";
import { AidTimeline } from "@/components/aid-timeline";
import { Img } from "@/components/img";
import { PageHead } from "@/components/page-head";
import { Reveal } from "@/components/reveal";
import { getArticles, getEvents } from "@/lib/content";

export const metadata: Metadata = {
  title: "Тэтгэлэг болон мэдээлэл",
  description: "Балдорж сангийн тэтгэлэгт хөтөлбөр, тусламж дэмжлэг, мэдээ мэдээлэл.",
};

export default async function Page() {
  const [articles, events] = await Promise.all([getArticles(), getEvents()]);
  const news = articles.filter((a) => a.category === "medeelel").slice(0, 6);
  return (
    <>
      <PageHead title="Тэтгэлэг болон мэдээлэл">Сан сэтгүүлчийн төсөл, судалгааг санхүүжүүлж, оюутан, сургууль, хүүхдүүдэд дэмжлэг үзүүлдэг.</PageHead>

      <section className="wrap grid items-center gap-12 pb-28 lg:grid-cols-[1.3fr_1fr] lg:gap-24">
        <figure>
          <Reveal className="aspect-[3/2] overflow-hidden bg-line/40">
            <Img name="laureate-2020" alt="Эргэлт.мн сайтын баг тэтгэлгээ гардан авч байна" sizes="(min-width: 1024px) 55vw, 100vw" eager className="size-full object-cover" />
          </Reveal>
          <figcaption className="ui mt-2.5 text-xs text-muted">Эргэлт.мн сайтын баг, 2020 оны 10-р сар</figcaption>
        </figure>
        <div>
          <p className="ui text-sm text-muted">Сэтгүүлчийн төслийн тэтгэлэг, 2020</p>
          <h2 className="mt-2.5 mb-6 text-2xl">“Ковид-19 ба Монголчуудын амьдрал”</h2>
          <div className="prose-mn text-muted">
            <p>
              Цар тахлаас үүдэн Монголын нийгэм, эдийн засаг, гэр бүл, хувь хүний амьдралд гарсан өөрчлөлтийг баримтжуулж, гарц шийдэл хайх сэтгүүлчийн бүтээлийн
              зардлыг санхүүжүүлэх зорилгоор сан төсөл шалгаруулсан.
            </p>
            <p>Ирсэн 15 төслөөс Эргэлт.мн сайтын төсөл шалгарч, 30 сая төгрөгийн тэтгэлэг хүртсэн. Тэтгэлгийг Монгол Улсын Ерөнхийлөгч Х.Баттулга гардуулсан.</p>
          </div>
          {/* 15 entries, 1 selected */}
          <div className="mt-8" role="img" aria-label="Ирсэн 15 төслөөс 1 нь шалгарсан">
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: 15 }, (_, i) => (
                <span key={i} className={`size-4 rounded-full ${i === 0 ? "bg-accent" : "border-2 border-line"}`} />
              ))}
            </div>
            <p className="ui mt-2.5 text-xs text-muted">15 төсөл ирснээс 1 нь шалгарав</p>
          </div>
          <Link href="/niitlel/26" className="more mt-8">
            Мэдээг унших <Arrow />
          </Link>
        </div>
      </section>

      <AidTimeline events={events} />

      <section className="section-y" aria-labelledby="news-h">
        <div className="wrap">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <h2 id="news-h" className="text-2xl">
              Мэдээлэл
            </h2>
            <Link href="/medee?angilal=medeelel" className="more">
              Бүх мэдээлэл <Arrow />
            </Link>
          </div>
          <div className="grid gap-x-7 gap-y-12 md:grid-cols-3">
            {news.map((a) => (
              <ArticleCard key={a.id} article={a} sizes="(min-width: 768px) 33vw, 100vw" />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
