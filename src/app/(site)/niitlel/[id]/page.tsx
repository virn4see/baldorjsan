import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/article-card";
import { Arrow } from "@/components/arrow";
import { Blocks } from "@/components/blocks";
import { Img } from "@/components/img";
import { ReadingProgress } from "@/components/reading-progress";
import { Reveal } from "@/components/reveal";
import { ShareButtons } from "@/components/share-buttons";
import { SplitTitle } from "@/components/split-title";
import { articleSeed } from "@/data/articles";
import { getArticle, getArticles } from "@/lib/content";
import { categories, formatDate } from "@/lib/content-types";
import { imgSrc } from "@/lib/images";

export async function generateStaticParams() {
  const list = await getArticles();
  // never empty: Next needs one sample page to check the route
  return (list.length ? list : articleSeed.slice(0, 1)).map((a) => ({ id: String(a.id) }));
}

export async function generateMetadata({ params }: PageProps<"/niitlel/[id]">): Promise<Metadata> {
  const a = await getArticle(Number((await params).id));
  if (!a) return {};
  return {
    title: a.title,
    description: a.summary || a.title,
    openGraph: a.images[0] ? { images: [imgSrc(a.images[0])] } : undefined,
  };
}

export default async function Page({ params }: PageProps<"/niitlel/[id]">) {
  const a = await getArticle(Number((await params).id));
  if (!a) notFound();

  const hasLede = a.blocks[0]?.type === "p" && a.blocks[0].text.length > 60;
  const lede = hasLede ? a.blocks[0] : null;
  const rest = hasLede ? a.blocks.slice(1) : a.blocks;
  const [hero, ...gallery] = a.images;
  const related = (await getArticles()).filter((x) => x.id !== a.id && x.category === a.category).slice(0, 3);
  const words = a.blocks.reduce((n, b) => n + b.text.split(" ").length, 0);
  const readMin = Math.max(1, Math.round(words / 200));

  return (
    <>
      <ReadingProgress />
      <article className="pb-28">
        <header className="wrap pt-[clamp(2rem,5vw,4.5rem)]">
          <Link href={`/medee?angilal=${a.category}`} className="more mb-7">
            <Arrow dir="left" /> {categories[a.category]}
          </Link>
          <SplitTitle className="max-w-[22ch] text-3xl tracking-tighter">{a.title}</SplitTitle>
        </header>

        <div className="wrap mt-[clamp(2.5rem,5vw,4.5rem)] grid gap-x-24 gap-y-8 md:grid-cols-[1fr_2fr]">
          <dl className="ui flex flex-wrap gap-x-7 gap-y-3 text-sm md:block md:divide-y md:divide-line [&>div]:md:py-3 [&>div:first-child]:md:pt-1">
            {a.author && (
              <div>
                <dt className="text-xs text-muted">Зохиогч</dt>
                <dd>{a.author}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs text-muted">Огноо</dt>
              <dd>
                <time dateTime={a.date}>{formatDate(a.date, true)}</time>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Ангилал</dt>
              <dd>
                <Link href={`/medee?angilal=${a.category}`}>{categories[a.category]}</Link>
              </dd>
            </div>
            {a.blocks.length > 3 && (
              <div>
                <dt className="text-xs text-muted">Унших хугацаа</dt>
                <dd>{readMin} минут</dd>
              </div>
            )}
          </dl>
          {lede && <p className="max-w-[42ch] font-serif text-lg leading-normal">{lede.text}</p>}
        </div>

        {hero && (
          <figure className="wrap mt-[clamp(2.5rem,5vw,4.5rem)]">
            <Reveal className="max-h-[78vh] overflow-hidden bg-line/40">
              <Img name={hero} alt={a.title} sizes="(min-width: 1344px) 1240px, 100vw" eager className="max-h-[78vh] w-full object-cover" />
            </Reveal>
          </figure>
        )}

        <div className="wrap mt-[clamp(2.5rem,5vw,4rem)] grid gap-x-24 md:grid-cols-[1fr_2fr]">
          <div className="md:col-start-2">
            <div className="prose-mn">
              <Blocks blocks={rest} />
              {a.blocks.length === 0 && (
                <p className="todo">Энэ бүтээлийн эх бичвэр хуучин сайтад зөвхөн зургаар хадгалагдсан байна. Бичвэрийг шинэ CMS-д оруулах шаардлагатай.</p>
              )}
            </div>

            {gallery.length > 0 && (
              <div className="mt-12 grid grid-cols-2 gap-4">
                {gallery.map((g) => (
                  <Reveal key={g} className="aspect-[4/3] overflow-hidden bg-line/40">
                    <Img name={g} alt="" sizes="(min-width: 768px) 30vw, 50vw" className="size-full object-cover" />
                  </Reveal>
                ))}
              </div>
            )}

            <ShareButtons id={a.id} />
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section-y bg-card" aria-labelledby="rel-h">
          <div className="wrap">
            <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
              <h2 id="rel-h" className="text-2xl">
                {categories[a.category]}
              </h2>
              <Link href={`/medee?angilal=${a.category}`} className="more">
                Бүгдийг үзэх <Arrow />
              </Link>
            </div>
            <div className="grid gap-x-7 gap-y-12 md:grid-cols-3">
              {related.map((r) => (
                <ArticleCard key={r.id} article={r} sizes="(min-width: 768px) 33vw, 100vw" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
