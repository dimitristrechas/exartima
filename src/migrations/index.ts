import * as migration_20260824_045348_add_search_text_el from './20260824_045348_add_search_text_el';
import * as migration_20261028_120725 from './20261028_120725';
import * as migration_20261203_150319_add_seed_imports from './20261203_150319_add_seed_imports';
import * as migration_20261203_160000_rebuild_search_text from './20261203_160000_rebuild_search_text';

export const migrations = [
  {
    up: migration_20260824_045348_add_search_text_el.up,
    down: migration_20260824_045348_add_search_text_el.down,
    name: '20260824_045348_add_search_text_el',
  },
  {
    up: migration_20261028_120725.up,
    down: migration_20261028_120725.down,
    name: '20261028_120725',
  },
  {
    up: migration_20261203_150319_add_seed_imports.up,
    down: migration_20261203_150319_add_seed_imports.down,
    name: '20261203_150319_add_seed_imports'
  },
  {
    up: migration_20261203_160000_rebuild_search_text.up,
    down: migration_20261203_160000_rebuild_search_text.down,
    name: '20261203_160000_rebuild_search_text',
  },
];
