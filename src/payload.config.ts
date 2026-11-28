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
import { Users } from './collections/Users';
import { migrations } from './migrations';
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
  collections: [Users, Media, Categories, Parts, ContentReports],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
    // Local dev shares the production database — never auto-push schema.
    push: false,
    prodMigrations: migrations,
  }),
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
