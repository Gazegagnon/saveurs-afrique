type Props = {
  provider: string;
  providerId: string;
  title: string;
};

export function VideoEmbed({ provider, providerId, title }: Props) {
  const src =
    provider === "vimeo"
      ? `https://player.vimeo.com/video/${providerId}`
      : `https://www.youtube.com/embed/${providerId}`;

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
      <iframe
        src={src}
        title={title}
        className="absolute inset-0 h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
