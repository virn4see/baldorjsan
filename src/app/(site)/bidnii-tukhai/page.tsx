import type { Metadata } from "next";
import Link from "next/link";
import { EmblemHalftone } from "@/components/emblem-halftone";
import { Img } from "@/components/img";
import { PageHead } from "@/components/page-head";
import { Reveal } from "@/components/reveal";
import { SubNav } from "@/components/sub-nav";
import { charterHtml } from "@/data/charter";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Бидний тухай",
  description: "Балдорж сангийн зорилго, үйл ажиллагаа, удирдлага, санхүүжилт, дүрэм.",
};

const sections = [
  { id: "zorilgo", label: "Сангийн зорилго" },
  { id: "baldorj", label: "Ц.Балдорж гэж хэн бэ?" },
  { id: "ajillagaa", label: "Бид хэрхэн ажилладаг вэ?" },
  { id: "udirdlaga", label: "Удирдлагын баг" },
  { id: "sankhuujilt", label: "Санхүүжилт" },
  { id: "durem", label: "Сангийн дүрэм" },
];

const ways = [
  {
    href: "/shagnal",
    title: "Нэрэмжит шагнал",
    body: "Монголын сэтгүүл зүйн хөгжлийг дэмжих, чөлөөт хэвлэлийн зоримог дуу хоолойг олон нийтэд хүргэх зорилгоор “Балдорж шагнал”-ыг жил бүр олгодог.",
  },
  {
    href: "/tetgeleg",
    title: "Нэрэмжит тэтгэлэг",
    body: "Сангийн зорилгод нийцсэн төсөл, сэтгүүлчийн сургалтын төлбөр, судалгааны ажлыг санхүүжүүлж, нийгэмд тустай үйл ажиллагааг урамшуулдаг.",
  },
  { href: "/ov", title: "Өвийг хамгаалах", body: "Ц.Балдоржийн бүтээл, үйл хэргийг хадгалж, мөнхжүүлэх ажлыг эрхэлдэг." },
];

function People({ count, role, lead }: { count: number; role: string; lead?: string }) {
  return (
    <ul className="mb-12 grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-x-6 gap-y-8">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <div
            className="mb-3.5 aspect-[4/5] rounded-lg bg-line/40"
            style={{
              background:
                "radial-gradient(circle at 50% 38%, var(--color-line) 0 17%, transparent 17.5%), radial-gradient(ellipse at 50% 100%, var(--color-line) 0 38%, transparent 38.5%), color-mix(in srgb, var(--color-line) 45%, var(--color-card))",
            }}
            aria-hidden="true"
          />
          <p className="text-muted">Нэр оруулна</p>
          <p className="ui text-sm text-muted">{i === 0 && lead ? lead : role}</p>
        </li>
      ))}
    </ul>
  );
}

export default function Page() {
  return (
    <>
      <PageHead title="Бидний тухай">
        Ц.Балдоржийн эхлүүлсэн их ажлыг үргэлжлүүлэх, мөнхжүүлэх зорилгоор 2008 оны хоёрдугаар сард байгуулагдсан ашгийн бус, төрийн бус байгууллага.
      </PageHead>

      <div className="wrap grid gap-12 pt-4 pb-32 lg:grid-cols-[minmax(13rem,1fr)_3fr] lg:gap-24">
        <SubNav items={sections} />

        <div className="divide-y divide-line [&>section]:py-16 [&>section:first-child]:pt-0">
          <section id="zorilgo" className="grid items-center gap-x-14 gap-y-10 md:grid-cols-[1fr_auto]">
            <div>
              <h2 className="sr-only">Сангийн зорилго</h2>
              <p className="max-w-[24em] font-display text-[clamp(1.6rem,1.2rem+1.3vw,2.4rem)] leading-[1.26] tracking-tight">{site.mission}</p>
            </div>
            <EmblemHalftone className="w-40 text-logo md:w-52" />
          </section>

          <section id="baldorj">
            <h2 className="mb-8 text-2xl">Ц.Балдорж гэж хэн бэ?</h2>
            <div className="grid items-start gap-12 md:grid-cols-[0.8fr_1.4fr]">
              <figure>
                <Reveal className="aspect-[4/5] overflow-hidden bg-line/40">
                  <Img name="baldorj-portrait" alt="Ц.Балдорж" sizes="(min-width: 768px) 28vw, 100vw" archival className="size-full object-cover" />
                </Reveal>
                <figcaption className="ui mt-2.5 text-xs text-muted">Цэрэндоржийн Балдорж</figcaption>
              </figure>
              <div className="prose-mn">
                <p className="text-lg">
                  Цэрэндоржийн Балдорж бол Монгол Улсын Соёлын гавьяат зүтгэлтэн, сэтгүүлч, зохиолч. “Өнөөдөр” сониныг үүсгэн байгуулж, ерөнхий эрхлэгчээр
                  нь ажилласан, Монгол Ньюс группийн захирал байсан.
                </p>
                <p>
                  Түүний олон талт үйл ажиллагаа нийгмийн салбар бүрт хүрч, шинэчлэлийн сэвшээ салхийг араасаа дагуулсан. Монголын хамгийн нэр хүндтэй
                  сэтгүүлчдийн олонх нь түүний удирдсан редакцаас төрсөн тул сэтгүүлчид үүнийг “Балдоржийн школ” хэмээн нэрлэдэг.
                </p>
                <blockquote className="my-8! border-l-2 border-accent pl-6">
                  <p className="font-display text-xl leading-snug text-accent-ink italic">“{site.quote}”</p>
                  <cite className="ui mt-3 block text-sm text-muted not-italic">Ц.Балдорж</cite>
                </blockquote>
                <p className="todo">Төрсөн он, боловсрол, ажлын намтар, шагнал, ном бүтээлийн жагсаалтыг сангаас баталгаажуулж оруулна.</p>
              </div>
            </div>
          </section>

          <section id="ajillagaa">
            <h2 className="mb-8 text-2xl">Бид хэрхэн ажилладаг вэ?</h2>
            <p className="prose-mn text-lg">
              Сангийн эрхэм зорилго нь чөлөөт хэвлэлийн үзэл санааг тууштай хэрэгжүүлэх, нийгэмд шударга ёс тогтооход дэмжлэг үзүүлэх юм. Энэ зорилгын хүрээнд сан
              гурван чиглэлээр ажилладаг.
            </p>
            <ul className="my-10 grid gap-7 md:grid-cols-3">
              {ways.map((w) => (
                <li key={w.href} className="border-t-2 border-ink pt-5">
                  <h3 className="mb-2.5 text-lg">
                    <Link href={w.href} className="no-underline hover:text-accent">
                      {w.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-muted">{w.body}</p>
                </li>
              ))}
            </ul>
            <p className="prose-mn">
              Сангийн үйл ажиллагаа ил тод бөгөөд үйл ажиллагааны болон санхүүгийн тайлан нь олон нийтэд нээлттэй. Сангийн эрх барих байгууллага нь таван хүний
              бүрэлдэхүүнтэй Удирдах зөвлөл, үйл ажиллагаанд нь гурван хүний бүрэлдэхүүнтэй Хяналтын зөвлөл хяналт тавина. Удирдах зөвлөл жилд дөрвөөс доошгүй
              удаа хуралдаж, гишүүдээ хоёр жил тутам сонгоно.
            </p>
          </section>

          <section id="udirdlaga">
            <h2 className="mb-8 text-2xl">Удирдлагын баг</h2>
            <h3 className="ui mb-5 text-sm font-medium tracking-normal">Удирдах зөвлөл</h3>
            <People count={5} role="Удирдах зөвлөлийн гишүүн" lead="Удирдах зөвлөлийн дарга, сангийн тэргүүн" />
            <h3 className="ui mb-5 text-sm font-medium tracking-normal">Хяналтын зөвлөл</h3>
            <People count={3} role="Хяналтын зөвлөлийн гишүүн" />
            <p className="todo">Удирдах болон хяналтын зөвлөлийн гишүүдийн нэр, албан тушаал, зургийг сангаас авч оруулна.</p>
          </section>

          <section id="sankhuujilt">
            <h2 className="mb-8 text-2xl">Санхүүжилт</h2>
            <div className="prose-mn">
              <p className="text-lg">Сангийн орлого дараах эх үүсвэрээс бүрддэг.</p>
              <ul>
                <li>Иргэд, аж ахуйн нэгж, байгууллагын хандив</li>
                <li>Дүрмийн зорилгоо хэрэгжүүлэхтэй холбогдох аж ахуйн үйл ажиллагааны орлого</li>
                <li>Өвийн болон төсөл хэрэгжүүлэх зорилгоор улсын төсвөөс олгосон хөрөнгө</li>
              </ul>
              <p>
                Удирдах зөвлөлийн гишүүд үүргээ гүйцэтгэх явцад гаргасан зардлын нөхөн төлбөрөөс бусад цалин, шагнал авдаггүй. Сан жилийн тайлан тэнцэл, үйл
                ажиллагааны тайлангаа хуулийн хугацаанд холбогдох байгууллагад гаргаж өгдөг.
              </p>
            </div>
            <div data-theme="ground" className="my-10 flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-ground p-8 text-on-ground">
              <div>
                <h3 className="text-xl text-on-ground-strong">Санг дэмжих</h3>
                <p className="mt-1.5 text-sm text-on-ground-2">Хандив өгөх, хамтран ажиллах талаар бидэнтэй холбогдоно уу.</p>
              </div>
              <Link href="/holboo-barih" className="btn">
                Холбоо барих
              </Link>
            </div>
            <p className="todo">Дансны мэдээлэл, жилийн тайлангийн PDF файлуудыг оруулна.</p>
          </section>

          <section id="durem">
            <h2 className="mb-8 text-2xl">Сангийн дүрэм</h2>
            <details className="group border-y border-line">
              <summary className="ui flex cursor-pointer list-none items-center justify-between py-5 text-base [&::-webkit-details-marker]:hidden">
                Дүрмийн бүрэн эхийг харах
                <svg viewBox="0 0 12 12" className="size-4 transition-transform duration-200 group-open:rotate-180" aria-hidden="true">
                  <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              </summary>
              <div className="prose-mn pb-10 text-sm" dangerouslySetInnerHTML={{ __html: charterHtml }} />
            </details>
          </section>
        </div>
      </div>
    </>
  );
}
