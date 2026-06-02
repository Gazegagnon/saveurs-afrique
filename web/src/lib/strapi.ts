const STRAPI =
  process.env.NEXT_PUBLIC_STRAPI_URL ?? "http://127.0.0.1:1337";

export function getStrapiURL(path: string): string {
  const base = STRAPI.replace(/\/$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${base}${p}`;
}

/**
 * Strapi v5 + brouillon & publication : sans ce paramètre, `find` renvoie
 * les **brouillons** par défaut, pas les contenus publiés.
 */
export function publishedOnly(path: string): string {
  if (path.includes("status=published")) return path;
  return path.includes("?") ? `${path}&status=published` : `${path}?status=published`;
}

export async function fetchStrapi<T>(
  path: string,
  init?: RequestInit,
  opts?: { skipPublishedFilter?: boolean }
): Promise<T> {
  const queryPath =
    opts?.skipPublishedFilter === true ? path : publishedOnly(path);
  const res = await fetch(getStrapiURL(queryPath), {
    ...init,
    next: { revalidate: 60 },
  });
  if (!res.ok) {
    throw new Error(`Strapi ${res.status}: ${path}`);
  }
  return res.json() as Promise<T>;
}

export function mediaUrl(media: unknown): string | null {
  if (!media || typeof media !== "object") return null;
  const m = media as Record<string, unknown>;
  const url = m.url;
  if (typeof url === "string" && url.length) {
    return url.startsWith("http") ? url : getStrapiURL(url);
  }
  if (m.data) return mediaUrl(m.data);
  if (m.attributes) return mediaUrl(m.attributes);
  return null;
}
