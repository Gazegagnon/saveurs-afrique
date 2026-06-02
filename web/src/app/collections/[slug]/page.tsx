import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecipeCard } from "@/components/RecipeCard";
import { fetchStrapi, mediaUrl } from "@/lib/strapi";

type RecipeEntry = Record<string, unknown>;

type CollectionEntry = {
  title?: string;
  slug?: string;
  description?: string;
  heroImage?: unknown;
  recipes?: RecipeEntry[];
};

type CollectionResponse = { data?: CollectionEntry[] };

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let collection: CollectionEntry | undefined;
  try {
    const json = await fetchStrapi<CollectionResponse>(
      `/api/collections?filters[slug][$eq]=${encodeURIComponent(slug)}`
    );
    collection = json.data?.[0];
  } catch {
    collection = undefined;
  }

  const title = collection?.title ?? slug;
  return {
    title,
    description: collection?.description ?? `Collection ${title}`,
  };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let collection: CollectionEntry | undefined;
  try {
    const json = await fetchStrapi<CollectionResponse>(
      `/api/collections?filters[slug][$eq]=${encodeURIComponent(
        slug
      )}&populate[heroImage]=true&populate[recipes][populate]=heroImage&populate[recipes][sort][0]=publishedAt:desc`
    );
    collection = json.data?.[0];
  } catch {
    collection = undefined;
  }

  if (!collection) notFound();

  const cover = mediaUrl(collection.heroImage);
  const recipes = Array.isArray(collection.recipes) ? collection.recipes : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link
        href="/collections"
        className="text-sm font-medium text-amber-800 hover:underline"
      >
        ← Toutes les collections
      </Link>

      <header className="mt-6 grid gap-8 md:grid-cols-[3fr_2fr] md:items-center">
        <div>
          <h1 className="font-serif text-4xl text-stone-900">
            {collection.title ?? slug}
          </h1>
          {collection.description ? (
            <p className="mt-4 text-stone-700">{collection.description}</p>
          ) : null}
          <p className="mt-4 text-sm text-stone-500">
            {recipes.length} recette{recipes.length > 1 ? "s" : ""} dans la
            collection
          </p>
        </div>
        {cover ? (
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-stone-100 shadow-inner">
            <Image
              src={cover}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 40vw"
              priority
            />
          </div>
        ) : null}
      </header>

      {recipes.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-stone-600">
          Aucune recette publiée dans cette collection pour le moment.
        </p>
      ) : (
        <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((r, i) => (
            <li key={String(r.documentId ?? r.id)}>
              <RecipeCard recipe={r as RecipeEntry} priority={i === 0} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
