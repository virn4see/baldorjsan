import Link from "next/link";
import { SiteChrome } from "@/components/site-chrome";

export default function NotFound() {
  return (
    <SiteChrome>
      <section className="wrap py-[clamp(5rem,14vw,12rem)]">
        <h1 className="mb-5 max-w-[16ch] text-3xl tracking-tighter">Энэ хуудас олдсонгүй</h1>
        <p className="max-w-[48ch] text-muted">Холбоос хуучирсан эсвэл хуудас шилжсэн байж магадгүй. Нүүр хуудаснаас эхлэх эсвэл мэдээнээс хайна уу.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn">
            Нүүр хуудас
          </Link>
          <Link href="/medee#hailt" className="btn btn-ghost">
            Мэдээнээс хайх
          </Link>
        </div>
      </section>
    </SiteChrome>
  );
}
