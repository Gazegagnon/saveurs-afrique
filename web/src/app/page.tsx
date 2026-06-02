import Image from "next/image";
import Link from "next/link";
import { RecipeCard } from "@/components/RecipeCard";
import { fetchStrapi, getStrapiURL, mediaUrl } from "@/lib/strapi";

type RecipeEntry = Record<string, unknown>;

type RecipesResponse = { data?: RecipeEntry[] };

type HomeData = {
  hero?: {
    title?: string;
    subtitle?: string;
    ctaLabel?: string;
    ctaUrl?: string;
    image?: unknown;
  };
};

type HomeResponse = { data?: HomeData };

export default async function HomePage() {
  let home: HomeData | undefined;
  let recipes: RecipeEntry[] = [];

  try {
    const h = await fetchStrapi<HomeResponse>(
      "/api/home?populate[hero][populate]=image&populate[featuredRecipe][populate]=heroImage&populate[recipeSelections][populate]=recipes&populate[recipeSelections][populate]=recipes.heroImage",
      undefined,
      { skipPublishedFilter: true }
    );
    home = h.data;
  } catch {
    home = undefined;
  }

  try {
    const r = await fetchStrapi<RecipesResponse>(
      "/api/recipes?pagination[pageSize]=6&sort=publishedAt:desc&populate[heroImage]=true"
    );
    recipes = r.data ?? [];
  } catch {
    recipes = [];
  }

  const hero = home?.hero;
  const heroImg = hero?.image ? mediaUrl(hero.image) : null;

  return (
    <div className="flex flex-col">
      <section className="border-b border-stone-200 bg-[#fdfbf7]">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 py-14 md:grid-cols-2 md:items-center">
          <div>
            <h1 className="font-serif text-4xl leading-tight text-stone-900 md:text-5xl">
              {hero?.title ?? "Recettes d'Afrique, faciles à apprendre"}
            </h1>
            {hero?.subtitle ? (
              <p className="mt-4 text-lg text-stone-700">{hero.subtitle}</p>
            ) : (
              <p className="mt-4 text-lg text-stone-700">
                Cuisines d&apos;Afrique de l&apos;Ouest et centrale : plats
                accessibles, pas à pas, pour débuter en toute confiance.
              </p>
            )}
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/recipes"
                className="inline-flex rounded-full bg-stone-900 px-6 py-3 text-sm font-medium text-white hover:bg-stone-800"
              >
                {hero?.ctaLabel ?? "Voir les recettes"}
              </Link>
              {hero?.ctaUrl ? (
                <a
                  href={
                    hero.ctaUrl.startsWith("http")
                      ? hero.ctaUrl
                      : getStrapiURL(hero.ctaUrl)
                  }
                  className="inline-flex items-center rounded-full border border-stone-300 px-6 py-3 text-sm font-medium text-stone-800 hover:bg-stone-100"
                >
                  En savoir plus
                </a>
              ) : null}
            </div>
          </div>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-stone-200 shadow-inner">
            {heroImg ? (
              <Image
                src={heroImg}
                alt=""
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center p-6 text-center text-stone-500">
                Configurez le bloc Hero dans Strapi (Single type → Home).
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-4 py-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-serif text-2xl text-stone-900">À découvrir</h2>
          <Link
            href="/recipes"
            className="text-sm font-medium text-amber-800 hover:underline"
          >
            Toutes les recettes
          </Link>
        </div>
        {recipes.length === 0 ? (
          <p className="mt-8 rounded-lg border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-stone-600">
            Aucune recette publiée. Créez une recette dans Strapi et cliquez sur
            Publish.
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
      </section>
    </div>
  );
}
