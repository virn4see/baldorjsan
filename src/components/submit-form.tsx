"use client";

import { type FormEvent, type ReactNode, startTransition, useActionState, useEffect, useRef, useState } from "react";
import { submitWork, type SubmitState } from "@/app/actions/submit";
import { formTypes, programs } from "@/data/programs";
import { site } from "@/data/site";

const field =
  "ui w-full min-h-12 rounded-lg border border-line bg-card px-3.5 py-3 text-base text-ink transition-[border-color,box-shadow] focus:border-ink focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_16%,transparent)] focus:outline-none aria-invalid:border-accent";
const label = "ui mb-2 block text-sm font-medium";

function Problem({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="ui mt-1.5 text-xs text-accent-ink">
      {children}
    </p>
  );
}

/**
 * With the database connected (`live`) the work is saved and waits in the admin panel. Without it, the form
 * opens the visitor's mail app with the message filled in. ?torol=shagnal|shuumj|esee selects a programme.
 */
export function SubmitForm({ live }: { live: boolean }) {
  const form = useRef<HTMLFormElement>(null);
  const type = useRef<HTMLSelectElement>(null);
  const thanks = useRef<HTMLDivElement>(null);
  const [state, send, pending] = useActionState<SubmitState, FormData>(submitWork, {});
  const [local, setLocal] = useState<SubmitState["fields"]>({});
  const errors = { ...state.fields, ...local };

  useEffect(() => {
    const key = new URLSearchParams(window.location.search).get("torol");
    const chosen = programs.find((p) => p.key === key);
    if (chosen && type.current) type.current.value = chosen.formType;
  }, []);

  useEffect(() => {
    if (state.done) thanks.current?.focus();
  }, [state]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const d = new FormData(form.current!);
    const v = (k: string) => String(d.get(k) ?? "").trim();
    const next = { name: !v("name"), contact: live && !v("phone") && !v("email"), work: !v("work") };
    setLocal(next);
    const bad = next.name ? "name" : next.contact ? "phone" : next.work ? "work" : null;
    if (bad) return (form.current!.elements.namedItem(bad) as HTMLElement).focus();
    if (live) return startTransition(() => send(d));
    const body = [`Нэр: ${v("name")}`, `Байгууллага: ${v("outlet") || "-"}`, `Утас: ${v("phone") || "-"}`, "", v("work")].join("\n");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`${v("type")}: ${v("name")}`)}&body=${encodeURIComponent(body)}`;
  };

  if (state.done)
    return (
      <div ref={thanks} tabIndex={-1} className="rounded-xl bg-paper p-6 outline-none">
        <h3 className="text-lg">Баярлалаа, таны бүтээлийг хүлээн авлаа</h3>
        <p className="mt-2 text-sm text-muted">Шаардлагатай бол сан таны үлдээсэн утас, имэйлээр холбогдоно.</p>
      </div>
    );

  return (
    <form ref={form} noValidate onSubmit={submit} className="grid gap-5.5">
      <div>
        <label htmlFor="f-name" className={label}>
          Нэр
        </label>
        <input id="f-name" name="name" maxLength={200} autoComplete="name" className={field} aria-invalid={errors.name || undefined} aria-describedby={errors.name ? "e-name" : undefined} />
        {errors.name && <Problem id="e-name">Нэрээ бичнэ үү.</Problem>}
      </div>
      <div>
        <label htmlFor="f-outlet" className={label}>
          Байгууллага
        </label>
        <input id="f-outlet" name="outlet" maxLength={200} autoComplete="organization" placeholder="Сонин, телевиз, сайт" className={field} />
      </div>
      <div>
        <div className="grid gap-5.5 sm:grid-cols-2">
          <div>
            <label htmlFor="f-phone" className={label}>
              Утас
            </label>
            <input id="f-phone" name="phone" type="tel" maxLength={40} inputMode="tel" autoComplete="tel" className={field} aria-invalid={errors.contact || undefined} aria-describedby={errors.contact ? "e-contact" : undefined} />
          </div>
          {live && (
            <div>
              <label htmlFor="f-email" className={label}>
                Имэйл
              </label>
              <input id="f-email" name="email" type="email" maxLength={200} autoComplete="email" className={field} aria-invalid={errors.contact || undefined} aria-describedby={errors.contact ? "e-contact" : undefined} />
            </div>
          )}
        </div>
        {errors.contact && <Problem id="e-contact">Утас эсвэл имэйлийн аль нэгийг зөв бичнэ үү.</Problem>}
      </div>
      <div>
        <label htmlFor="f-type" className={label}>
          Төрөл
        </label>
        <select ref={type} id="f-type" name="type" className={field}>
          {formTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="f-work" className={label}>
          Бүтээлийн нэр, холбоос
        </label>
        <textarea id="f-work" name="work" rows={4} maxLength={5000} className={`${field} resize-y`} aria-invalid={errors.work || undefined} aria-describedby={errors.work ? "e-work" : undefined} />
        {errors.work && <Problem id="e-work">Бүтээлийн нэр эсвэл холбоосыг бичнэ үү.</Problem>}
      </div>
      <div className="hidden" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-accent-ink">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn justify-self-start" disabled={pending}>
        {live ? (pending ? "Илгээж байна…" : "Илгээх") : "Имэйл бэлтгэх"}
      </button>
    </form>
  );
}
