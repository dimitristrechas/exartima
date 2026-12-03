import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { Categories } from './collections/Categories';
import { ContentReports } from './collections/ContentReports';
import { Media } from './collections/Media';
import { Parts } from './collections/Parts';
import { SeedImports } from './collections/SeedImports';
import { Users } from './collections/Users';
import { migrations } from './migrations';
import { runSeed } from './seed/runSeed';
import { cloudinaryAdapter } from './storage/cloudinaryAdapter';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const cloudinaryEnabled = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET,
);

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Categories, Parts, ContentReports, SeedImports],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
    // Dev auto-pushes schema to the local DB; prod applies committed migrations on boot.
    prodMigrations: migrations,
  }),
  // Prod image sets SEED_ON_BOOT=1: import new seed/ slugs after migrations, on every deploy.
  onInit: async (payload) => {
    if (process.env.SEED_ON_BOOT !== '1') return;
    try {
      const { created, skipped } = await runSeed(payload);
      payload.logger.info(`Boot seed: ${created} created, ${skipped} skipped.`);
    } catch (err) {
      payload.logger.error({ err }, 'Boot seed failed');
    }
  },
  sharp,
  plugins: [
    cloudStoragePlugin({
      enabled: cloudinaryEnabled,
      collections: {
        media: {
          adapter: cloudinaryEnabled
            ? cloudinaryAdapter({
                cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
                apiKey: process.env.CLOUDINARY_API_KEY || '',
                apiSecret: process.env.CLOUDINARY_API_SECRET || '',
                folder: 'exartima',
              })
            : null,
          disablePayloadAccessControl: true,
        },
      },
    }),
  ],
});
