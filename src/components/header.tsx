"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { nav, site } from "@/data/site";
import { Emblem } from "./emblem";
import { useTilt } from "./use-tilt";

function isActive(path: string | null, href: string) {
  if (!path) return false;
  const base = href.split(/[?#]/)[0];
  return base !== "/" && (path === base || path.startsWith(`${base}/`));
}

/** The emblem, always in its own brown: turns towards the pointer, leans back when the logo is hovered. */
function LogoMark() {
  const mark = useRef<HTMLSpanElement>(null);
  useTilt(mark);
  return (
    <span className="block [perspective:300px]">
      <span ref={mark} className="block">
        <Emblem className="block h-12 w-auto text-logo transition-[rotate] duration-500 ease-(--ease-out) group-hover/logo:rotate-[-8deg]" />
      </span>
    </span>
  );
}

/**
 * Sticky header. Over the home hero it takes the hero's ground colour (the hero sets html[data-hero="on"] while it is on
 * screen); everywhere else it is a light bar that gains a rule once the page scrolls.
 */
function HeaderView({ path }: { path: string | null }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu on navigation (path changes) and on Escape.
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setOpen(false);
  }
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      data-scrolled={scrolled || undefined}
      className="hdr group/hdr sticky top-0 z-50 border-b border-transparent bg-paper/90 backdrop-blur-md transition-[background-color,border-color,color] duration-300 data-scrolled:border-line"
    >
      <div className="wrap flex h-header items-center gap-8">
        <Link href="/" className="group/logo flex shrink-0 items-center gap-3 no-underline" aria-label={`${site.nameEn}, ${site.name}, нүүр хуудас`}>
          <LogoMark />
          <span lang="en" className="font-display text-[1.3rem] leading-[1.05] tracking-tight">
            Baldorj
            <br />
            Foundation
          </span>
        </Link>

        <nav aria-label="Үндсэн цэс" className="ml-auto hidden lg:block">
          <ul className="flex gap-1">
            {nav.map((item) => (
              <li key={item.href} className="group relative">
                <Link
                  href={item.href}
                  aria-current={isActive(path, item.href) ? "page" : undefined}
                  className="inline-flex items-center gap-1.5 rounded-md px-2 py-2.5 text-[0.8125rem] font-medium tracking-[0.04em] whitespace-nowrap uppercase no-underline transition-colors hover:bg-ink/5 aria-[current=page]:text-accent xl:text-sm min-[90rem]:px-3"
                >
                  {item.label}
                  {item.children && (
                    <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 opacity-60 transition-transform duration-200 group-focus-within:rotate-180 group-hover:rotate-180">
                      <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                    </svg>
                  )}
                </Link>
                {item.children && (
                  <ul className="invisible absolute top-full left-0 min-w-64 origin-top-left group-last:right-0 group-last:left-auto group-last:origin-top-right translate-y-1 scale-[0.98] rounded-xl border border-line bg-card p-2 text-ink opacity-0 shadow-[0_16px_40px_-16px_color-mix(in_srgb,var(--color-ink)_30%,transparent)] transition-[opacity,transform,visibility] duration-200 ease-(--ease-out) group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:scale-100 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} className="ui block rounded-md px-3 py-2.5 text-sm no-underline hover:bg-paper">
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <Link href="/medee#hailt" aria-label="Хайх" className="grid size-11 place-items-center rounded-full hover:bg-ink/5">
            <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5">
              <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </Link>
          <Link href="/holboo-barih#ilgeekh" className="btn hidden min-h-10! px-4.5! py-2! whitespace-nowrap xl:inline-flex">
            Бүтээл илгээх
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
            className="grid size-11 place-items-center rounded-full hover:bg-ink/5 lg:hidden"
          >
            <span className="sr-only">Цэс</span>
            <span aria-hidden="true" className="relative block h-3 w-5">
              <span className={`absolute left-0 h-[1.5px] w-5 bg-current transition-transform duration-200 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-[1.5px] w-5 bg-current transition-transform duration-200 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 top-header bottom-0 overflow-y-auto border-t border-line bg-paper pt-6 pb-12 text-ink motion-safe:animate-[menu-in_240ms_var(--ease-out)] lg:hidden">
          <nav aria-label="Гар утасны цэс" className="wrap">
            <ul>
              {[...nav, { label: "Холбоо барих", href: "/holboo-barih" }].map((item) => (
                <li key={item.href} className="border-b border-line py-3.5">
                  <Link href={item.href} className="block py-1 text-lg font-medium tracking-[0.04em] uppercase no-underline">
                    {item.label}
                  </Link>
                  {"children" in item && item.children && (
                    <ul className="mt-2">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className="block py-2 text-base text-muted no-underline">
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
            <Link href="/holboo-barih#ilgeekh" className="btn mt-7 w-full">
              Бүтээл илгээх
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

function HeaderWithPath() {
  return <HeaderView path={usePathname()} />;
}

/** usePathname suspends while routes prerender (cacheComponents): the fallback is the same header without an active item. */
export function Header() {
  return (
    <Suspense fallback={<HeaderView path={null} />}>
      <HeaderWithPath />
    </Suspense>
  );
}
