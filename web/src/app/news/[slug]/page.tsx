import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentCard } from "@/components/ContentCard";
import { RecipeCard } from "@/components/RecipeCard";
import { RichTextBlock } from "@/components/RichTextBlock";
import { fetchStrapi, mediaUrl } from "@/lib/strapi";

type Row = Record<string, unknown>;
type OneRes = { data?: Row[] };

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let row: Row | undefined;
  try {
    const json = await fetchStrapi<OneRes>(
      `/api/posts?filters[slug][$eq]=${encodeURIComponent(
        slug
      )}&populate[featuredImage]=true&populate[recipes][populate]=heroImage&populate[books][populate]=coverImage&populate[videos][populate]=thumbnail`
    );
    row = json.data?.[0];
  } catch {
    notFound();
  }
  if (!row) notFound();

  const title = typeof row.title === "string" ? row.title : slug;
  const img = mediaUrl(row.featuredImage);
  const recipes = Array.isArray(row.recipes) ? row.recipes : [];
  const books = Array.isArray(row.books) ? row.books : [];
  const videos = Array.isArray(row.videos) ? row.videos : [];

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Link
        href="/news"
        className="text-sm font-medium text-amber-800 hover:underline"
      >
        ← Actualités
      </Link>
      <h1 className="mt-6 font-serif text-4xl text-stone-900">{title}</h1>
      {typeof row.publishedOn === "string" ? (
        <p className="mt-2 text-sm text-stone-500">
          {new Date(row.publishedOn).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      ) : null}
      {img ? (
        <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-lg bg-stone-100">
          <Image
            src={img}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 768px"
            priority
          />
        </div>
      ) : null}
      <div className="mt-8">
        <RichTextBlock value={row.content} />
      </div>

      {recipes.length > 0 ? (
        <section className="mt-16">
          <h2 className="font-serif text-2xl text-stone-900">
            Recettes liées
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

      {books.length > 0 ? (
        <section className="mt-16">
          <h2 className="font-serif text-2xl text-stone-900">
            Livres mentionnés
          </h2>
          <ul className="mt-6 grid gap-8 sm:grid-cols-2">
            {books.map((b) => {
              const book = b as Record<string, unknown>;
              const bSlug = typeof book.slug === "string" ? book.slug : "";
              const bTitle =
                typeof book.title === "string" ? book.title : "Livre";
              const year =
                typeof book.year === "number" ? String(book.year) : undefined;
              return (
                <li key={String(book.documentId ?? book.id)}>
                  <ContentCard
                    href={`/books/${bSlug}`}
                    title={bTitle}
                    image={book.coverImage}
                    meta={year}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {videos.length > 0 ? (
        <section className="mt-16">
          <h2 className="font-serif text-2xl text-stone-900">
            Vidéos à voir
          </h2>
          <ul className="mt-6 grid gap-8 sm:grid-cols-2">
            {videos.map((v) => {
              const video = v as Record<string, unknown>;
              const vSlug = typeof video.slug === "string" ? video.slug : "";
              const vTitle =
                typeof video.title === "string" ? video.title : "Vidéo";
              const prov =
                typeof video.provider === "string" ? video.provider : undefined;
              return (
                <li key={String(video.documentId ?? video.id)}>
                  <ContentCard
                    href={`/tv/${vSlug}`}
                    title={vTitle}
                    image={video.thumbnail}
                    meta={prov}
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
