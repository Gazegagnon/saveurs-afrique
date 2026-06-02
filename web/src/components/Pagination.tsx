import Link from "next/link";

/**
 * Génère une liste compacte de pages à afficher, avec éventuelles ellipses.
 * Ex. currentPage=7, pageCount=20  ->  [1, "…", 6, 7, 8, "…", 20]
 */
function buildPageList(currentPage: number, pageCount: number): Array<number | "ellipsis"> {
  const pages = new Set<number>();
  pages.add(1);
  pages.add(pageCount);
  for (let p = currentPage - 1; p <= currentPage + 1; p++) {
    if (p >= 1 && p <= pageCount) pages.add(p);
  }

  const sorted = Array.from(pages).sort((a, b) => a - b);
  const result: Array<number | "ellipsis"> = [];
  for (let i = 0; i < sorted.length; i++) {
    result.push(sorted[i]);
    const next = sorted[i + 1];
    if (next !== undefined && next - sorted[i] > 1) {
      result.push("ellipsis");
    }
  }
  return result;
}

export function Pagination({
  currentPage,
  pageCount,
  buildHref,
}: {
  currentPage: number;
  pageCount: number;
  /** Retourne l'URL à utiliser pour aller à la page `page` (1-indexée). */
  buildHref: (page: number) => string;
}) {
  if (pageCount <= 1) return null;

  const safeCurrent = Math.min(Math.max(1, currentPage), pageCount);
  const pages = buildPageList(safeCurrent, pageCount);
  const hasPrev = safeCurrent > 1;
  const hasNext = safeCurrent < pageCount;

  const baseItem =
    "inline-flex min-w-10 items-center justify-center rounded-md border px-3 py-2 text-sm font-medium transition";
  const inactiveItem =
    "border-stone-300 bg-white text-stone-700 hover:border-stone-500 hover:text-stone-900";
  const activeItem = "border-stone-900 bg-stone-900 text-white";
  const disabledItem =
    "pointer-events-none border-stone-200 bg-stone-50 text-stone-400";

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex flex-wrap items-center justify-center gap-2"
    >
      {hasPrev ? (
        <Link
          href={buildHref(safeCurrent - 1)}
          rel="prev"
          className={`${baseItem} ${inactiveItem}`}
        >
          ← Précédent
        </Link>
      ) : (
        <span className={`${baseItem} ${disabledItem}`} aria-disabled="true">
          ← Précédent
        </span>
      )}

      {pages.map((p, idx) => {
        if (p === "ellipsis") {
          return (
            <span
              key={`ellipsis-${idx}`}
              className="inline-flex min-w-10 items-center justify-center px-2 text-sm text-stone-500"
              aria-hidden="true"
            >
              …
            </span>
          );
        }
        const isActive = p === safeCurrent;
        return (
          <Link
            key={p}
            href={buildHref(p)}
            aria-current={isActive ? "page" : undefined}
            className={`${baseItem} ${isActive ? activeItem : inactiveItem}`}
          >
            {p}
          </Link>
        );
      })}

      {hasNext ? (
        <Link
          href={buildHref(safeCurrent + 1)}
          rel="next"
          className={`${baseItem} ${inactiveItem}`}
        >
          Suivant →
        </Link>
      ) : (
        <span className={`${baseItem} ${disabledItem}`} aria-disabled="true">
          Suivant →
        </span>
      )}
    </nav>
  );
}
