import Link from "next/link";
import { Pagination } from "@/components/Pagination";
import { RecipeCard } from "@/components/RecipeCard";
import { RecipeSearchForm } from "@/components/RecipeSearchForm";
import { fetchStrapi } from "@/lib/strapi";

type RecipeEntry = Record<string, unknown>;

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

type CategoryEntry = { slug?: string; name?: string };
type TagEntry = { slug?: string; name?: string };

type CategoriesResponse = { data?: CategoryEntry[] };
type TagsResponse = { data?: TagEntry[] };

const PAGE_SIZE = 12;

export const metadata = {
  title: "Recettes",
  description:
    "Recettes d'Afrique de l'Ouest et centrale, classées par pays et par niveau.",
};

function parsePage(raw?: string): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}

function buildRecipesQuery(
  q: string | undefined,
  category: string | undefined,
  tag: string | undefined,
  page: number
): string {
  const params = new URLSearchParams();
  params.set("pagination[page]", String(page));
  params.set("pagination[pageSize]", String(PAGE_SIZE));
  params.set("sort", "publishedAt:desc");
  params.set("populate[heroImage]", "true");

  if (q && q.trim().length > 0) {
    const clean = q.trim();
    params.set("filters[$or][0][title][$containsi]", clean);
    params.set("filters[$or][1][summary][$containsi]", clean);
  }
  if (category && category.trim().length > 0) {
    params.set("filters[categories][slug][$eq]", category.trim());
  }
  if (tag && tag.trim().length > 0) {
    params.set("filters[tags][slug][$eq]", tag.trim());
  }

  return `/api/recipes?${params.toString()}`;
}

function buildPageHref(
  q: string | undefined,
  category: string | undefined,
  tag: string | undefined,
  page: number
): string {
  const sp = new URLSearchParams();
  if (q && q.trim().length > 0) sp.set("q", q.trim());
  if (category && category.trim().length > 0) sp.set("category", category.trim());
  if (tag && tag.trim().length > 0) sp.set("tag", tag.trim());
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `/recipes?${qs}` : "/recipes";
}

export default async function RecipesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    tag?: string;
    page?: string;
  }>;
}) {
  const { q, category, tag, page: pageRaw } = await searchParams;
  const page = parsePage(pageRaw);

  let recipes: RecipeEntry[] = [];
  let total = 0;
  let pageCount = 1;
  try {
    const json = await fetchStrapi<RecipesResponse>(
      buildRecipesQuery(q, category, tag, page)
    );
    recipes = json.data ?? [];
    total = json.meta?.pagination?.total ?? recipes.length;
    pageCount =
      json.meta?.pagination?.pageCount ??
      Math.max(1, Math.ceil(total / PAGE_SIZE));
  } catch {
    recipes = [];
  }

  let categories: CategoryEntry[] = [];
  try {
    const json = await fetchStrapi<CategoriesResponse>(
      "/api/categories?pagination[pageSize]=50&sort=name:asc"
    );
    categories = json.data ?? [];
  } catch {
    categories = [];
  }

  let tags: TagEntry[] = [];
  try {
    const json = await fetchStrapi<TagsResponse>(
      "/api/tags?pagination[pageSize]=50&sort=name:asc"
    );
    tags = json.data ?? [];
  } catch {
    tags = [];
  }

  const categoryOptions = categories
    .filter(
      (c): c is { slug: string; name: string } =>
        typeof c.slug === "string" && typeof c.name === "string"
    )
    .map(({ slug, name }) => ({ slug, name }));

  const tagOptions = tags
    .filter(
      (t): t is { slug: string; name: string } =>
        typeof t.slug === "string" && typeof t.name === "string"
    )
    .map(({ slug, name }) => ({ slug, name }));

  const hasQuery = Boolean(q || category || tag);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">Recettes</h1>
      <p className="mt-2 text-stone-600">
        Par pays, par niveau : des plats d&apos;Afrique de l&apos;Ouest et
        centrale, choisis pour être faciles à reproduire chez vous.
      </p>

      <RecipeSearchForm
        q={q}
        category={category}
        categories={categoryOptions}
      />

      {categoryOptions.length > 0 ? (
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Pays &amp; régions
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {categoryOptions.map((c) => {
              const active = c.slug === category;
              return (
                <Link
                  key={c.slug}
                  href={`/recipes/category/${c.slug}`}
                  className={
                    active
                      ? "inline-flex items-center rounded-full bg-stone-900 px-3 py-1 text-xs font-medium text-white"
                      : "inline-flex items-center rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-medium text-stone-700 hover:border-stone-500 hover:text-stone-900"
                  }
                >
                  {c.name}
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}

      {tagOptions.length > 0 ? (
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Tags
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {tagOptions.map((t) => {
              const active = t.slug === tag;
              return (
                <Link
                  key={t.slug}
                  href={`/recipes/tag/${t.slug}`}
                  className={
                    active
                      ? "inline-flex items-center rounded-full bg-amber-800 px-3 py-1 text-xs font-medium text-white"
                      : "inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900 hover:border-amber-400"
                  }
                >
                  #{t.name}
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}

      <p className="mt-6 text-sm text-stone-500">
        {total === 0
          ? hasQuery
            ? "Aucune recette ne correspond à votre recherche."
            : "Aucune recette au total."
          : pageCount > 1
            ? `${total} recette${total > 1 ? "s" : ""}${hasQuery ? " trouvée" + (total > 1 ? "s" : "") : ""} — page ${page} / ${pageCount}`
            : `${total} recette${total > 1 ? "s" : ""}${hasQuery ? " trouvée" + (total > 1 ? "s" : "") : " au total"}`}
      </p>

      {recipes.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-stone-600">
          {hasQuery
            ? "Aucune recette ne correspond à votre recherche."
            : "Aucune recette publiée pour l’instant. Ajoutez-en dans Strapi (Content Manager → Recipe → Publish)."}
        </p>
      ) : (
        <>
          <ul className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((r, i) => (
              <li key={String(r.documentId ?? r.id)}>
                <RecipeCard recipe={r as RecipeEntry} priority={i === 0} />
              </li>
            ))}
          </ul>

          <Pagination
            currentPage={page}
            pageCount={pageCount}
            buildHref={(p) => buildPageHref(q, category, tag, p)}
          />
        </>
      )}
    </div>
  );
}
