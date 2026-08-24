import { describe, expect, test } from 'vitest';
import { BODY_BLOCK_LABELS, BODY_BLOCK_ORDER, orderBodyBlocks } from '../src/shared/partBlocks';

describe('orderBodyBlocks', () => {
  test('orders blocks in canonical order regardless of input order', () => {
    const body = [
      { blockType: 'whenYouHear', content: { root: { type: 'root' } } },
      { blockType: 'whatIs', content: { root: { type: 'root' } } },
      { blockType: 'whatItDoes', content: { root: { type: 'root' } } },
      { blockType: 'where', content: { root: { type: 'root' } } },
    ];
    const ordered = orderBodyBlocks(body);
    expect(ordered.map((b) => b.slug)).toEqual([...BODY_BLOCK_ORDER]);
  });

  test('skips missing or empty blocks', () => {
    const body = [
      { blockType: 'whatIs', content: { root: { type: 'root' } } },
      { blockType: 'whatItDoes', content: null },
      { blockType: 'where', content: { root: { type: 'root' } } },
    ];
    const ordered = orderBodyBlocks(body);
    expect(ordered.map((b) => b.slug)).toEqual(['whatIs', 'where']);
  });

  test('carries correct Greek labels', () => {
    expect(BODY_BLOCK_LABELS.whatIs).toBe('Τι είναι');
    expect(BODY_BLOCK_LABELS.whenYouHear).toBe('Πότε το ακούς στο συνεργείο');
  });
});
