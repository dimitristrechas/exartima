import type { Media } from '@/payload-types';
import { optimizeCloudinaryUrl } from '@/shared/cloudinaryUrl';
import { CategoryIcon } from './CategoryIcon';

type PartImageProps = {
  image: number | Media | null | undefined;
  imageAlt?: string | null;
  categorySlug?: string;
  imageClassName?: string;
  placeholderClassName?: string;
};

function isPopulatedMedia(
  image: number | Media | null | undefined,
): image is Media & { url: string } {
  return typeof image === 'object' && image !== null && typeof image.url === 'string';
}

export function PartImage({
  image,
  imageAlt,
  categorySlug,
  imageClassName,
  placeholderClassName,
}: PartImageProps) {
  if (isPopulatedMedia(image)) {
    return (
      // biome-ignore lint/performance/noImgElement: Cloudinary CDN optimizes format/quality; SSR plain img avoids Next.js optimizer dependency
      <img
        className={imageClassName}
        src={optimizeCloudinaryUrl(image.url)}
        alt={imageAlt ?? ''}
        width={image.width ?? undefined}
        height={image.height ?? undefined}
      />
    );
  }

  return (
    <div className={placeholderClassName} aria-hidden="true">
      <CategoryIcon categorySlug={categorySlug} />
    </div>
  );
}
