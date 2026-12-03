import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

import { tableExists } from '../shared/tableExists';

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  if (await tableExists(db, 'seed_imports')) {
    payload.logger.info('Schema for "seed_imports" already exists; marking migration as applied.');
    return;
  }
  await db.execute(sql`
   CREATE TABLE "seed_imports" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "seed_imports_id" integer;
  CREATE UNIQUE INDEX "seed_imports_key_idx" ON "seed_imports" USING btree ("key");
  CREATE INDEX "seed_imports_updated_at_idx" ON "seed_imports" USING btree ("updated_at");
  CREATE INDEX "seed_imports_created_at_idx" ON "seed_imports" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_seed_imports_fk" FOREIGN KEY ("seed_imports_id") REFERENCES "public"."seed_imports"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_seed_imports_id_idx" ON "payload_locked_documents_rels" USING btree ("seed_imports_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "seed_imports" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "seed_imports" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_seed_imports_fk";
  
  DROP INDEX "payload_locked_documents_rels_seed_imports_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "seed_imports_id";`)
}
