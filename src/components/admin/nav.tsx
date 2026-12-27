"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav({ owner, fresh }: { owner: boolean; fresh: number }) {
  const path = usePathname();
  const items: [string, string][] = [
    ["/admin", "Эхлэл"],
    ["/admin/submissions", "Ирсэн бүтээл"],
    ["/admin/articles", "Мэдээ, нийтлэл"],
    ["/admin/awards", "Шагналын жилүүд"],
    ["/admin/events", "Үйл явдал"],
    ["/admin/photos", "Гэрэл зураг"],
    ...(owner ? [["/admin/users", "Хэрэглэгчид"] as [string, string]] : []),
    ["/admin/account", "Нууц үг"],
  ];
  return (
    <nav aria-label="Удирдлагын цэс" className="flex flex-wrap gap-1 lg:flex-col">
      {items.map(([href, label]) => {
        const on = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 text-sm no-underline hover:bg-band aria-[current=page]:bg-ink aria-[current=page]:text-white"
          >
            {label}
            {href === "/admin/submissions" && fresh > 0 && <span className="tabular rounded-full bg-accent px-2 text-xs font-medium text-white">{fresh}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
