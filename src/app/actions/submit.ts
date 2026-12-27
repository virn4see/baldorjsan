"use server";

import { formTypes } from "@/data/programs";
import { allow, clientKey } from "@/lib/auth";
import { query } from "@/lib/db";

export type SubmitState = { done?: boolean; error?: string; fields?: Partial<Record<"name" | "contact" | "work", boolean>> };

/** The public form on "Холбоо барих". Saved works are read at /admin/submissions. */
export async function submitWork(_: SubmitState, form: FormData): Promise<SubmitState> {
  const get = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  // a field people never see; only a bot fills it in
  if (get("website", 10)) return { done: true };
  const v = { type: get("type", 100), name: get("name", 200), outlet: get("outlet", 200), phone: get("phone", 40), email: get("email", 200), work: get("work", 5000) };
  const fields = { name: !v.name, contact: !/\d{6}/.test(v.phone.replace(/\D/g, "")) && !/^\S+@\S+\.\S+$/.test(v.email), work: !v.work };
  if (fields.name || fields.contact || fields.work) return { fields };
  if (!formTypes.includes(v.type)) v.type = "Бусад";
  try {
    if (!(await allow(`submit:${await clientKey()}`, 6, 60))) return { error: "Хэт олон удаа илгээсэн байна. Нэг цагийн дараа дахин оролдоно уу." };
    await query("insert into submissions (type, name, outlet, phone, email, work) values ($1,$2,$3,$4,$5,$6)", [v.type, v.name, v.outlet, v.phone, v.email, v.work]);
    return { done: true };
  } catch (e) {
    console.error("Submission failed:", e);
    return { error: "Илгээж чадсангүй. Дахин оролдох эсвэл бидэнд имэйл бичнэ үү." };
  }
}
