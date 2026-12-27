import Link from "next/link";
import { ArticleCard } from "@/components/article-card";
import { Arrow } from "@/components/arrow";
import { Categories } from "@/components/home/categories";
import { Hero } from "@/components/home/hero";
import { LaureateCarousel } from "@/components/home/laureate-carousel";
import { Numbers } from "@/components/home/numbers";
import { Steps } from "@/components/home/steps";
import { Img } from "@/components/img";
import { Reveal } from "@/components/reveal";
import { getArticles, getEvents, getYears } from "@/lib/content";
import { awardStats } from "@/lib/stats";

/**
 * Below the teal hero the sections alternate white and a teal band (data-band):
 * programmes, laureates (band), numbers, how to submit (band), events, news (band), heritage, then the footer.
 */
export default async function Page() {
  const [articles, allEvents, years] = await Promise.all([getArticles(), getEvents(), getYears()]);
  // critiques and essays have their own columns under the hero
  const latest = articles.filter((a) => a.images.length && a.category !== "shuumj" && a.category !== "esee").slice(0, 4);
  const events = allEvents.filter((e) => e.home).reverse().slice(0, 4);

  return (
    <>
      <Hero />

      <Categories articles={articles} years={years} />

      <LaureateCarousel years={years} />

      <Numbers stats={awardStats(years)} />

      <Steps />

      {/* Events: the foundation's work beyond the award */}
      <section className="section-tight" aria-labelledby="events-h">
        <div className="wrap">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <h2 id="events-h" className="text-section">
              Үйл явдал
            </h2>
            <Link href="/tetgeleg" className="more">
              Тэтгэлэг, тусламжийн түүх <Arrow />
            </Link>
          </div>
          <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {events.map((x) => (
              <figure key={x.id}>
                <Reveal className="aspect-[4/3] overflow-hidden bg-line/40">
                  <Img name={x.image} alt={x.title} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="size-full object-cover" />
                </Reveal>
                <figcaption className="mt-3 text-sm leading-snug">
                  <span className="tabular mr-2.5 font-medium text-accent">{x.year}</span>
                  {x.title}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* News */}
      <section data-band className="section-tight" aria-labelledby="news-h">
        <div className="wrap">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <h2 id="news-h" className="text-section">
              Мэдээ
            </h2>
            <Link href="/medee" className="more">
              Бүх мэдээ <Arrow />
            </Link>
          </div>
          <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {latest.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </div>
      </section>

      {/* Heritage */}
      <section className="section-tight" aria-labelledby="ov-h">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-24">
          <Reveal className="aspect-[3/2] overflow-hidden bg-line/40">
            <Img name="newsroom-team" alt="“Өнөөдөр” сонины хамт олон" sizes="(min-width: 1024px) 50vw, 100vw" archival className="size-full object-cover" />
          </Reveal>
          <div>
            <h2 id="ov-h" className="text-section">
              “Балдоржийн школ”
            </h2>
            <p className="mt-6 max-w-[46ch] text-muted">
              Ц.Балдорж “Өнөөдөр” сонин, Монгол Ньюс группийг үүсгэн байгуулж, олон үеийн сэтгүүлчийг төрүүлсэн. Монголын хамгийн нэр хүндтэй сэтгүүлчдийн
              олонх нь “Өнөөдөр”-өөс угшилтай. Энэ өвийг сан хадгалж, үргэлжлүүлдэг.
            </p>
            <Link href="/ov" className="more mt-8">
              Өв, гэрэл зургийн сан <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
