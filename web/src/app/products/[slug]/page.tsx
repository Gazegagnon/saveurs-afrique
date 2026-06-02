import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichTextBlock } from "@/components/RichTextBlock";
import { fetchStrapi, mediaUrl } from "@/lib/strapi";

type Row = Record<string, unknown>;
type OneRes = { data?: Row[] };

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let row: Row | undefined;
  try {
    const json = await fetchStrapi<OneRes>(
      `/api/products?filters[slug][$eq]=${encodeURIComponent(
        slug
      )}&populate[images]=true&populate[merchantLinks]=true`
    );
    row = json.data?.[0];
  } catch {
    notFound();
  }
  if (!row) notFound();

  const name = typeof row.name === "string" ? row.name : slug;
  const images = Array.isArray(row.images) ? row.images : [];
  const first = images[0];
  const hero = mediaUrl(first);
  const links = Array.isArray(row.merchantLinks) ? row.merchantLinks : [];

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Link
        href="/products"
        className="text-sm font-medium text-amber-800 hover:underline"
      >
        ← Produits
      </Link>
      <h1 className="mt-6 font-serif text-4xl text-stone-900">{name}</h1>
      {typeof row.collectionLabel === "string" ? (
        <p className="mt-2 text-stone-600">{row.collectionLabel}</p>
      ) : null}
      {hero ? (
        <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-lg bg-stone-100">
          <Image
            src={hero}
            alt=""
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, 768px"
          />
        </div>
      ) : null}
      <div className="mt-8">
        <RichTextBlock value={row.description} />
      </div>
      {links.length > 0 ? (
        <div className="mt-8 flex flex-wrap gap-3">
          {links.map((l, i) => {
            const link = l as Record<string, unknown>;
            const label =
              typeof link.label === "string" ? link.label : "Acheter";
            const url = typeof link.url === "string" ? link.url : "#";
            return (
              <a
                key={i}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex rounded-full border border-stone-300 px-5 py-2 text-sm hover:bg-stone-100"
              >
                {label}
              </a>
            );
          })}
        </div>
      ) : null}
    </article>
  );
}
