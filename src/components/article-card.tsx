import Link from "next/link";
import { type ArticleMeta, categories, formatDate } from "@/lib/content-types";
import { Img } from "./img";

export function ArticleCard({
  article: a,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw",
  dark = false,
}: {
  article: ArticleMeta;
  sizes?: string;
  dark?: boolean;
}) {
  return (
    <article className="group relative flex flex-col gap-3">
      {a.images[0] && (
        <div className={`mb-1.5 aspect-[3/2] overflow-hidden rounded-xl ${dark ? "bg-ground-2" : "bg-line/40"}`}>
          <Img name={a.images[0]} alt="" sizes={sizes} className="size-full object-cover transition-transform duration-700 ease-(--ease-out) group-hover:scale-[1.04]" />
        </div>
      )}
      <p className={`ui flex flex-wrap gap-x-3.5 gap-y-1 text-xs ${dark ? "text-on-ground-2" : "text-muted"}`}>
        <span className={dark ? "text-accent-soft" : "text-accent"}>{categories[a.category]}</span>
        <time dateTime={a.date}>{formatDate(a.date)}</time>
      </p>
      <h3 className="clamp-4 text-base leading-snug tracking-normal">
        <Link href={`/niitlel/${a.id}`} className={`stretch no-underline transition-colors ${dark ? "group-hover:text-accent-soft" : "group-hover:text-accent"}`}>
          {a.title}
        </Link>
      </h3>
    </article>
  );
}
