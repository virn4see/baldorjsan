import { imgSmall, imgSrc } from "@/lib/images";

/** Responsive photo, from public/img or uploaded in the admin panel (both 1600 px and 720 px). Nothing without a name. */
type ImgProps = {
  name: string;
  alt: string;
  sizes?: string;
  className?: string;
  eager?: boolean;
  archival?: boolean;
};

export function Img({ name, alt, sizes = "100vw", className = "", eager = false, archival = false }: ImgProps) {
  if (!name) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP pair, no optimizer needed
    <img
      src={imgSrc(name)}
      srcSet={`${imgSmall(name)} 720w, ${imgSrc(name)} 1600w`}
      sizes={sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={`${archival ? "archival " : ""}${className}`}
    />
  );
}
