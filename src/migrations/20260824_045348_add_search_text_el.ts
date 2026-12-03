import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres';

import { tableExists } from '../shared/tableExists';

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  if (await tableExists(db, 'parts')) {
    payload.logger.info('Schema for "parts" already exists; marking migration as applied.');
    return;
  }
  await db.execute(sql`
   CREATE TYPE "public"."enum_categories_domains" AS ENUM('car', 'motorcycle', 'scooter', 'tool', 'construction', 'farmland');
  CREATE TYPE "public"."enum_parts_domains" AS ENUM('car', 'motorcycle', 'scooter', 'tool', 'construction', 'farmland');
  CREATE TYPE "public"."enum_parts_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__parts_v_version_domains" AS ENUM('car', 'motorcycle', 'scooter', 'tool', 'construction', 'farmland');
  CREATE TYPE "public"."enum__parts_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "categories_domains" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_categories_domains",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"name_el" varchar NOT NULL,
  	"description_el" varchar,
  	"sort_order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "parts_blocks_what_is" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "parts_blocks_what_it_does" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "parts_blocks_where" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "parts_blocks_when_you_hear" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "parts_domains" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_parts_domains",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "parts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"name_el" varchar,
  	"summary_el" varchar,
  	"image_id" integer,
  	"image_alt_el" varchar,
  	"search_text_el" varchar,
  	"published_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_parts_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "parts_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "parts_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"categories_id" integer,
  	"parts_id" integer
  );
  
  CREATE TABLE "_parts_v_blocks_what_is" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_parts_v_blocks_what_it_does" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_parts_v_blocks_where" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_parts_v_blocks_when_you_hear" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_parts_v_version_domains" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__parts_v_version_domains",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_parts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_name_el" varchar,
  	"version_summary_el" varchar,
  	"version_image_id" integer,
  	"version_image_alt_el" varchar,
  	"version_search_text_el" varchar,
  	"version_published_at" timestamp(3) with time zone,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__parts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_parts_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_parts_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"categories_id" integer,
  	"parts_id" integer
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"media_id" integer,
  	"categories_id" integer,
  	"parts_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "categories_domains" ADD CONSTRAINT "categories_domains_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "parts_blocks_what_is" ADD CONSTRAINT "parts_blocks_what_is_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."parts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "parts_blocks_what_it_does" ADD CONSTRAINT "parts_blocks_what_it_does_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."parts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "parts_blocks_where" ADD CONSTRAINT "parts_blocks_where_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."parts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "parts_blocks_when_you_hear" ADD CONSTRAINT "parts_blocks_when_you_hear_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."parts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "parts_domains" ADD CONSTRAINT "parts_domains_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."parts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "parts" ADD CONSTRAINT "parts_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "parts_texts" ADD CONSTRAINT "parts_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."parts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "parts_rels" ADD CONSTRAINT "parts_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."parts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "parts_rels" ADD CONSTRAINT "parts_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "parts_rels" ADD CONSTRAINT "parts_rels_parts_fk" FOREIGN KEY ("parts_id") REFERENCES "public"."parts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_parts_v_blocks_what_is" ADD CONSTRAINT "_parts_v_blocks_what_is_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_parts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_parts_v_blocks_what_it_does" ADD CONSTRAINT "_parts_v_blocks_what_it_does_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_parts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_parts_v_blocks_where" ADD CONSTRAINT "_parts_v_blocks_where_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_parts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_parts_v_blocks_when_you_hear" ADD CONSTRAINT "_parts_v_blocks_when_you_hear_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_parts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_parts_v_version_domains" ADD CONSTRAINT "_parts_v_version_domains_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_parts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_parts_v" ADD CONSTRAINT "_parts_v_parent_id_parts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."parts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_parts_v" ADD CONSTRAINT "_parts_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_parts_v_texts" ADD CONSTRAINT "_parts_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_parts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_parts_v_rels" ADD CONSTRAINT "_parts_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_parts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_parts_v_rels" ADD CONSTRAINT "_parts_v_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_parts_v_rels" ADD CONSTRAINT "_parts_v_rels_parts_fk" FOREIGN KEY ("parts_id") REFERENCES "public"."parts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parts_fk" FOREIGN KEY ("parts_id") REFERENCES "public"."parts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "categories_domains_order_idx" ON "categories_domains" USING btree ("order");
  CREATE INDEX "categories_domains_parent_idx" ON "categories_domains" USING btree ("parent_id");
  CREATE UNIQUE INDEX "categories_slug_idx" ON "categories" USING btree ("slug");
  CREATE INDEX "categories_updated_at_idx" ON "categories" USING btree ("updated_at");
  CREATE INDEX "categories_created_at_idx" ON "categories" USING btree ("created_at");
  CREATE INDEX "parts_blocks_what_is_order_idx" ON "parts_blocks_what_is" USING btree ("_order");
  CREATE INDEX "parts_blocks_what_is_parent_id_idx" ON "parts_blocks_what_is" USING btree ("_parent_id");
  CREATE INDEX "parts_blocks_what_is_path_idx" ON "parts_blocks_what_is" USING btree ("_path");
  CREATE INDEX "parts_blocks_what_it_does_order_idx" ON "parts_blocks_what_it_does" USING btree ("_order");
  CREATE INDEX "parts_blocks_what_it_does_parent_id_idx" ON "parts_blocks_what_it_does" USING btree ("_parent_id");
  CREATE INDEX "parts_blocks_what_it_does_path_idx" ON "parts_blocks_what_it_does" USING btree ("_path");
  CREATE INDEX "parts_blocks_where_order_idx" ON "parts_blocks_where" USING btree ("_order");
  CREATE INDEX "parts_blocks_where_parent_id_idx" ON "parts_blocks_where" USING btree ("_parent_id");
  CREATE INDEX "parts_blocks_where_path_idx" ON "parts_blocks_where" USING btree ("_path");
  CREATE INDEX "parts_blocks_when_you_hear_order_idx" ON "parts_blocks_when_you_hear" USING btree ("_order");
  CREATE INDEX "parts_blocks_when_you_hear_parent_id_idx" ON "parts_blocks_when_you_hear" USING btree ("_parent_id");
  CREATE INDEX "parts_blocks_when_you_hear_path_idx" ON "parts_blocks_when_you_hear" USING btree ("_path");
  CREATE INDEX "parts_domains_order_idx" ON "parts_domains" USING btree ("order");
  CREATE INDEX "parts_domains_parent_idx" ON "parts_domains" USING btree ("parent_id");
  CREATE UNIQUE INDEX "parts_slug_idx" ON "parts" USING btree ("slug");
  CREATE INDEX "parts_image_idx" ON "parts" USING btree ("image_id");
  CREATE INDEX "parts_updated_at_idx" ON "parts" USING btree ("updated_at");
  CREATE INDEX "parts_created_at_idx" ON "parts" USING btree ("created_at");
  CREATE INDEX "parts__status_idx" ON "parts" USING btree ("_status");
  CREATE INDEX "parts_texts_order_parent" ON "parts_texts" USING btree ("order","parent_id");
  CREATE INDEX "parts_rels_order_idx" ON "parts_rels" USING btree ("order");
  CREATE INDEX "parts_rels_parent_idx" ON "parts_rels" USING btree ("parent_id");
  CREATE INDEX "parts_rels_path_idx" ON "parts_rels" USING btree ("path");
  CREATE INDEX "parts_rels_categories_id_idx" ON "parts_rels" USING btree ("categories_id");
  CREATE INDEX "parts_rels_parts_id_idx" ON "parts_rels" USING btree ("parts_id");
  CREATE INDEX "_parts_v_blocks_what_is_order_idx" ON "_parts_v_blocks_what_is" USING btree ("_order");
  CREATE INDEX "_parts_v_blocks_what_is_parent_id_idx" ON "_parts_v_blocks_what_is" USING btree ("_parent_id");
  CREATE INDEX "_parts_v_blocks_what_is_path_idx" ON "_parts_v_blocks_what_is" USING btree ("_path");
  CREATE INDEX "_parts_v_blocks_what_it_does_order_idx" ON "_parts_v_blocks_what_it_does" USING btree ("_order");
  CREATE INDEX "_parts_v_blocks_what_it_does_parent_id_idx" ON "_parts_v_blocks_what_it_does" USING btree ("_parent_id");
  CREATE INDEX "_parts_v_blocks_what_it_does_path_idx" ON "_parts_v_blocks_what_it_does" USING btree ("_path");
  CREATE INDEX "_parts_v_blocks_where_order_idx" ON "_parts_v_blocks_where" USING btree ("_order");
  CREATE INDEX "_parts_v_blocks_where_parent_id_idx" ON "_parts_v_blocks_where" USING btree ("_parent_id");
  CREATE INDEX "_parts_v_blocks_where_path_idx" ON "_parts_v_blocks_where" USING btree ("_path");
  CREATE INDEX "_parts_v_blocks_when_you_hear_order_idx" ON "_parts_v_blocks_when_you_hear" USING btree ("_order");
  CREATE INDEX "_parts_v_blocks_when_you_hear_parent_id_idx" ON "_parts_v_blocks_when_you_hear" USING btree ("_parent_id");
  CREATE INDEX "_parts_v_blocks_when_you_hear_path_idx" ON "_parts_v_blocks_when_you_hear" USING btree ("_path");
  CREATE INDEX "_parts_v_version_domains_order_idx" ON "_parts_v_version_domains" USING btree ("order");
  CREATE INDEX "_parts_v_version_domains_parent_idx" ON "_parts_v_version_domains" USING btree ("parent_id");
  CREATE INDEX "_parts_v_parent_idx" ON "_parts_v" USING btree ("parent_id");
  CREATE INDEX "_parts_v_version_version_slug_idx" ON "_parts_v" USING btree ("version_slug");
  CREATE INDEX "_parts_v_version_version_image_idx" ON "_parts_v" USING btree ("version_image_id");
  CREATE INDEX "_parts_v_version_version_updated_at_idx" ON "_parts_v" USING btree ("version_updated_at");
  CREATE INDEX "_parts_v_version_version_created_at_idx" ON "_parts_v" USING btree ("version_created_at");
  CREATE INDEX "_parts_v_version_version__status_idx" ON "_parts_v" USING btree ("version__status");
  CREATE INDEX "_parts_v_created_at_idx" ON "_parts_v" USING btree ("created_at");
  CREATE INDEX "_parts_v_updated_at_idx" ON "_parts_v" USING btree ("updated_at");
  CREATE INDEX "_parts_v_latest_idx" ON "_parts_v" USING btree ("latest");
  CREATE INDEX "_parts_v_texts_order_parent" ON "_parts_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "_parts_v_rels_order_idx" ON "_parts_v_rels" USING btree ("order");
  CREATE INDEX "_parts_v_rels_parent_idx" ON "_parts_v_rels" USING btree ("parent_id");
  CREATE INDEX "_parts_v_rels_path_idx" ON "_parts_v_rels" USING btree ("path");
  CREATE INDEX "_parts_v_rels_categories_id_idx" ON "_parts_v_rels" USING btree ("categories_id");
  CREATE INDEX "_parts_v_rels_parts_id_idx" ON "_parts_v_rels" USING btree ("parts_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("categories_id");
  CREATE INDEX "payload_locked_documents_rels_parts_id_idx" ON "payload_locked_documents_rels" USING btree ("parts_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");`);
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "categories_domains" CASCADE;
  DROP TABLE "categories" CASCADE;
  DROP TABLE "parts_blocks_what_is" CASCADE;
  DROP TABLE "parts_blocks_what_it_does" CASCADE;
  DROP TABLE "parts_blocks_where" CASCADE;
  DROP TABLE "parts_blocks_when_you_hear" CASCADE;
  DROP TABLE "parts_domains" CASCADE;
  DROP TABLE "parts" CASCADE;
  DROP TABLE "parts_texts" CASCADE;
  DROP TABLE "parts_rels" CASCADE;
  DROP TABLE "_parts_v_blocks_what_is" CASCADE;
  DROP TABLE "_parts_v_blocks_what_it_does" CASCADE;
  DROP TABLE "_parts_v_blocks_where" CASCADE;
  DROP TABLE "_parts_v_blocks_when_you_hear" CASCADE;
  DROP TABLE "_parts_v_version_domains" CASCADE;
  DROP TABLE "_parts_v" CASCADE;
  DROP TABLE "_parts_v_texts" CASCADE;
  DROP TABLE "_parts_v_rels" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TYPE "public"."enum_categories_domains";
  DROP TYPE "public"."enum_parts_domains";
  DROP TYPE "public"."enum_parts_status";
  DROP TYPE "public"."enum__parts_v_version_domains";
  DROP TYPE "public"."enum__parts_v_version_status";`);
}
