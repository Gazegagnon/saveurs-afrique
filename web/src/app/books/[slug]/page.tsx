import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { RecipeCard } from "@/components/RecipeCard";
import { RichTextBlock } from "@/components/RichTextBlock";
import { fetchStrapi, mediaUrl } from "@/lib/strapi";

type Row = Record<string, unknown>;
type OneRes = { data?: Row[] };

export default async function BookPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let row: Row | undefined;
  try {
    const json = await fetchStrapi<OneRes>(
      `/api/books?filters[slug][$eq]=${encodeURIComponent(
        slug
      )}&populate[coverImage]=true&populate[purchaseLinks]=true&populate[recipes][populate]=heroImage`
    );
    row = json.data?.[0];
  } catch {
    notFound();
  }
  if (!row) notFound();

  const title = typeof row.title === "string" ? row.title : slug;
  const cover = mediaUrl(row.coverImage);
  const links = Array.isArray(row.purchaseLinks) ? row.purchaseLinks : [];
  const recipes = Array.isArray(row.recipes) ? row.recipes : [];

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Link
        href="/books"
        className="text-sm font-medium text-amber-800 hover:underline"
      >
        ← Livres
      </Link>
      <div className="mt-6 grid gap-8 md:grid-cols-[200px_1fr]">
        {cover ? (
          <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg bg-stone-100">
            <Image
              src={cover}
              alt=""
              fill
              className="object-cover"
              sizes="200px"
            />
          </div>
        ) : null}
        <div>
          <h1 className="font-serif text-4xl text-stone-900">{title}</h1>
          {typeof row.year === "number" ? (
            <p className="mt-2 text-stone-600">{row.year}</p>
          ) : null}
          <div className="mt-6">
            <RichTextBlock value={row.description} />
          </div>
          {links.length > 0 ? (
            <div className="mt-8 flex flex-wrap gap-3">
              {links.map((l, i) => {
                const link = l as Record<string, unknown>;
                const label =
                  typeof link.label === "string" ? link.label : "Acheter";
                const url = typeof link.url === "string" ? link.url : "#";
                return (
                  <a
                    key={i}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex rounded-full bg-stone-900 px-5 py-2 text-sm text-white hover:bg-stone-800"
                  >
                    {label}
                  </a>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>

      {recipes.length > 0 ? (
        <section className="mt-16">
          <h2 className="font-serif text-2xl text-stone-900">
            Recettes du livre
          </h2>
          <ul className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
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
    </article>
  );
}
