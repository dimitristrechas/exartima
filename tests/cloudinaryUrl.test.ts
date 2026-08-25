import { describe, expect, test } from 'vitest';
import { optimizeCloudinaryUrl } from '@/shared/cloudinaryUrl';

describe('optimizeCloudinaryUrl', () => {
  test('adds auto format, quality and max width to Cloudinary URLs', () => {
    const input = 'https://res.cloudinary.com/exartima/image/upload/v123/media/test.png';
    expect(optimizeCloudinaryUrl(input)).toBe(
      'https://res.cloudinary.com/exartima/image/upload/f_auto,q_auto,w_800/v123/media/test.png',
    );
  });

  test('leaves local media URLs untouched', () => {
    const input = '/api/media/file/test.png';
    expect(optimizeCloudinaryUrl(input)).toBe(input);
  });

  test('leaves unrelated remote URLs untouched', () => {
    const input = 'https://example.com/image/upload/test.png';
    expect(optimizeCloudinaryUrl(input)).toBe(input);
  });
});
