DO $$
BEGIN
  CREATE TYPE "MarketplaceProviderType" AS ENUM (
    'BRAND',
    'FACTORY',
    'RAW_MATERIAL_SUPPLIER',
    'SERVICE_PROVIDER'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
  CREATE TYPE "MarketplaceCategory" AS ENUM (
    'FINISHED_GOODS',
    'RAW_MATERIAL',
    'FACTORY_CAPACITY',
    'SERVICE'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
  CREATE TYPE "MarketplaceListingStatus" AS ENUM ('PUBLISHED', 'ARCHIVED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
  CREATE TYPE "MarketplaceRequirementStatus" AS ENUM ('OPEN', 'CLOSED', 'ARCHIVED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
  CREATE TYPE "MarketplaceInquiryStatus" AS ENUM ('OPEN', 'RESPONDED', 'CLOSED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

CREATE TABLE IF NOT EXISTS "marketplace_listings" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "created_by_user_id" TEXT NOT NULL,
  "provider_type" "MarketplaceProviderType" NOT NULL,
  "category" "MarketplaceCategory" NOT NULL,
  "title" VARCHAR(180) NOT NULL,
  "description" TEXT NOT NULL,
  "brand_name" VARCHAR(120),
  "specifications" TEXT,
  "minimum_order_quantity" DECIMAL(14,3),
  "unit" VARCHAR(40),
  "price" DECIMAL(14,2),
  "currency" CHAR(3) NOT NULL DEFAULT 'INR',
  "location_city" VARCHAR(100),
  "location_state" VARCHAR(100),
  "location_country" VARCHAR(100),
  "status" "MarketplaceListingStatus" NOT NULL DEFAULT 'PUBLISHED',
  "published_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "marketplace_listings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "marketplace_requirements" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "created_by_user_id" TEXT NOT NULL,
  "category" "MarketplaceCategory" NOT NULL,
  "title" VARCHAR(180) NOT NULL,
  "description" TEXT NOT NULL,
  "required_quantity" DECIMAL(14,3),
  "unit" VARCHAR(40),
  "target_date" DATE,
  "location_city" VARCHAR(100),
  "location_state" VARCHAR(100),
  "location_country" VARCHAR(100),
  "status" "MarketplaceRequirementStatus" NOT NULL DEFAULT 'OPEN',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "marketplace_requirements_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "marketplace_inquiries" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "recipient_organization_id" TEXT NOT NULL,
  "created_by_user_id" TEXT NOT NULL,
  "listing_id" TEXT,
  "requirement_id" TEXT,
  "target_title" VARCHAR(180) NOT NULL,
  "target_category" "MarketplaceCategory" NOT NULL,
  "sender_organization_name" VARCHAR(255) NOT NULL,
  "recipient_organization_name" VARCHAR(255) NOT NULL,
  "message" TEXT NOT NULL,
  "response_message" TEXT,
  "responded_by_user_id" TEXT,
  "responded_at" TIMESTAMP(3),
  "status" "MarketplaceInquiryStatus" NOT NULL DEFAULT 'OPEN',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "marketplace_inquiries_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_listings_organization_id_fkey' AND conrelid = 'public.marketplace_listings'::regclass) THEN
    ALTER TABLE "marketplace_listings"
      ADD CONSTRAINT "marketplace_listings_organization_id_fkey"
      FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_listings_created_by_user_id_fkey' AND conrelid = 'public.marketplace_listings'::regclass) THEN
    ALTER TABLE "marketplace_listings"
      ADD CONSTRAINT "marketplace_listings_created_by_user_id_fkey"
      FOREIGN KEY ("created_by_user_id") REFERENCES "workspace_users"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_requirements_organization_id_fkey' AND conrelid = 'public.marketplace_requirements'::regclass) THEN
    ALTER TABLE "marketplace_requirements"
      ADD CONSTRAINT "marketplace_requirements_organization_id_fkey"
      FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_requirements_created_by_user_id_fkey' AND conrelid = 'public.marketplace_requirements'::regclass) THEN
    ALTER TABLE "marketplace_requirements"
      ADD CONSTRAINT "marketplace_requirements_created_by_user_id_fkey"
      FOREIGN KEY ("created_by_user_id") REFERENCES "workspace_users"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_inquiries_organization_id_fkey' AND conrelid = 'public.marketplace_inquiries'::regclass) THEN
    ALTER TABLE "marketplace_inquiries"
      ADD CONSTRAINT "marketplace_inquiries_organization_id_fkey"
      FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_inquiries_recipient_organization_id_fkey' AND conrelid = 'public.marketplace_inquiries'::regclass) THEN
    ALTER TABLE "marketplace_inquiries"
      ADD CONSTRAINT "marketplace_inquiries_recipient_organization_id_fkey"
      FOREIGN KEY ("recipient_organization_id") REFERENCES "organizations"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_inquiries_created_by_user_id_fkey' AND conrelid = 'public.marketplace_inquiries'::regclass) THEN
    ALTER TABLE "marketplace_inquiries"
      ADD CONSTRAINT "marketplace_inquiries_created_by_user_id_fkey"
      FOREIGN KEY ("created_by_user_id") REFERENCES "workspace_users"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_inquiries_responded_by_user_id_fkey' AND conrelid = 'public.marketplace_inquiries'::regclass) THEN
    ALTER TABLE "marketplace_inquiries"
      ADD CONSTRAINT "marketplace_inquiries_responded_by_user_id_fkey"
      FOREIGN KEY ("responded_by_user_id") REFERENCES "workspace_users"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_inquiries_listing_id_fkey' AND conrelid = 'public.marketplace_inquiries'::regclass) THEN
    ALTER TABLE "marketplace_inquiries"
      ADD CONSTRAINT "marketplace_inquiries_listing_id_fkey"
      FOREIGN KEY ("listing_id") REFERENCES "marketplace_listings"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_inquiries_requirement_id_fkey' AND conrelid = 'public.marketplace_inquiries'::regclass) THEN
    ALTER TABLE "marketplace_inquiries"
      ADD CONSTRAINT "marketplace_inquiries_requirement_id_fkey"
      FOREIGN KEY ("requirement_id") REFERENCES "marketplace_requirements"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_inquiries_target_check' AND conrelid = 'public.marketplace_inquiries'::regclass) THEN
    ALTER TABLE "marketplace_inquiries"
      ADD CONSTRAINT "marketplace_inquiries_target_check"
      CHECK (
        ("listing_id" IS NOT NULL AND "requirement_id" IS NULL)
        OR ("listing_id" IS NULL AND "requirement_id" IS NOT NULL)
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_inquiries_organizations_differ_check' AND conrelid = 'public.marketplace_inquiries'::regclass) THEN
    ALTER TABLE "marketplace_inquiries"
      ADD CONSTRAINT "marketplace_inquiries_organizations_differ_check"
      CHECK ("organization_id" <> "recipient_organization_id");
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_inquiries_response_fields_check' AND conrelid = 'public.marketplace_inquiries'::regclass) THEN
    ALTER TABLE "marketplace_inquiries"
      ADD CONSTRAINT "marketplace_inquiries_response_fields_check"
      CHECK (
        (
          "response_message" IS NULL
          AND "responded_by_user_id" IS NULL
          AND "responded_at" IS NULL
        )
        OR (
          "response_message" IS NOT NULL
          AND "responded_by_user_id" IS NOT NULL
          AND "responded_at" IS NOT NULL
        )
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_inquiries_responded_status_check' AND conrelid = 'public.marketplace_inquiries'::regclass) THEN
    ALTER TABLE "marketplace_inquiries"
      ADD CONSTRAINT "marketplace_inquiries_responded_status_check"
      CHECK (
        "status" <> 'RESPONDED'
        OR (
          "response_message" IS NOT NULL
          AND "responded_by_user_id" IS NOT NULL
          AND "responded_at" IS NOT NULL
        )
      );
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS "marketplace_listings_status_category_created_at_idx"
  ON "marketplace_listings"("status", "category", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_listings_organization_status_created_at_idx"
  ON "marketplace_listings"("organization_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_requirements_status_category_created_at_idx"
  ON "marketplace_requirements"("status", "category", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_requirements_organization_status_created_at_idx"
  ON "marketplace_requirements"("organization_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_inquiries_organization_status_created_at_idx"
  ON "marketplace_inquiries"("organization_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_inquiries_recipient_organization_status_created_at_idx"
  ON "marketplace_inquiries"("recipient_organization_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_inquiries_listing_id_idx"
  ON "marketplace_inquiries"("listing_id");
CREATE INDEX IF NOT EXISTS "marketplace_inquiries_requirement_id_idx"
  ON "marketplace_inquiries"("requirement_id");

ALTER TABLE "organizations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "organizations" FORCE ROW LEVEL SECURITY;
ALTER TABLE "organization_memberships" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "organization_memberships" FORCE ROW LEVEL SECURITY;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'organizations'
      AND policyname = 'marketplace_verified_organization_read'
  ) THEN
    CREATE POLICY "marketplace_verified_organization_read"
      ON "organizations"
      FOR SELECT
      USING (
        COALESCE(NULLIF(current_setting('app.marketplace_access', true), ''), 'false') = 'true'
        AND NULLIF(current_setting('app.user_id', true), '') IS NOT NULL
        AND "is_active" = true
        AND "approval_status" = 'APPROVED'
      );
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'organization_memberships'
      AND policyname = 'marketplace_user_membership_read'
  ) THEN
    CREATE POLICY "marketplace_user_membership_read"
      ON "organization_memberships"
      FOR SELECT
      USING (
        COALESCE(NULLIF(current_setting('app.marketplace_access', true), ''), 'false') = 'true'
        AND NULLIF(current_setting('app.user_id', true), '') IS NOT NULL
        AND "workspace_user_id" = NULLIF(current_setting('app.user_id', true), '')
        AND "is_active" = true
      );
  END IF;
END
$$;

ALTER TABLE "marketplace_listings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "marketplace_listings" FORCE ROW LEVEL SECURITY;
ALTER TABLE "marketplace_requirements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "marketplace_requirements" FORCE ROW LEVEL SECURITY;
ALTER TABLE "marketplace_inquiries" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "marketplace_inquiries" FORCE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_listings' AND policyname = 'marketplace_listings_read') THEN
    CREATE POLICY "marketplace_listings_read" ON "marketplace_listings"
      FOR SELECT
      USING (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        OR (
          COALESCE(NULLIF(current_setting('app.marketplace_access', true), ''), 'false') = 'true'
          AND NULLIF(current_setting('app.user_id', true), '') IS NOT NULL
          AND "status" = 'PUBLISHED'
        )
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_listings' AND policyname = 'marketplace_listings_insert') THEN
    CREATE POLICY "marketplace_listings_insert" ON "marketplace_listings"
      FOR INSERT
      WITH CHECK (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_listings' AND policyname = 'marketplace_listings_update') THEN
    CREATE POLICY "marketplace_listings_update" ON "marketplace_listings"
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

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_requirements' AND policyname = 'marketplace_requirements_read') THEN
    CREATE POLICY "marketplace_requirements_read" ON "marketplace_requirements"
      FOR SELECT
      USING (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        OR (
          COALESCE(NULLIF(current_setting('app.marketplace_access', true), ''), 'false') = 'true'
          AND NULLIF(current_setting('app.user_id', true), '') IS NOT NULL
          AND "status" = 'OPEN'
        )
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_requirements' AND policyname = 'marketplace_requirements_insert') THEN
    CREATE POLICY "marketplace_requirements_insert" ON "marketplace_requirements"
      FOR INSERT
      WITH CHECK (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_requirements' AND policyname = 'marketplace_requirements_update') THEN
    CREATE POLICY "marketplace_requirements_update" ON "marketplace_requirements"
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

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_inquiries' AND policyname = 'marketplace_inquiries_read') THEN
    CREATE POLICY "marketplace_inquiries_read" ON "marketplace_inquiries"
      FOR SELECT
      USING (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        OR "recipient_organization_id" = NULLIF(current_setting('app.organization_id', true), '')
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_inquiries' AND policyname = 'marketplace_inquiries_insert') THEN
    CREATE POLICY "marketplace_inquiries_insert" ON "marketplace_inquiries"
      FOR INSERT
      WITH CHECK (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_inquiries' AND policyname = 'marketplace_inquiries_update') THEN
    CREATE POLICY "marketplace_inquiries_update" ON "marketplace_inquiries"
      FOR UPDATE
      USING (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        OR "recipient_organization_id" = NULLIF(current_setting('app.organization_id', true), '')
      )
      WITH CHECK (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        OR "recipient_organization_id" = NULLIF(current_setting('app.organization_id', true), '')
      );
  END IF;
END
$$;
