import * as migration_20260824_045348_add_search_text_el from './20260824_045348_add_search_text_el';
import * as migration_20261028_120725 from './20261028_120725';

export const migrations = [
  {
    up: migration_20260824_045348_add_search_text_el.up,
    down: migration_20260824_045348_add_search_text_el.down,
    name: '20260824_045348_add_search_text_el',
  },
  {
    up: migration_20261028_120725.up,
    down: migration_20261028_120725.down,
    name: '20261028_120725'
  },
];
