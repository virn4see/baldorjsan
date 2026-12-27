"use client";

import { type ReactNode, startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { FormState } from "@/app/admin/actions";

/**
 * A form that keeps what was typed when the server refuses it (React empties a form after `action`, so this
 * one is sent by hand), shows the answer next to the button, and warns before closing the tab with unsaved text.
 */
export function AdminForm({
  action,
  submit = "Хадгалах",
  children,
  clear = false,
  quiet = false,
  className = "grid gap-5",
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  submit?: string;
  children: ReactNode;
  /** empty the fields after a successful answer (password forms) */
  clear?: boolean;
  /** an outlined button, where the form repeats down a list */
  quiet?: boolean;
  className?: string;
}) {
  const form = useRef<HTMLFormElement>(null);
  const [state, send, pending] = useActionState(action, {});
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty || pending) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, pending]);

  useEffect(() => {
    if (state.ok && clear) form.current?.reset();
  }, [state, clear]);

  return (
    <form
      ref={form}
      className={className}
      noValidate // the server answers in Mongolian; the browser would use its own language
      onChange={() => setDirty(true)}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setDirty(false);
        startTransition(() => send(data));
      }}
    >
      {children}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <button type="submit" className={quiet ? "btn btn-ghost" : "btn"} disabled={pending}>
          {pending ? "Түр хүлээнэ үү…" : submit}
        </button>
        <p role="status" className={`text-sm ${state.error ? "font-medium text-accent-ink" : "text-muted"}`}>
          {!pending && !dirty && (state.error ?? state.ok)}
        </p>
      </div>
    </form>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Check({ name, defaultChecked, children }: { name: string; defaultChecked?: boolean; children: ReactNode }) {
  return (
    <label className="flex min-h-11 items-center gap-3 text-sm">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-5 accent-accent" />
      <span>{children}</span>
    </label>
  );
}

/** Deleting takes a second press on a button that says so; there is no undo. */
export function DeleteButton({ action, fields, label = "Устгах", confirm = "Тийм, устга" }: { action: (f: FormData) => Promise<void>; fields: Record<string, string | number>; label?: string; confirm?: string }) {
  const [asked, setAsked] = useState(false);
  if (!asked)
    return (
      <button type="button" onClick={() => setAsked(true)} className="min-h-11 cursor-pointer px-1 text-sm text-accent-ink underline">
        {label}
      </button>
    );
  return (
    <form action={action} className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <span className="text-sm">Буцаах боломжгүй.</span>
      <button className="min-h-11 cursor-pointer rounded-full bg-accent px-4 text-sm font-medium text-white">{confirm}</button>
      <button type="button" onClick={() => setAsked(false)} className="min-h-11 cursor-pointer text-sm underline">
        Болих
      </button>
    </form>
  );
}
