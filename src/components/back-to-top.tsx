"use client";

/** One shared listener: addEventListener ignores a repeat registration, so clicks do not stack it. */
function restoreBody() {
  document.body.removeAttribute("tabindex");
  document.body.style.removeProperty("outline");
}

/**
 * Scrolls back to the top. Smooth through Lenis when it runs; Lenis is absent under
 * prefers-reduced-motion, and then the page jumps instantly.
 * Focus moves to the start of the document, so the next Tab reaches the skip link and the header.
 */
export function BackToTop() {
  const toTop = () => {
    const lenis = window.__lenis;
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: "instant" });

    const body = document.body;
    body.tabIndex = -1;
    body.style.outline = "none";
    body.focus({ preventScroll: true });
    body.addEventListener("blur", restoreBody, { once: true });
  };

  return (
    <button
      type="button"
      onClick={toTop}
      className="cursor-pointer hover:text-on-ground-strong"
    >
      Дээш буцах
    </button>
  );
}
