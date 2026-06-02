import Image from "next/image";
import Link from "next/link";
import { mediaUrl } from "@/lib/strapi";

type Props = {
  href: string;
  title: string;
  excerpt?: string;
  image?: unknown;
  meta?: string;
};

export function ContentCard({ href, title, excerpt, image, meta }: Props) {
  const img = mediaUrl(image);

  return (
    <article className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm transition hover:shadow-md">
      <Link href={href} className="block">
        <div className="relative aspect-[4/3] w-full bg-stone-100">
          {img ? (
            <Image
              src={img}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-stone-400">
              Pas d’image
            </div>
          )}
        </div>
        <div className="p-4">
          <h2 className="font-serif text-lg text-stone-900">{title}</h2>
          {meta ? (
            <p className="mt-1 text-xs text-stone-500">{meta}</p>
          ) : null}
          {excerpt ? (
            <p className="mt-2 line-clamp-2 text-sm text-stone-600">{excerpt}</p>
          ) : null}
        </div>
      </Link>
    </article>
  );
}
