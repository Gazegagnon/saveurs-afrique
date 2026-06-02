"use client";

import { useState } from "react";
import { getStrapiURL } from "@/lib/strapi";

export function ContactForm() {
  const [status, setStatus] = useState<
    "idle" | "sending" | "ok" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get("name") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
      subject: String(fd.get("subject") ?? "").trim(),
      message: String(fd.get("message") ?? "").trim(),
      consent: fd.get("consent") === "on",
      website: String(fd.get("website") ?? ""),
      sourceUrl:
        typeof window !== "undefined" ? window.location.href : undefined,
    };

    try {
      const res = await fetch(getStrapiURL("/api/contact"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 201) {
        setStatus("ok");
        setMessage("Votre message a bien été envoyé.");
        form.reset();
      } else if (res.status === 429) {
        setStatus("error");
        setMessage("Trop de tentatives. Réessayez plus tard.");
      } else {
        const j = await res.json().catch(() => ({}));
        setStatus("error");
        setMessage(
          typeof j.error === "string"
            ? j.error
            : "Envoi impossible. Vérifiez les champs."
        );
      }
    } catch {
      setStatus("error");
      setMessage("Erreur réseau. Vérifiez que Strapi est démarré.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-lg space-y-5">
      {/* honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-stone-800">
          Prénom ou nom
        </label>
        <input
          id="name"
          name="name"
          required
          className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-stone-900"
        />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-stone-800">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-stone-900"
        />
      </div>
      <div>
        <label htmlFor="subject" className="block text-sm font-medium text-stone-800">
          Sujet
        </label>
        <input
          id="subject"
          name="subject"
          required
          className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-stone-900"
        />
      </div>
      <div>
        <label htmlFor="message" className="block text-sm font-medium text-stone-800">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-stone-900"
        />
      </div>
      <div className="flex items-start gap-2">
        <input id="consent" name="consent" type="checkbox" required />
        <label htmlFor="consent" className="text-sm text-stone-700">
          J’accepte que mes données soient utilisées pour répondre à ma
          demande (voir politique de confidentialité).
        </label>
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-full bg-stone-900 px-6 py-3 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60"
      >
        {status === "sending" ? "Envoi…" : "Envoyer"}
      </button>
      {status !== "idle" ? (
        <p
          className={
            status === "ok" ? "text-green-800" : "text-red-800"
          }
          role="status"
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
