"use client";

import { useEffect, useState } from "react";

/** Sticky in-page navigation; highlights the section in view. */
export function SubNav({ items }: { items: { id: string; label: string }[] }) {
  const [current, setCurrent] = useState(items[0]?.id);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    for (const it of items) {
      const el = document.getElementById(it.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="Энэ хуудсанд" className="lg:sticky lg:top-28 lg:self-start">
      <ul className="ui flex flex-wrap gap-2 lg:block lg:border-l lg:border-line">
        {items.map((it) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              aria-current={current === it.id ? "true" : undefined}
              className="block rounded-full border border-line px-3.5 py-1.5 text-sm text-muted no-underline transition-colors hover:text-ink aria-[current]:border-ink aria-[current]:text-ink lg:-ml-px lg:rounded-none lg:border-0 lg:border-l-2 lg:border-transparent lg:py-2 lg:pl-4.5 lg:aria-[current]:border-accent"
            >
              {it.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
