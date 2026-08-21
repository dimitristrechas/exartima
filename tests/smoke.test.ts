import { describe, expect, it } from 'vitest';
import config from '@/payload.config';

describe('smoke', () => {
  it('loads the Payload config without crashing', async () => {
    const cfg = await config;
    expect(cfg).toBeDefined();
    expect(cfg.collections).toBeDefined();
    expect(cfg.collections.length).toBeGreaterThan(0);
  });

  it('has the required local env vars', () => {
    expect(process.env.DATABASE_URI).toBeDefined();
    expect(process.env.PAYLOAD_SECRET).toBeDefined();
  });
});
