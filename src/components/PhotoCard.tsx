interface PhotoCardProps {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  /** Proporção do recorte, em classe do Tailwind. */
  ratio: string;
  /** Foto da abertura: carrega primeiro. */
  priority?: boolean;
  className?: string;
}

export function PhotoCard({ src, alt, caption, width, height, ratio, priority = false, className = "" }: PhotoCardProps) {
  return (
    <figure className={`rounded-card bg-white p-3 ${className}`}>
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        className={`h-auto w-full rounded-[20px] object-cover ${ratio}`}
      />
      <figcaption className="px-2 pb-1 pt-3 text-base/[25px] text-muted">{caption}</figcaption>
    </figure>
  );
}
