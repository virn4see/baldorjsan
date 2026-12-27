"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-5 py-24">
      <h1 className="font-sans text-xl font-semibold">Хуудсыг нээж чадсангүй</h1>
      <p className="mt-3 text-sm text-muted">Өгөгдлийн сантай холбогдоход алдаа гарлаа. Хэдэн секундын дараа дахин оролдоно уу.</p>
      <button type="button" onClick={reset} className="btn mt-6">
        Дахин оролдох
      </button>
    </div>
  );
}
