type CategoryOption = { slug: string; name: string };

export function RecipeSearchForm({
  q,
  category,
  categories,
}: {
  q?: string;
  category?: string;
  categories: CategoryOption[];
}) {
  return (
    <form
      action="/recipes"
      method="get"
      className="mt-8 flex flex-col gap-3 rounded-lg border border-stone-200 bg-white p-4 sm:flex-row sm:items-end"
    >
      <label className="flex-1">
        <span className="block text-sm font-medium text-stone-700">
          Rechercher
        </span>
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Kedjenou, attiéké, riz gras..."
          className="mt-1 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-sm focus:border-amber-700 focus:outline-none focus:ring-1 focus:ring-amber-700"
        />
      </label>

      <label className="sm:w-60">
        <span className="block text-sm font-medium text-stone-700">
          Catégorie
        </span>
        <select
          name="category"
          defaultValue={category ?? ""}
          className="mt-1 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-sm focus:border-amber-700 focus:outline-none focus:ring-1 focus:ring-amber-700"
        >
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <div className="flex gap-2">
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
        >
          Rechercher
        </button>
        {(q || category) ? (
          <a
            href="/recipes"
            className="inline-flex items-center justify-center rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
          >
            Réinitialiser
          </a>
        ) : null}
      </div>
    </form>
  );
}
