import { ContentCard } from "@/components/ContentCard";
import { fetchStrapi } from "@/lib/strapi";

type Row = Record<string, unknown>;
type ListRes = { data?: Row[] };

export const metadata = { title: "Actualités", description: "News et articles" };

function formatDate(d: unknown) {
  if (typeof d !== "string") return undefined;
  try {
    return new Date(d).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return d;
  }
}

export default async function NewsPage() {
  let rows: Row[] = [];
  try {
    const json = await fetchStrapi<ListRes>(
      "/api/posts?pagination[pageSize]=48&sort=publishedOn:desc&populate[featuredImage]=true"
    );
    rows = json.data ?? [];
  } catch {
    rows = [];
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">Actualités</h1>
      <p className="mt-2 text-stone-600">Articles et nouveautés.</p>
      {rows.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-stone-600">
          Aucun article publié. Ajoutez des entrées dans Strapi → Post.
        </p>
      ) : (
        <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((p) => {
            const slug = typeof p.slug === "string" ? p.slug : "";
            const title = typeof p.title === "string" ? p.title : "Article";
            const excerpt =
              typeof p.excerpt === "string" ? p.excerpt : undefined;
            return (
              <li key={String(p.documentId ?? p.id)}>
                <ContentCard
                  href={`/news/${slug}`}
                  title={title}
                  excerpt={excerpt}
                  image={p.featuredImage}
                  meta={formatDate(p.publishedOn)}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
