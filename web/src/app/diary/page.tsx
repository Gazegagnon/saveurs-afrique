import Link from "next/link";
import { fetchStrapi } from "@/lib/strapi";

type Row = Record<string, unknown>;
type ListRes = { data?: Row[] };

export const metadata = { title: "Agenda", description: "Événements et dates" };

function formatRange(start: unknown, end: unknown) {
  if (typeof start !== "string") return "";
  try {
    const a = new Date(start);
    const opts: Intl.DateTimeFormatOptions = {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    let s = a.toLocaleString("fr-FR", opts);
    if (typeof end === "string") {
      const b = new Date(end);
      s += ` – ${b.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
    }
    return s;
  } catch {
    return String(start);
  }
}

export default async function DiaryPage() {
  const from = new Date().toISOString();
  let rows: Row[] = [];
  try {
    const json = await fetchStrapi<ListRes>(
      `/api/events?pagination[pageSize]=100&sort=startAt:asc&filters[startAt][$gte]=${encodeURIComponent(
        from
      )}`
    );
    rows = json.data ?? [];
  } catch {
    rows = [];
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">Agenda</h1>
      <p className="mt-2 text-stone-600">Prochains événements.</p>
      {rows.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-stone-600">
          Aucun événement à venir. Ajoutez des entrées dans Strapi → Event (avec
          date future).
        </p>
      ) : (
        <ul className="mt-10 space-y-6">
          {rows.map((e) => {
            const slug = typeof e.slug === "string" ? e.slug : "";
            const title = typeof e.title === "string" ? e.title : "Événement";
            const place =
              typeof e.locationName === "string" ? e.locationName : "";
            return (
              <li
                key={String(e.documentId ?? e.id)}
                className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm"
              >
                <p className="text-sm text-amber-900">
                  {formatRange(e.startAt, e.endAt)}
                </p>
                <h2 className="mt-2 font-serif text-xl text-stone-900">
                  <Link
                    href={`/diary/${slug}`}
                    className="hover:underline"
                  >
                    {title}
                  </Link>
                </h2>
                {place ? (
                  <p className="mt-1 text-stone-600">{place}</p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
