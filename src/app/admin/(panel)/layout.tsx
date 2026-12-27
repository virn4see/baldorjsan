import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/nav";
import { Emblem } from "@/components/emblem";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { logout } from "../actions";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const [{ n }] = await query<{ n: number }>("select count(*)::int as n from submissions where status = 'new'");
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="bg-card p-4 lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:overflow-y-auto lg:p-5">
        <p className="mb-4 flex items-center gap-3 px-3 text-sm font-semibold lg:mb-8">
          <Emblem className="h-10 w-auto text-logo" />
          Балдорж сан, удирдлага
        </p>
        <AdminNav owner={user.owner} fresh={n} />
        <div className="mt-3 flex flex-wrap items-center gap-x-5 px-3 text-sm text-muted lg:mt-auto lg:block lg:pt-6">
          <p className="wrap-anywhere">{user.name}</p>
          {/* a full page load, so the site always shows what was just saved */}
          <a href="/" target="_blank" className="inline-flex min-h-11 items-center lg:mr-5">
            Сайт үзэх
          </a>
          <form action={logout} className="inline">
            <button className="min-h-11 cursor-pointer underline">Гарах</button>
          </form>
        </div>
      </div>
      <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="max-w-4xl">{children}</div>
      </main>
    </div>
  );
}
