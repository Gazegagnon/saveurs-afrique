import { ContentCard } from "@/components/ContentCard";
import { fetchStrapi } from "@/lib/strapi";

type Row = Record<string, unknown>;
type ListRes = { data?: Row[] };

export const metadata = { title: "TV & vidéos", description: "Vidéos et émissions" };

function formatDuration(sec: unknown) {
  if (typeof sec !== "number" || sec < 0) return undefined;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default async function TvPage() {
  let rows: Row[] = [];
  try {
    const json = await fetchStrapi<ListRes>(
      "/api/videos?pagination[pageSize]=48&sort=publishedOn:desc&populate[thumbnail]=true"
    );
    rows = json.data ?? [];
  } catch {
    rows = [];
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">TV &amp; vidéos</h1>
      <p className="mt-2 text-stone-600">Émissions, extraits et tutoriels.</p>
      {rows.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-stone-600">
          Aucune vidéo publiée. Ajoutez des entrées dans Strapi → Video.
        </p>
      ) : (
        <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((v) => {
            const slug = typeof v.slug === "string" ? v.slug : "";
            const title = typeof v.title === "string" ? v.title : "Vidéo";
            const dur = formatDuration(v.durationSec);
            const prov =
              typeof v.provider === "string" ? v.provider : undefined;
            return (
              <li key={String(v.documentId ?? v.id)}>
                <ContentCard
                  href={`/tv/${slug}`}
                  title={title}
                  image={v.thumbnail}
                  meta={[prov, dur].filter(Boolean).join(" · ")}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
