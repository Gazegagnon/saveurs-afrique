import { ContactForm } from "@/components/ContactForm";

export const metadata = {
  title: "Contact",
  description: "Nous écrire",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">Contact</h1>
      <p className="mt-2 text-stone-600">
        Une question ou une demande presse ? Écrivez-nous.
      </p>
      <div className="mt-10">
        <ContactForm />
      </div>
    </div>
  );
}
