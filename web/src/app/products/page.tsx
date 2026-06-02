import { ContentCard } from "@/components/ContentCard";
import { fetchStrapi } from "@/lib/strapi";

type Row = Record<string, unknown>;
type ListRes = { data?: Row[] };

export const metadata = {
  title: "Produits",
  description: "Catalogue produits",
};

export default async function ProductsPage() {
  let rows: Row[] = [];
  try {
    const json = await fetchStrapi<ListRes>(
      "/api/products?pagination[pageSize]=48&sort=publishedAt:desc&populate[images]=true"
    );
    rows = json.data ?? [];
  } catch {
    rows = [];
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">Produits</h1>
      <p className="mt-2 text-stone-600">Ustensiles et collections.</p>
      {rows.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-stone-600">
          Aucun produit publié. Ajoutez des entrées dans Strapi → Product.
        </p>
      ) : (
        <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((p) => {
            const slug = typeof p.slug === "string" ? p.slug : "";
            const name = typeof p.name === "string" ? p.name : "Sans titre";
            const img = Array.isArray(p.images) ? p.images[0] : p.images;
            const avail =
              typeof p.availability === "string" ? p.availability : undefined;
            return (
              <li key={String(p.documentId ?? p.id)}>
                <ContentCard
                  href={`/products/${slug}`}
                  title={name}
                  image={img}
                  meta={avail}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
