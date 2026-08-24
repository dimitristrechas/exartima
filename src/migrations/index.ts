import * as migration_20260824_045348_add_search_text_el from './20260824_045348_add_search_text_el';

export const migrations = [
  {
    up: migration_20260824_045348_add_search_text_el.up,
    down: migration_20260824_045348_add_search_text_el.down,
    name: '20260824_045348_add_search_text_el',
  },
];
