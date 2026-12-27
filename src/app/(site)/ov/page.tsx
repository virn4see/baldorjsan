import type { Metadata } from "next";
import { Gallery } from "@/components/gallery";
import { Img } from "@/components/img";
import { PageHead } from "@/components/page-head";
import { Reveal } from "@/components/reveal";
import { getPhotos } from "@/lib/content";

export const metadata: Metadata = {
  title: "Өв",
  description: "Ц.Балдоржийн бүтээл, “Өнөөдөр” сонины түүх, гэрэл зургийн сан.",
  openGraph: { images: ["/img/baldorj-thinking.webp"] },
};

export default async function Page() {
  const photos = await getPhotos();
  return (
    <>
      <PageHead title="Өв">
        Ц.Балдоржийн бүтээл, түүний үүсгэн байгуулсан “Өнөөдөр” сонин, Монгол Ньюс группийн түүхийг хадгалж, дараа үедээ өвлүүлнэ.
      </PageHead>

      <section id="buteeluud" className="wrap grid items-start gap-12 pb-28 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
        <figure>
          <Reveal className="aspect-[4/3] overflow-hidden bg-line/40">
            <Img name="baldorj-thinking" alt="Ц.Балдорж, 2002 он" sizes="(min-width: 1024px) 40vw, 100vw" archival eager className="size-full object-cover" />
          </Reveal>
          <figcaption className="ui mt-2.5 text-xs text-muted">Ц.Балдорж, “Өнөөдөр” сонины редакцад, 2002 он</figcaption>
        </figure>
        <div>
          <h2 className="mb-5 text-2xl">Ц.Балдорж агсны бүтээлүүд</h2>
          <p className="max-w-[48ch] text-muted">
            Сэтгүүлч, зохиолч Ц.Балдоржийн нийтлэл, ном, ярилцлагуудыг нэг дор цуглуулж, уншигчдад нээлттэй болгох ажлыг сан эрхэлж байна.
          </p>
          <ul className="my-8 divide-y divide-line border-y border-line">
            {["Ном", "Нийтлэл, тойм", "Ярилцлага"].map((k) => (
              <li key={k} className="flex items-baseline justify-between gap-4 py-4 font-serif text-lg font-medium">
                {k}
                <span className="ui text-sm text-muted">Жагсаалт бэлтгэгдэж байна</span>
              </li>
            ))}
          </ul>
          <p className="todo">Номын нэр, хэвлэгдсэн он, хавтасны зураг, нийтлэлүүдийн PDF хувилбарыг сангаас авч оруулна.</p>
        </div>
      </section>

      <section id="zurag" className="section-y bg-card" aria-labelledby="z-h">
        <div className="wrap">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <h2 id="z-h" className="text-2xl">
              Гэрэл зургийн сан
            </h2>
            <p className="ui text-sm text-muted">{photos.length} зураг. Томруулж үзэхийн тулд зураг дээр дарна уу.</p>
          </div>
          <Gallery photos={photos} />
        </div>
      </section>
    </>
  );
}
