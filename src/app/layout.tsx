import { AppReady } from "@catbyte/kit";
import type { Metadata, Viewport } from "next";
import { site } from "@/data/site";
import { display, sans, serif } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${site.name}: Монголын чөлөөт хэвлэлийг дэмжинэ`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { locale: "mn_MN", images: ["/img/baldorj-look.webp"] },
};

export const viewport: Viewport = {
  themeColor: "#b2cfce",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={`${display.variable} ${serif.variable} ${sans.variable}`}>
      <body>
        {children}
        <AppReady />
      </body>
    </html>
  );
}
