import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchStrapi, mediaUrl } from "@/lib/strapi";

type RecipeEntry = Record<string, unknown>;

type OneRecipeResponse = {
  data?: RecipeEntry[];
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return {
    title: `Recette : ${slug}`,
  };
}

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let recipe: RecipeEntry | undefined;
  try {
    const json = await fetchStrapi<OneRecipeResponse>(
      `/api/recipes?filters[slug][$eq]=${encodeURIComponent(
        slug
      )}&populate[heroImage]=true&populate[categories]=true&populate[ingredients]=true&populate[steps]=true`
    );
    recipe = json.data?.[0];
  } catch {
    notFound();
  }

  if (!recipe) notFound();

  const title = typeof recipe.title === "string" ? recipe.title : slug;
  const summary =
    typeof recipe.summary === "string" ? recipe.summary : undefined;
  const img = mediaUrl(recipe.heroImage);
  const ingredients = Array.isArray(recipe.ingredients)
    ? recipe.ingredients
    : [];
  const steps = Array.isArray(recipe.steps) ? recipe.steps : [];

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Link
        href="/recipes"
        className="text-sm font-medium text-amber-800 hover:underline"
      >
        ← Toutes les recettes
      </Link>
      <h1 className="mt-6 font-serif text-4xl text-stone-900">{title}</h1>
      {summary ? (
        <p className="mt-4 text-lg leading-relaxed text-stone-700">{summary}</p>
      ) : null}
      {img ? (
        <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-lg bg-stone-100">
          <Image
            src={img}
            alt=""
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, 768px"
          />
        </div>
      ) : null}

      <section className="mt-10">
        <h2 className="font-serif text-2xl text-stone-900">Ingrédients</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-stone-800">
          {ingredients.map((ing, i) => {
            const row = ing as Record<string, unknown>;
            const name = typeof row.name === "string" ? row.name : "";
            const qty = row.quantity != null ? String(row.quantity) : "";
            const unit = typeof row.unit === "string" ? row.unit : "";
            const line = [qty, unit, name].filter(Boolean).join(" ");
            return <li key={i}>{line}</li>;
          })}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-serif text-2xl text-stone-900">Étapes</h2>
        <ol className="mt-4 list-decimal space-y-4 pl-5 text-stone-800">
          {steps.map((st, i) => {
            const row = st as Record<string, unknown>;
            const text =
              typeof row.text === "string"
                ? row.text
                : String(row.text ?? "");
            return (
              <li key={i} className="leading-relaxed">
                {text}
              </li>
            );
          })}
        </ol>
      </section>
    </article>
  );
}
