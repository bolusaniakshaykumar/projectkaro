"use client";

import { useState, type FormEvent } from "react";
import { demoWhatsAppLink } from "./demo-constants";

export type DemoField = {
  name: string;
  label: string;
  type?: "text" | "tel" | "email" | "date" | "select" | "textarea";
  options?: string[];
  required?: boolean;
  placeholder?: string;
};

/** Sample enquiry form for demo sites: opens WhatsApp with the details, stores nothing. */
export default function DemoEnquiryForm({
  intro,
  fields,
  button,
  className,
  buttonClassName,
  noteClassName,
}: {
  intro: string;
  fields: DemoField[];
  button: string;
  className?: string;
  buttonClassName?: string;
  noteClassName?: string;
}) {
  const [sending, setSending] = useState(false);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    const data = new FormData(e.currentTarget);
    const lines = fields.map((f) => `${f.label}: ${String(data.get(f.name) || "").trim() || "-"}`);
    window.open(demoWhatsAppLink([intro, ...lines].join("\n")), "_blank", "noopener");
    window.setTimeout(() => setSending(false), 1200);
  }
  return (
    <form className={className} onSubmit={submit}>
      {fields.map((f) => (
        <label key={f.name} data-wide={f.type === "textarea" ? "true" : undefined}>
          {f.label}
          {f.type === "select" ? (
            <select name={f.name} required={f.required} defaultValue="">
              <option value="" disabled>Select</option>
              {f.options?.map((o) => <option key={o}>{o}</option>)}
            </select>
          ) : f.type === "textarea" ? (
            <textarea name={f.name} rows={3} placeholder={f.placeholder} />
          ) : (
            <input name={f.name} type={f.type || "text"} required={f.required} placeholder={f.placeholder} />
          )}
        </label>
      ))}
      <button type="submit" className={buttonClassName} disabled={sending}>
        {sending ? "Opening WhatsApp…" : button}
      </button>
      <p className={noteClassName}>Sample form. Submitting opens WhatsApp with your details; nothing is stored online.</p>
    </form>
  );
}
