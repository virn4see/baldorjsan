"use client";

import { gsap, useGSAP } from "@catbyte/kit";
import { useRef } from "react";
import { site } from "@/data/site";

const STEPS = [
  { title: "Бүтээлээ илгээнэ", body: `Нийтлэгдсэн бүтээлээ холбоос эсвэл хавсралтаар ${site.email} хаягаар ирүүлнэ.` },
  {
    title: "Шүүгчид улирал бүр хуралдана",
    body: "Хэвлэл мэдээлэл, нийгэм соёлын зүтгэлтэн, эрдэмтэн, мэргэжлийн сэтгүүлчдээс бүрдсэн шүүгчид жилд дөрвөн удаа хуралдаж, улирал бүрийн шилдэг арвыг тодруулна.",
  },
  { title: "Ёслолоор шагналтныг зарлана", body: "Жилийн нэгдсэн дүнгээр Балдорж шагналтан, дэд байр, шилдэг аравыг есдүгээр сард болох ёслолоор зарлана." },
];

/** The submission process: a real sequence, so it is numbered; a line draws down it as you read. */
export function Steps() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-line]",
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-steps]", start: "top 70%", end: "bottom 60%", scrub: true } },
        );
        for (const step of gsap.utils.toArray<HTMLElement>("[data-step]")) {
          gsap.from(step.querySelector("[data-num]"), {
            scale: 0.6,
            autoAlpha: 0,
            duration: 0.6,
            ease: "back.out(2)",
            scrollTrigger: { trigger: step, start: "top 72%" },
          });
        }
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-band className="section-tight" aria-labelledby="how-h">
      <div className="wrap grid gap-14 lg:grid-cols-[1fr_1.3fr] lg:gap-24">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 id="how-h" className="max-w-[16ch] text-section">
            Бүтээлээ шагналд нэр дэвшүүлэх
          </h2>
          <p className="mt-6 max-w-[44ch] text-muted">
            Сонин, сэтгүүл, телевиз, радио, цахим сайтад нийтлэгдсэн нийтлэл, сурвалжлага, ярилцлага, нэвтрүүлэг, гэрэл зургийн бүтээл оролцох боломжтой.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href={`mailto:${site.email}`} className="btn">
              Имэйлээр илгээх
            </a>
            <a href={`tel:+976${site.phone}`} className="btn btn-ghost">
              {site.phoneDisplay}
            </a>
          </div>
        </div>

        <ol data-steps className="relative">
          <span className="absolute top-2 bottom-2 left-[1.375rem] w-px bg-line" aria-hidden="true" />
          <span data-line className="absolute top-2 bottom-2 left-[1.375rem] w-px origin-top bg-accent" aria-hidden="true" />
          {STEPS.map((s, i) => (
            <li key={s.title} data-step className="relative grid grid-cols-[2.75rem_1fr] gap-x-6 pb-16 last:pb-0">
              <span
                data-num
                className="tabular relative z-10 grid size-11 place-items-center rounded-full border border-accent bg-paper text-lg text-accent"
              >
                {i + 1}
              </span>
              <div className="pt-1.5">
                <h3 className="text-xl">{s.title}</h3>
                <p className="mt-3 max-w-[52ch] text-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
