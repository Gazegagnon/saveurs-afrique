import Link from "next/link";
import { notFound } from "next/navigation";
import { Pagination } from "@/components/Pagination";
import { RecipeCard } from "@/components/RecipeCard";
import { fetchStrapi } from "@/lib/strapi";

type RecipeEntry = Record<string, unknown>;

type CategoryEntry = {
  name?: string;
  slug?: string;
  description?: string;
};

type CategoryResponse = { data?: CategoryEntry[] };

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
  let category: CategoryEntry | undefined;
  try {
    const json = await fetchStrapi<CategoryResponse>(
      `/api/categories?filters[slug][$eq]=${encodeURIComponent(slug)}`
    );
    category = json.data?.[0];
  } catch {
    category = undefined;
  }

  const name = category?.name ?? slug;
  return {
    title: `Catégorie : ${name}`,
    description:
      category?.description ??
      `Toutes les recettes de la catégorie ${name}.`,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const { page: pageRaw } = await searchParams;
  const page = parsePage(pageRaw);

  let category: CategoryEntry | undefined;
  try {
    const json = await fetchStrapi<CategoryResponse>(
      `/api/categories?filters[slug][$eq]=${encodeURIComponent(slug)}`
    );
    category = json.data?.[0];
  } catch {
    category = undefined;
  }

  if (!category) notFound();

  let recipes: RecipeEntry[] = [];
  let total = 0;
  let pageCount = 1;
  try {
    const json = await fetchStrapi<RecipesResponse>(
      `/api/recipes?filters[categories][slug][$eq]=${encodeURIComponent(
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
    p > 1
      ? `/recipes/category/${slug}?page=${p}`
      : `/recipes/category/${slug}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link
        href="/recipes"
        className="text-sm font-medium text-amber-800 hover:underline"
      >
        ← Toutes les recettes
      </Link>
      <h1 className="mt-6 font-serif text-3xl text-stone-900">
        {category.name ?? slug}
      </h1>
      {category.description ? (
        <p className="mt-2 max-w-2xl text-stone-600">{category.description}</p>
      ) : null}
      <p className="mt-4 text-sm text-stone-500">
        {total} recette{total > 1 ? "s" : ""} dans cette catégorie
        {pageCount > 1 ? ` — page ${page} / ${pageCount}` : ""}
      </p>

      {recipes.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-stone-600">
          Pas encore de recette publiée dans « {category.name ?? slug} ».
        </p>
      ) : (
        <>
          <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((r, i) => (
              <li key={String(r.documentId ?? r.id)}>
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
