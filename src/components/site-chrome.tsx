import { SmoothScroll } from "@catbyte/kit";
import type { ReactNode } from "react";
import { Footer } from "./footer";
import { Header } from "./header";

/** Header, footer and smooth scrolling around every public page. The admin panel does without them. */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="ui fixed top-[-4rem] left-3 z-100 bg-ink px-4 py-2.5 text-sm text-paper focus:top-3">
        Үндсэн агуулга руу шилжих
      </a>
      <SmoothScroll>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </SmoothScroll>
    </>
  );
}
