import Link from "next/link";
import { notFound } from "next/navigation";
import { RichTextBlock } from "@/components/RichTextBlock";
import { fetchStrapi } from "@/lib/strapi";

type Row = Record<string, unknown>;
type OneRes = { data?: Row[] };

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let row: Row | undefined;
  try {
    const json = await fetchStrapi<OneRes>(
      `/api/events?filters[slug][$eq]=${encodeURIComponent(slug)}`
    );
    row = json.data?.[0];
  } catch {
    notFound();
  }
  if (!row) notFound();

  const title = typeof row.title === "string" ? row.title : slug;
  const place =
    typeof row.locationName === "string" ? row.locationName : "";
  const address =
    typeof row.locationAddress === "string" ? row.locationAddress : "";
  const ticket =
    typeof row.ticketUrl === "string" ? row.ticketUrl : undefined;

  let when = "";
  if (typeof row.startAt === "string") {
    try {
      when = new Date(row.startAt).toLocaleString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      when = row.startAt;
    }
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Link
        href="/diary"
        className="text-sm font-medium text-amber-800 hover:underline"
      >
        ← Agenda
      </Link>
      <h1 className="mt-6 font-serif text-4xl text-stone-900">{title}</h1>
      {when ? <p className="mt-4 text-stone-700">{when}</p> : null}
      {place ? (
        <p className="mt-2 font-medium text-stone-800">{place}</p>
      ) : null}
      {address ? (
        <p className="mt-1 whitespace-pre-wrap text-stone-600">{address}</p>
      ) : null}
      {ticket ? (
        <a
          href={ticket}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex rounded-full bg-stone-900 px-6 py-3 text-sm text-white hover:bg-stone-800"
        >
          Billets / inscription
        </a>
      ) : null}
      <div className="mt-10">
        <RichTextBlock value={row.description} />
      </div>
    </article>
  );
}
