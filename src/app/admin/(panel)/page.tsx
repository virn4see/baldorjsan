import Link from "next/link";
import { Head } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { uploadsReady } from "@/lib/uploads";

const tasks = [
  ["/admin/articles/new", "Мэдээ, нийтлэл нэмэх", "Мэдээ хуудас болон нүүр хуудсанд гарна."],
  ["/admin/awards/new", "Шагналын жил нэмэх", "Шагналтнууд, он оны дүн, тоон мэдээ хамт шинэчлэгдэнэ."],
  ["/admin/articles/new?angilal=shuumj", "Шүүмж нэмэх", "Нүүр хуудасны “Сэтгүүл зүйн шүүмж” баганад оноороо гарна."],
  ["/admin/articles/new?angilal=esee", "Эсээ нэмэх", "Нүүр хуудасны “Эсээ” баганад оноороо гарна."],
  ["/admin/events/new", "Үйл явдал нэмэх", "Тэтгэлэг хуудасны он дараалалд гарна."],
  ["/admin/photos", "Гэрэл зураг нэмэх", "Өв хуудасны зургийн санд гарна."],
];

export default async function Page() {
  await requireUser();
  const [{ n }] = await query<{ n: number }>("select count(*)::int as n from submissions where status = 'new'");
  return (
    <>
      <Head title="Юу хийх вэ?" />
      {!uploadsReady && <p className="mb-6 rounded-lg bg-band px-4 py-3 text-sm">Зургийн сан (Vercel Blob) холбогдоогүй тул шинэ зураг оруулах боломжгүй байна. Бичвэрийг засаж болно.</p>}
      <Link href="/admin/submissions" className="mb-8 block rounded-xl bg-band p-6 no-underline hover:bg-ground">
        <span className="block text-lg font-semibold">{n ? `${n} шинэ бүтээл ирсэн байна` : "Шинэ бүтээл ирээгүй байна"}</span>
        <span className="text-sm text-muted">Сайтын маягтаар илгээсэн бүх бүтээлийг үзэх</span>
      </Link>
      <ul className="divide-y divide-line border-y border-line">
        {tasks.map(([href, title, text]) => (
          <li key={href}>
            <Link href={href} className="block py-4 no-underline hover:text-accent">
              <span className="block font-medium">{title}</span>
              <span className="text-sm text-muted">{text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
