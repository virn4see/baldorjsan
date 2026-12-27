import type { Metadata } from "next";
import { Feed } from "@/components/feed";
import { PageHead } from "@/components/page-head";
import { getArticles } from "@/lib/content";

export const metadata: Metadata = {
  title: "Мэдээ, бүтээлүүд",
  description: "Балдорж шагналтнуудын бүтээл, сангийн мэдээ мэдээлэл.",
};

export default async function Page() {
  const articles = await getArticles();
  return (
    <>
      <PageHead title="Мэдээ, бүтээлүүд">
        Балдорж шагналтнуудын бүтээл, шалгаруулалтын дүн, сангийн мэдээ. Нийт {articles.length} нийтлэл.
      </PageHead>
      <Feed articles={articles} />
    </>
  );
}
