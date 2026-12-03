import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

import { tableExists } from '../shared/tableExists';

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  if (await tableExists(db, 'content_reports')) {
    payload.logger.info('Schema for "content_reports" already exists; marking migration as applied.');
    return;
  }
  await db.execute(sql`
   CREATE TYPE "public"."enum_content_reports_issue_types" AS ENUM('name', 'description', 'image', 'category_domain');
  CREATE TYPE "public"."enum_content_reports_status" AS ENUM('new', 'reviewed', 'fixed', 'dismissed');
  CREATE TABLE "content_reports_issue_types" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_content_reports_issue_types",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "content_reports" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"part_id" integer NOT NULL,
  	"message" varchar,
  	"page_url" varchar,
  	"status" "enum_content_reports_status" DEFAULT 'new' NOT NULL,
  	"admin_notes" varchar,
  	"reporter_ip_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "users" ADD COLUMN "reset_password_requested_at" timestamp(3) with time zone;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "content_reports_id" integer;
  ALTER TABLE "content_reports_issue_types" ADD CONSTRAINT "content_reports_issue_types_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."content_reports"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "content_reports" ADD CONSTRAINT "content_reports_part_id_parts_id_fk" FOREIGN KEY ("part_id") REFERENCES "public"."parts"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "content_reports_issue_types_order_idx" ON "content_reports_issue_types" USING btree ("order");
  CREATE INDEX "content_reports_issue_types_parent_idx" ON "content_reports_issue_types" USING btree ("parent_id");
  CREATE INDEX "content_reports_part_idx" ON "content_reports" USING btree ("part_id");
  CREATE INDEX "content_reports_updated_at_idx" ON "content_reports" USING btree ("updated_at");
  CREATE INDEX "content_reports_created_at_idx" ON "content_reports" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_content_reports_fk" FOREIGN KEY ("content_reports_id") REFERENCES "public"."content_reports"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_content_reports_id_idx" ON "payload_locked_documents_rels" USING btree ("content_reports_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "content_reports_issue_types" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "content_reports" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "content_reports_issue_types" CASCADE;
  DROP TABLE "content_reports" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_content_reports_fk";
  
  DROP INDEX "payload_locked_documents_rels_content_reports_id_idx";
  ALTER TABLE "users" DROP COLUMN "reset_password_requested_at";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "content_reports_id";
  DROP TYPE "public"."enum_content_reports_issue_types";
  DROP TYPE "public"."enum_content_reports_status";`)
}
