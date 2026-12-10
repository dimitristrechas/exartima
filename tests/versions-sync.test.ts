import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { POSTGRES_MAJOR } from '@/shared/postgres';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

describe('pinned runtime versions stay in sync', () => {
  it('every Dockerfile node stage uses the .nvmrc version, digest-pinned', () => {
    const nvmrc = read('.nvmrc').trim();
    const froms = [...read('Dockerfile').matchAll(/^FROM (node:\S+)/gm)].map((m) => m[1]);

    expect(nvmrc).toMatch(/^\d+\.\d+\.\d+$/);
    expect(froms.length).toBeGreaterThan(0);
    for (const image of froms) {
      expect(image).toMatch(
        new RegExp(`^node:${nvmrc.replaceAll('.', '\\.')}-bookworm-slim@sha256:[a-f0-9]{64}$`),
      );
    }
  });

  it('docker-compose Postgres is digest-pinned on POSTGRES_MAJOR', () => {
    const image = read('docker-compose.yml').match(/image: (postgres:\S+)/)?.[1];

    expect(image).toMatch(
      new RegExp(`^postgres:${POSTGRES_MAJOR}\\.\\d+-alpine@sha256:[a-f0-9]{64}$`),
    );
  });
});
