import { RichTextBlock } from "@/components/RichTextBlock";
import { fetchStrapi } from "@/lib/strapi";

type Row = Record<string, unknown>;
type OneRes = { data?: Row[] };

export const metadata = {
  title: "À propos",
  description: "Présentation",
};

export default async function AboutPage() {
  let row: Row | undefined;
  try {
    const json = await fetchStrapi<OneRes>(
      "/api/pages?filters[slug][$eq]=about&pagination[pageSize]=1"
    );
    row = json.data?.[0];
  } catch {
    row = undefined;
  }

  if (!row) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-serif text-3xl text-stone-900">À propos</h1>
        <p className="mt-6 leading-relaxed text-stone-700">
          Créez une entrée dans Strapi : <strong>Page</strong>, avec le slug{" "}
          <code className="rounded bg-stone-100 px-1">about</code>, puis publiez
          le contenu. Cette page s’affichera automatiquement ici.
        </p>
      </div>
    );
  }

  const title = typeof row.title === "string" ? row.title : "À propos";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-4xl text-stone-900">{title}</h1>
      <div className="mt-8">
        <RichTextBlock value={row.content} />
      </div>
    </div>
  );
}
