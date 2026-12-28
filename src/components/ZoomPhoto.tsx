interface ZoomPhotoProps {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  /** Parte da foto que o recorte preserva, em object-position. */
  focus: string;
  /** Foto da abertura: carrega primeiro. */
  priority?: boolean;
}

/** Foto que cresce enquanto a pessoa rola. */
export function ZoomPhoto({ src, alt, caption, width, height, focus, priority = false }: ZoomPhotoProps) {
  return (
    <figure data-progress="long" className="zoom">
      <div className="zoom-frame">
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className="zoom-photo"
          style={{ objectPosition: focus }}
        />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
