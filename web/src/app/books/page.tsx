import { ContentCard } from "@/components/ContentCard";
import { fetchStrapi } from "@/lib/strapi";

type Row = Record<string, unknown>;
type ListRes = { data?: Row[] };

export const metadata = { title: "Livres", description: "Catalogue des livres" };

export default async function BooksPage() {
  let rows: Row[] = [];
  try {
    const json = await fetchStrapi<ListRes>(
      "/api/books?pagination[pageSize]=48&sort=year:desc&populate[coverImage]=true"
    );
    rows = json.data ?? [];
  } catch {
    rows = [];
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">Livres</h1>
      <p className="mt-2 text-stone-600">Ouvrages et recettes associées.</p>
      {rows.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-stone-600">
          Aucun livre publié. Ajoutez des entrées dans Strapi → Book.
        </p>
      ) : (
        <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((b) => {
            const slug = typeof b.slug === "string" ? b.slug : "";
            const title = typeof b.title === "string" ? b.title : "Sans titre";
            const year =
              typeof b.year === "number" ? String(b.year) : undefined;
            return (
              <li key={String(b.documentId ?? b.id)}>
                <ContentCard
                  href={`/books/${slug}`}
                  title={title}
                  image={b.coverImage}
                  meta={year}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
