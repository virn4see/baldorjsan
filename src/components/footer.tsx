import Link from "next/link";
import { nav, site } from "@/data/site";
import { BackToTop } from "./back-to-top";
import { Emblem } from "./emblem";

const link = "inline-block py-1 no-underline transition-colors duration-150 hover:text-on-ground-strong";

/**
 * The logo with the foundation's sentence beside it, then the menu and the contacts in two short columns.
 * The emblem keeps its brown on a cream oval here (--color-logo-plate in [data-footer]).
 */
export function Footer() {
  return (
    <footer data-footer data-theme="ground" className="ui bg-ground text-sm text-on-ground-2">
      <div className="wrap">
        <div className="grid gap-x-12 gap-y-11 pt-16 pb-12 md:grid-cols-2 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,0.9fr)_minmax(0,1.2fr)]">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-7 md:col-span-2 lg:col-span-1">
            <Link href="/" className="flex shrink-0 items-center gap-3 text-on-ground-strong no-underline" aria-label={`${site.nameEn}, нүүр хуудас`}>
              <Emblem className="block h-14 w-auto text-logo" />
              <span lang="en" className="font-display text-[1.3rem] leading-[1.05] tracking-tight">
                Baldorj
                <br />
                Foundation
              </span>
            </Link>
            <p className="max-w-[38ch] leading-relaxed sm:border-l sm:border-ground-2 sm:pl-7">
              Монгол Улсын Соёлын гавьяат зүтгэлтэн Ц.Балдоржийн үйлсийг үргэлжлүүлэх зорилгоор 2008 онд байгуулагдсан, ашгийн бус, төрийн бус байгууллага.
            </p>
          </div>

          <nav aria-label="Хөлийн цэс">
            <ul className="space-y-1">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={`font-medium text-on-ground ${link}`}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <address className="not-italic">
            <Link href="/holboo-barih" className={`font-medium text-on-ground ${link}`}>
              Холбоо барих
            </Link>
            <ul className="mt-1 space-y-1">
              <li>
                <a href={`mailto:${site.email}`} className={link}>
                  {site.email}
                </a>
              </li>
              <li>
                <a href={`tel:+976${site.phone}`} className={link}>
                  +976 {site.phoneDisplay}
                </a>
              </li>
              <li className="max-w-[34ch] py-1">{site.address}</li>
              <li>
                <a href={site.facebook} target="_blank" rel="noopener" className={link}>
                  Facebook хуудас
                </a>
              </li>
            </ul>
          </address>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-ground-2 pt-5 pb-7 text-xs">
          <span>© 2008–2026 Балдорж сан</span>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
