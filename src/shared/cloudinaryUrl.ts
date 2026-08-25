/**
 * Add automatic format/quality and a sensible max width to Cloudinary delivery URLs.
 * Leaves non-Cloudinary URLs untouched.
 */
export function optimizeCloudinaryUrl(url: string): string {
  if (!url.includes('res.cloudinary.com')) {
    return url;
  }

  return url.replace('/image/upload/', '/image/upload/f_auto,q_auto,w_800/');
}
