import Link from "next/link";
import { notFound } from "next/navigation";
import { Pagination } from "@/components/Pagination";
import { RecipeCard } from "@/components/RecipeCard";
import { fetchStrapi } from "@/lib/strapi";

type RecipeEntry = Record<string, unknown>;

type TagEntry = {
  name?: string;
  slug?: string;
};

type TagResponse = { data?: TagEntry[] };

type RecipesResponse = {
  data?: RecipeEntry[];
  meta?: {
    pagination?: {
      page?: number;
      pageSize?: number;
      pageCount?: number;
      total?: number;
    };
  };
};

const PAGE_SIZE = 12;

function parsePage(raw?: string): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let tag: TagEntry | undefined;
  try {
    const json = await fetchStrapi<TagResponse>(
      `/api/tags?filters[slug][$eq]=${encodeURIComponent(slug)}`
    );
    tag = json.data?.[0];
  } catch {
    tag = undefined;
  }

  const name = tag?.name ?? slug;
  return {
    title: `Tag : ${name}`,
    description: `Toutes les recettes associées au tag « ${name} ».`,
  };
}

export default async function TagPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const { page: pageRaw } = await searchParams;
  const page = parsePage(pageRaw);

  let tag: TagEntry | undefined;
  try {
    const json = await fetchStrapi<TagResponse>(
      `/api/tags?filters[slug][$eq]=${encodeURIComponent(slug)}`
    );
    tag = json.data?.[0];
  } catch {
    tag = undefined;
  }

  if (!tag) notFound();

  let recipes: RecipeEntry[] = [];
  let total = 0;
  let pageCount = 1;
  try {
    const json = await fetchStrapi<RecipesResponse>(
      `/api/recipes?filters[tags][slug][$eq]=${encodeURIComponent(
        slug
      )}&pagination[page]=${page}&pagination[pageSize]=${PAGE_SIZE}&sort=publishedAt:desc&populate[heroImage]=true`
    );
    recipes = json.data ?? [];
    total = json.meta?.pagination?.total ?? recipes.length;
    pageCount =
      json.meta?.pagination?.pageCount ??
      Math.max(1, Math.ceil(total / PAGE_SIZE));
  } catch {
    recipes = [];
  }

  const buildHref = (p: number) =>
    p > 1 ? `/recipes/tag/${slug}?page=${p}` : `/recipes/tag/${slug}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link
        href="/recipes"
        className="text-sm font-medium text-amber-800 hover:underline"
      >
        ← Toutes les recettes
      </Link>
      <h1 className="mt-6 font-serif text-3xl text-stone-900">
        #{tag.name ?? slug}
      </h1>
      <p className="mt-4 text-sm text-stone-500">
        {total} recette{total > 1 ? "s" : ""} avec ce tag
        {pageCount > 1 ? ` — page ${page} / ${pageCount}` : ""}
      </p>

      {recipes.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-stone-600">
          Pas encore de recette publiée avec le tag « {tag.name ?? slug} ».
        </p>
      ) : (
        <>
          <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((r, i) => (
              <li
                key={String(
                  (r as { documentId?: unknown; id?: unknown }).documentId ??
                    (r as { id?: unknown }).id
                )}
              >
                <RecipeCard recipe={r as RecipeEntry} priority={i === 0} />
              </li>
            ))}
          </ul>

          <Pagination
            currentPage={page}
            pageCount={pageCount}
            buildHref={buildHref}
          />
        </>
      )}
    </div>
  );
}
