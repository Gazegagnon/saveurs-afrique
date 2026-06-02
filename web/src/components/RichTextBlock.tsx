/**
 * Affiche du contenu Strapi richtext (souvent HTML) ou du texte brut.
 */
export function RichTextBlock({ value }: { value: unknown }) {
  if (value == null) return null;
  if (typeof value === "string") {
    if (value.includes("<")) {
      return (
        <div
          className="richtext max-w-none space-y-4 text-stone-800 [&_a]:text-amber-800 [&_h2]:mt-8 [&_h2]:font-serif [&_h2]:text-2xl [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5"
          dangerouslySetInnerHTML={{ __html: value }}
        />
      );
    }
    return (
      <p className="whitespace-pre-wrap leading-relaxed text-stone-800">
        {value}
      </p>
    );
  }
  return (
    <pre className="overflow-auto text-sm text-stone-600">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}
