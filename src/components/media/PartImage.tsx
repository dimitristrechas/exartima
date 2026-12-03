import type { Media } from '@/payload-types';
import { optimizeCloudinaryUrl } from '@/shared/cloudinaryUrl';

type PartMedia = Media & { url: string };

export function hasPartImage(image: number | Media | null | undefined): image is PartMedia {
  return typeof image === 'object' && image !== null && typeof image.url === 'string';
}

type PartImageProps = {
  image: PartMedia;
  imageAlt?: string | null;
  className?: string;
};

export function PartImage({ image, imageAlt, className }: PartImageProps) {
  return (
    // biome-ignore lint/performance/noImgElement: Cloudinary CDN optimizes format/quality; SSR plain img avoids Next.js optimizer dependency
    <img
      className={className}
      src={optimizeCloudinaryUrl(image.url)}
      alt={imageAlt ?? ''}
      width={image.width ?? undefined}
      height={image.height ?? undefined}
    />
  );
}
