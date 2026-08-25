import { CmsImage } from "@/components/ui/CmsImage";
import { getLocalImageSize } from "@/lib/local-image-size";
import styles from "./ClientWorkHero.module.css";

type ClientWorkHeroProps = {
  src: string;
  alt: string;
  title: string;
};

export async function ClientWorkHero({ src, alt, title }: ClientWorkHeroProps) {
  const size = await getLocalImageSize(src);

  return (
    <section className={styles.hero} aria-label={title}>
      <h1 className="sr-only">{title}</h1>
      {size ? (
        <CmsImage
          src={src}
          alt={alt}
          width={size.width}
          height={size.height}
          priority
          fetchPriority="high"
          decoding="async"
          sizes="100vw"
          className={styles.image}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- unknown intrinsic size
        <img
          src={src}
          alt={alt}
          decoding="async"
          fetchPriority="high"
          className={styles.image}
        />
      )}
    </section>
  );
}
