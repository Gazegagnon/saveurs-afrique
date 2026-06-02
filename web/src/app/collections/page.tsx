import Image from "next/image";
import Link from "next/link";
import { fetchStrapi, mediaUrl } from "@/lib/strapi";

type CollectionEntry = {
  title?: string;
  slug?: string;
  description?: string;
  heroImage?: unknown;
  recipes?: unknown[];
};

type CollectionsResponse = { data?: CollectionEntry[] };

export const metadata = {
  title: "Collections",
  description: "Nos sélections thématiques de recettes.",
};

export default async function CollectionsPage() {
  let collections: CollectionEntry[] = [];
  try {
    const json = await fetchStrapi<CollectionsResponse>(
      "/api/collections?pagination[pageSize]=50&sort=title:asc&populate[heroImage]=true&populate[recipes][fields][0]=id"
    );
    collections = json.data ?? [];
  } catch {
    collections = [];
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">Collections</h1>
      <p className="mt-2 max-w-2xl text-stone-600">
        Nos sélections thématiques : cuisine ivoirienne, classiques français,
        menus de fête… à explorer recette par recette.
      </p>

      {collections.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-stone-600">
          Aucune collection publiée pour l’instant.
        </p>
      ) : (
        <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((c, i) => {
            const img = mediaUrl(c.heroImage);
            const count = Array.isArray(c.recipes) ? c.recipes.length : 0;
            const href = c.slug ? `/collections/${c.slug}` : "#";

            return (
              <li key={String(c.slug ?? c.title ?? i)}>
                <article className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm transition hover:shadow-md">
                  <Link href={href} className="block">
                    <div className="relative aspect-[4/3] w-full bg-stone-100">
                      {img ? (
                        <Image
                          src={img}
                          alt={c.title ?? "Collection"}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, 33vw"
                          priority={i === 0}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center p-6 text-center text-stone-400">
                          Image à venir
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h2 className="font-serif text-lg text-stone-900">
                        {c.title}
                      </h2>
                      {c.description ? (
                        <p className="mt-1 line-clamp-2 text-sm text-stone-600">
                          {c.description}
                        </p>
                      ) : null}
                      <p className="mt-2 text-xs text-stone-500">
                        {count} recette{count > 1 ? "s" : ""}
                      </p>
                    </div>
                  </Link>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
