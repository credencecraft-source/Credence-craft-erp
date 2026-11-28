CREATE TABLE IF NOT EXISTS "marketplace_factory_catalog_items" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "created_by_user_id" TEXT NOT NULL,
  "category" VARCHAR(100) NOT NULL,
  "subcategory" VARCHAR(100) NOT NULL,
  "gender" VARCHAR(20) NOT NULL,
  "style_name" VARCHAR(180) NOT NULL,
  "photo_data" BYTEA,
  "photo_content_type" VARCHAR(20),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "marketplace_factory_catalog_items_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'marketplace_factory_catalog_items_organization_id_fkey'
      AND conrelid = 'public.marketplace_factory_catalog_items'::regclass
  ) THEN
    ALTER TABLE "marketplace_factory_catalog_items"
      ADD CONSTRAINT "marketplace_factory_catalog_items_organization_id_fkey"
      FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'marketplace_factory_catalog_items_created_by_user_id_fkey'
      AND conrelid = 'public.marketplace_factory_catalog_items'::regclass
  ) THEN
    ALTER TABLE "marketplace_factory_catalog_items"
      ADD CONSTRAINT "marketplace_factory_catalog_items_created_by_user_id_fkey"
      FOREIGN KEY ("created_by_user_id") REFERENCES "workspace_users"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'marketplace_factory_catalog_items_photo_pair_check'
      AND conrelid = 'public.marketplace_factory_catalog_items'::regclass
  ) THEN
    ALTER TABLE "marketplace_factory_catalog_items"
      ADD CONSTRAINT "marketplace_factory_catalog_items_photo_pair_check"
      CHECK (
        ("photo_data" IS NULL AND "photo_content_type" IS NULL)
        OR ("photo_data" IS NOT NULL AND "photo_content_type" IS NOT NULL)
      );
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS "marketplace_factory_catalog_items_organization_id_created_a_idx"
  ON "marketplace_factory_catalog_items"("organization_id", "created_at");

ALTER TABLE "marketplace_factory_catalog_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "marketplace_factory_catalog_items" FORCE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'marketplace_factory_catalog_items'
      AND policyname = 'marketplace_factory_catalog_items_read'
  ) THEN
    CREATE POLICY "marketplace_factory_catalog_items_read"
      ON "marketplace_factory_catalog_items"
      FOR SELECT
      USING (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'marketplace_factory_catalog_items'
      AND policyname = 'marketplace_factory_catalog_items_insert'
  ) THEN
    CREATE POLICY "marketplace_factory_catalog_items_insert"
      ON "marketplace_factory_catalog_items"
      FOR INSERT
      WITH CHECK (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'marketplace_factory_catalog_items'
      AND policyname = 'marketplace_factory_catalog_items_update'
  ) THEN
    CREATE POLICY "marketplace_factory_catalog_items_update"
      ON "marketplace_factory_catalog_items"
      FOR UPDATE
      USING (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
      )
      WITH CHECK (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'marketplace_factory_catalog_items'
      AND policyname = 'marketplace_factory_catalog_items_delete'
  ) THEN
    CREATE POLICY "marketplace_factory_catalog_items_delete"
      ON "marketplace_factory_catalog_items"
      FOR DELETE
      USING (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
      );
  END IF;
END
$$;
