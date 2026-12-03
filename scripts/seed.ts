import 'dotenv/config';
import { getPayload } from 'payload';
import config from '../src/payload.config';
import { runSeed } from '../src/seed/runSeed';

const overwrite = process.argv.includes('--update');

async function seed() {
  const payload = await getPayload({ config });
  try {
    const { created, updated, skipped } = await runSeed(payload, { overwrite });
    console.log(
      `Seed: ${created} created, ${updated} updated, ${skipped} skipped${overwrite ? '' : ' (use --update to overwrite)'}.`,
    );
  } finally {
    await payload.db.destroy?.();
  }
}

seed()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
