import Link from "next/link";

const nav = [
  { href: "/", label: "Accueil" },
  { href: "/recipes", label: "Recettes" },
  { href: "/about", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-stone-200 bg-[#fdfbf7]">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="font-serif text-xl tracking-tight text-stone-900">
          Saveurs d&apos;Afrique
        </Link>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-stone-700">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-stone-950"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
