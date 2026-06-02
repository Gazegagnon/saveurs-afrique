import Image from "next/image";
import Link from "next/link";
import { mediaUrl } from "@/lib/strapi";

type Recipe = {
  slug?: string;
  title?: string;
  summary?: string;
  totalTimeMin?: number;
  difficulty?: string;
  heroImage?: unknown;
};

export function RecipeCard({
  recipe,
  priority = false,
}: {
  recipe: Recipe;
  priority?: boolean;
}) {
  const img = mediaUrl(recipe.heroImage);
  const href = recipe.slug ? `/recipes/${recipe.slug}` : "#";

  return (
    <article className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm transition hover:shadow-md">
      <Link href={href} className="block">
        <div className="relative aspect-[4/3] w-full bg-stone-100">
          {img ? (
            <Image
              src={img}
              alt={recipe.title ?? "Recette"}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
              priority={priority}
            />
          ) : null}
        </div>
        <div className="p-4">
          <h2 className="font-serif text-lg text-stone-900">{recipe.title}</h2>
          {recipe.summary ? (
            <p className="mt-1 line-clamp-2 text-sm text-stone-600">
              {recipe.summary}
            </p>
          ) : null}
          <div className="mt-2 flex gap-3 text-xs text-stone-500">
            {typeof recipe.totalTimeMin === "number" ? (
              <span>{recipe.totalTimeMin} min</span>
            ) : null}
            {recipe.difficulty ? (
              <span className="capitalize">{recipe.difficulty}</span>
            ) : null}
          </div>
        </div>
      </Link>
    </article>
  );
}
