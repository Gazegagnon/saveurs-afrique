import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentCard } from "@/components/ContentCard";
import { RecipeCard } from "@/components/RecipeCard";
import { RichTextBlock } from "@/components/RichTextBlock";
import { VideoEmbed } from "@/components/VideoEmbed";
import { fetchStrapi } from "@/lib/strapi";

type Row = Record<string, unknown>;
type OneRes = { data?: Row[] };

export default async function VideoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let row: Row | undefined;
  try {
    const json = await fetchStrapi<OneRes>(
      `/api/videos?filters[slug][$eq]=${encodeURIComponent(
        slug
      )}&populate[thumbnail]=true&populate[recipes][populate]=heroImage&populate[products][populate]=images`
    );
    row = json.data?.[0];
  } catch {
    notFound();
  }
  if (!row) notFound();

  const title = typeof row.title === "string" ? row.title : slug;
  const provider = typeof row.provider === "string" ? row.provider : "youtube";
  const providerId =
    typeof row.providerId === "string" ? row.providerId : "";
  const recipes = Array.isArray(row.recipes) ? row.recipes : [];
  const products = Array.isArray(row.products) ? row.products : [];

  if (!providerId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-stone-600">
          Vidéo mal configurée : renseignez <code>providerId</code> dans Strapi.
        </p>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Link
        href="/tv"
        className="text-sm font-medium text-amber-800 hover:underline"
      >
        ← Vidéos
      </Link>
      <h1 className="mt-6 font-serif text-4xl text-stone-900">{title}</h1>
      <div className="mt-8">
        <VideoEmbed
          provider={provider}
          providerId={providerId}
          title={title}
        />
      </div>
      <div className="mt-8">
        <RichTextBlock value={row.description} />
      </div>

      {recipes.length > 0 ? (
        <section className="mt-16">
          <h2 className="font-serif text-2xl text-stone-900">
            Recettes associées
          </h2>
          <ul className="mt-6 grid gap-8 sm:grid-cols-2">
            {recipes.map((r) => {
              const recipe = r as Record<string, unknown>;
              return (
                <li key={String(recipe.documentId ?? recipe.id)}>
                  <RecipeCard recipe={recipe} />
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {products.length > 0 ? (
        <section className="mt-16">
          <h2 className="font-serif text-2xl text-stone-900">
            Produits utilisés
          </h2>
          <ul className="mt-6 grid gap-8 sm:grid-cols-2">
            {products.map((p) => {
              const prod = p as Record<string, unknown>;
              const prodSlug = typeof prod.slug === "string" ? prod.slug : "";
              const prodName =
                typeof prod.name === "string" ? prod.name : "Produit";
              const img = Array.isArray(prod.images)
                ? prod.images[0]
                : prod.images;
              const avail =
                typeof prod.availability === "string"
                  ? prod.availability
                  : undefined;
              return (
                <li key={String(prod.documentId ?? prod.id)}>
                  <ContentCard
                    href={`/products/${prodSlug}`}
                    title={prodName}
                    image={img}
                    meta={avail}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
