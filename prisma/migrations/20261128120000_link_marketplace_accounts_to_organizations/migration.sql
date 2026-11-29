CREATE TABLE IF NOT EXISTS "marketplace_accounts" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT,
  "display_name" VARCHAR(255) NOT NULL,
  "email" VARCHAR(320),
  "mobile_number" VARCHAR(50),
  "gst_number" VARCHAR(50),
  "address_line_1" VARCHAR(255),
  "address_line_2" VARCHAR(255),
  "city" VARCHAR(100),
  "state" VARCHAR(100),
  "country" VARCHAR(100),
  "postal_code" VARCHAR(20),
  "company_profile" TEXT,
  "certifications_text" TEXT,
  "specialized_in_text" TEXT,
  "is_verified" BOOLEAN NOT NULL DEFAULT true,
  "total_manpower" INTEGER,
  "skilled_manpower" INTEGER,
  "production_lines" INTEGER,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_by_user_id" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "marketplace_accounts_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "marketplace_accounts"
  ADD COLUMN IF NOT EXISTS "organization_id" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_accounts_organization_id_key"
  ON "marketplace_accounts"("organization_id");
CREATE INDEX IF NOT EXISTS "marketplace_accounts_is_active_display_name_idx"
  ON "marketplace_accounts"("is_active", "display_name");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'marketplace_accounts_organization_id_fkey'
      AND conrelid = 'public.marketplace_accounts'::regclass
  ) THEN
    ALTER TABLE "marketplace_accounts"
      ADD CONSTRAINT "marketplace_accounts_organization_id_fkey"
      FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'marketplace_accounts_created_by_user_id_fkey'
      AND conrelid = 'public.marketplace_accounts'::regclass
  ) THEN
    ALTER TABLE "marketplace_accounts"
      ADD CONSTRAINT "marketplace_accounts_created_by_user_id_fkey"
      FOREIGN KEY ("created_by_user_id") REFERENCES "workspace_users"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS "marketplace_account_members" (
  "id" TEXT NOT NULL,
  "marketplace_account_id" TEXT NOT NULL,
  "workspace_user_id" TEXT NOT NULL,
  "can_manage" BOOLEAN NOT NULL DEFAULT false,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "marketplace_account_members_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "marketplace_audit_events" (
  "id" TEXT NOT NULL,
  "marketplace_account_id" TEXT NOT NULL,
  "user_id" TEXT,
  "actor_id" VARCHAR(255),
  "source_context" VARCHAR(100),
  "request_id" VARCHAR(160),
  "before_data" JSONB,
  "after_data" JSONB,
  "changed_fields" JSONB,
  "module" VARCHAR(100) NOT NULL DEFAULT 'MARKETPLACE',
  "action" VARCHAR(100) NOT NULL,
  "entity_type" VARCHAR(150),
  "entity_id" VARCHAR(255),
  "details" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "marketplace_audit_events_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "marketplace_factory_capacity_entries" (
  "id" TEXT NOT NULL,
  "marketplace_account_id" TEXT NOT NULL,
  "capacity_month" DATE NOT NULL,
  "capacity_quantity" DECIMAL(14,3) NOT NULL,
  "unit" VARCHAR(40) NOT NULL,
  "notes" VARCHAR(500),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "marketplace_factory_capacity_entries_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "marketplace_listings"
  ADD COLUMN IF NOT EXISTS "marketplace_account_id" TEXT,
  ADD COLUMN IF NOT EXISTS "capacity_month" VARCHAR(7),
  ADD COLUMN IF NOT EXISTS "capacity_quantity" DECIMAL(14,3);
ALTER TABLE "marketplace_requirements"
  ADD COLUMN IF NOT EXISTS "marketplace_account_id" TEXT;
ALTER TABLE "marketplace_inquiries"
  ADD COLUMN IF NOT EXISTS "sender_account_id" TEXT,
  ADD COLUMN IF NOT EXISTS "recipient_account_id" TEXT,
  ADD COLUMN IF NOT EXISTS "sender_account_name" VARCHAR(255),
  ADD COLUMN IF NOT EXISTS "recipient_account_name" VARCHAR(255);
ALTER TABLE "marketplace_acceptances"
  ADD COLUMN IF NOT EXISTS "customer_account_id" TEXT,
  ADD COLUMN IF NOT EXISTS "supplier_account_id" TEXT;
ALTER TABLE "marketplace_sales_confirmations"
  ADD COLUMN IF NOT EXISTS "supplier_account_id" TEXT,
  ADD COLUMN IF NOT EXISTS "customer_account_id" TEXT;
ALTER TABLE "marketplace_purchase_orders"
  ADD COLUMN IF NOT EXISTS "customer_account_id" TEXT,
  ADD COLUMN IF NOT EXISTS "supplier_account_id" TEXT;
ALTER TABLE "marketplace_factory_catalog_items"
  ADD COLUMN IF NOT EXISTS "marketplace_account_id" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_sales_confirmations_acceptance_key"
  ON "marketplace_sales_confirmations"("acceptance_id");
CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_purchase_orders_confirmation_key"
  ON "marketplace_purchase_orders"("confirmation_id");

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "marketplace_accounts"
    WHERE "organization_id" IS NOT NULL
    GROUP BY "organization_id"
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Marketplace accounts contain duplicate Workspace organization links; resolve them before continuing.';
  END IF;
END
$$;

DO $$
BEGIN
  IF EXISTS (
    SELECT organization_id
    FROM (
      SELECT "organization_id" AS organization_id, "marketplace_account_id" AS account_id FROM "marketplace_listings" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
      UNION ALL SELECT "organization_id", "marketplace_account_id" FROM "marketplace_requirements" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
      UNION ALL SELECT "organization_id", "sender_account_id" FROM "marketplace_inquiries" WHERE "organization_id" IS NOT NULL AND "sender_account_id" IS NOT NULL
      UNION ALL SELECT "recipient_organization_id", "recipient_account_id" FROM "marketplace_inquiries" WHERE "recipient_organization_id" IS NOT NULL AND "recipient_account_id" IS NOT NULL
      UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_acceptances" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
      UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_acceptances" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
      UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_sales_confirmations" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
      UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_sales_confirmations" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
      UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_purchase_orders" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
      UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_purchase_orders" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
      UNION ALL SELECT "organization_id", "marketplace_account_id" FROM "marketplace_factory_catalog_items" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
    ) AS existing_links
    GROUP BY organization_id
    HAVING COUNT(DISTINCT account_id) > 1
  ) THEN
    RAISE EXCEPTION 'A Workspace organization has Marketplace records assigned to multiple accounts. Resolve the mapping before continuing.';
  END IF;

  IF EXISTS (
    SELECT account_id
    FROM (
      SELECT "organization_id" AS organization_id, "marketplace_account_id" AS account_id FROM "marketplace_listings" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
      UNION ALL SELECT "organization_id", "marketplace_account_id" FROM "marketplace_requirements" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
      UNION ALL SELECT "organization_id", "sender_account_id" FROM "marketplace_inquiries" WHERE "organization_id" IS NOT NULL AND "sender_account_id" IS NOT NULL
      UNION ALL SELECT "recipient_organization_id", "recipient_account_id" FROM "marketplace_inquiries" WHERE "recipient_organization_id" IS NOT NULL AND "recipient_account_id" IS NOT NULL
      UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_acceptances" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
      UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_acceptances" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
      UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_sales_confirmations" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
      UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_sales_confirmations" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
      UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_purchase_orders" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
      UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_purchase_orders" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
      UNION ALL SELECT "organization_id", "marketplace_account_id" FROM "marketplace_factory_catalog_items" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
    ) AS existing_links
    GROUP BY account_id
    HAVING COUNT(DISTINCT organization_id) > 1
  ) THEN
    RAISE EXCEPTION 'A Marketplace account is referenced by multiple Workspace organizations. Resolve the mapping before continuing.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM (
      SELECT "organization_id" AS organization_id, "marketplace_account_id" AS account_id FROM "marketplace_listings" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
      UNION ALL SELECT "organization_id", "marketplace_account_id" FROM "marketplace_requirements" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
      UNION ALL SELECT "organization_id", "sender_account_id" FROM "marketplace_inquiries" WHERE "organization_id" IS NOT NULL AND "sender_account_id" IS NOT NULL
      UNION ALL SELECT "recipient_organization_id", "recipient_account_id" FROM "marketplace_inquiries" WHERE "recipient_organization_id" IS NOT NULL AND "recipient_account_id" IS NOT NULL
      UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_acceptances" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
      UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_acceptances" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
      UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_sales_confirmations" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
      UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_sales_confirmations" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
      UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_purchase_orders" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
      UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_purchase_orders" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
      UNION ALL SELECT "organization_id", "marketplace_account_id" FROM "marketplace_factory_catalog_items" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
    ) AS existing_links
    JOIN "marketplace_accounts" AS account ON account."id" = existing_links.account_id
    WHERE account."organization_id" IS NOT NULL
      AND account."organization_id" <> existing_links.organization_id
  ) THEN
    RAISE EXCEPTION 'Existing Marketplace account links conflict with legacy organization ownership. Resolve the mapping before continuing.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM (
      SELECT "organization_id" AS organization_id, "marketplace_account_id" AS account_id FROM "marketplace_listings" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
      UNION ALL SELECT "organization_id", "marketplace_account_id" FROM "marketplace_requirements" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
      UNION ALL SELECT "organization_id", "sender_account_id" FROM "marketplace_inquiries" WHERE "organization_id" IS NOT NULL AND "sender_account_id" IS NOT NULL
      UNION ALL SELECT "recipient_organization_id", "recipient_account_id" FROM "marketplace_inquiries" WHERE "recipient_organization_id" IS NOT NULL AND "recipient_account_id" IS NOT NULL
      UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_acceptances" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
      UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_acceptances" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
      UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_sales_confirmations" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
      UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_sales_confirmations" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
      UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_purchase_orders" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
      UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_purchase_orders" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
      UNION ALL SELECT "organization_id", "marketplace_account_id" FROM "marketplace_factory_catalog_items" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
    ) AS existing_links
    JOIN "marketplace_accounts" AS account ON account."organization_id" = existing_links.organization_id
    WHERE account."id" <> existing_links.account_id
  ) THEN
    RAISE EXCEPTION 'Legacy Marketplace records conflict with an existing Workspace organization account link. Resolve the mapping before continuing.';
  END IF;
END
$$;

WITH legacy_organizations AS (
  SELECT "organization_id" AS id FROM "marketplace_listings"
  UNION SELECT "organization_id" FROM "marketplace_requirements"
  UNION SELECT "organization_id" FROM "marketplace_inquiries"
  UNION SELECT "recipient_organization_id" FROM "marketplace_inquiries"
  UNION SELECT "customer_org_id" FROM "marketplace_acceptances"
  UNION SELECT "supplier_org_id" FROM "marketplace_acceptances"
  UNION SELECT "supplier_org_id" FROM "marketplace_sales_confirmations"
  UNION SELECT "customer_org_id" FROM "marketplace_sales_confirmations"
  UNION SELECT "customer_org_id" FROM "marketplace_purchase_orders"
  UNION SELECT "supplier_org_id" FROM "marketplace_purchase_orders"
  UNION SELECT "organization_id" FROM "marketplace_factory_catalog_items"
),
existing_links AS (
  SELECT "organization_id" AS organization_id, "marketplace_account_id" AS account_id FROM "marketplace_listings" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
  UNION ALL SELECT "organization_id", "marketplace_account_id" FROM "marketplace_requirements" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
  UNION ALL SELECT "organization_id", "sender_account_id" FROM "marketplace_inquiries" WHERE "organization_id" IS NOT NULL AND "sender_account_id" IS NOT NULL
  UNION ALL SELECT "recipient_organization_id", "recipient_account_id" FROM "marketplace_inquiries" WHERE "recipient_organization_id" IS NOT NULL AND "recipient_account_id" IS NOT NULL
  UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_acceptances" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
  UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_acceptances" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
  UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_sales_confirmations" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
  UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_sales_confirmations" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
  UNION ALL SELECT "customer_org_id", "customer_account_id" FROM "marketplace_purchase_orders" WHERE "customer_org_id" IS NOT NULL AND "customer_account_id" IS NOT NULL
  UNION ALL SELECT "supplier_org_id", "supplier_account_id" FROM "marketplace_purchase_orders" WHERE "supplier_org_id" IS NOT NULL AND "supplier_account_id" IS NOT NULL
  UNION ALL SELECT "organization_id", "marketplace_account_id" FROM "marketplace_factory_catalog_items" WHERE "organization_id" IS NOT NULL AND "marketplace_account_id" IS NOT NULL
),
one_account_per_organization AS (
  SELECT organization_id, MIN(account_id) AS account_id
  FROM existing_links
  GROUP BY organization_id
  HAVING COUNT(DISTINCT account_id) = 1
),
organization_account_map AS (
  SELECT organization_id, account_id
  FROM one_account_per_organization
  UNION ALL
  SELECT legacy_organizations.id, 'mpa_' || md5(legacy_organizations.id)
  FROM legacy_organizations
  WHERE legacy_organizations.id IS NOT NULL
    AND NOT EXISTS (
      SELECT 1 FROM one_account_per_organization AS existing
      WHERE existing.organization_id = legacy_organizations.id
    )
    AND NOT EXISTS (
      SELECT 1 FROM "marketplace_accounts" AS existing
      WHERE existing."organization_id" = legacy_organizations.id
    )
)
INSERT INTO "marketplace_accounts" (
  "id",
  "organization_id",
  "display_name",
  "email",
  "mobile_number",
  "gst_number",
  "address_line_1",
  "address_line_2",
  "city",
  "state",
  "country",
  "postal_code",
  "is_verified",
  "is_active",
  "created_at",
  "updated_at"
)
SELECT
  organization_account_map.account_id,
  organization."id",
  organization."organization_name",
  organization."organization_email",
  organization."mobile_number",
  organization."gst_number",
  organization."address_line_1",
  organization."address_line_2",
  organization."city",
  organization."state",
  organization."country",
  organization."pin_code",
  organization."approval_status" = 'APPROVED',
  organization."is_active",
  organization."created_at",
  organization."updated_at"
FROM organization_account_map
JOIN "organizations" AS organization ON organization."id" = organization_account_map.organization_id
ON CONFLICT ("id") DO UPDATE
SET "organization_id" = EXCLUDED."organization_id"
WHERE "marketplace_accounts"."organization_id" IS NULL;

UPDATE "marketplace_listings" AS record
SET "marketplace_account_id" = account."id"
FROM "marketplace_accounts" AS account
WHERE record."marketplace_account_id" IS NULL
  AND record."organization_id" = account."organization_id";

UPDATE "marketplace_requirements" AS record
SET "marketplace_account_id" = account."id"
FROM "marketplace_accounts" AS account
WHERE record."marketplace_account_id" IS NULL
  AND record."organization_id" = account."organization_id";

UPDATE "marketplace_inquiries" AS record
SET
  "sender_account_id" = COALESCE(record."sender_account_id", sender."id"),
  "recipient_account_id" = COALESCE(record."recipient_account_id", recipient."id"),
  "sender_account_name" = COALESCE(record."sender_account_name", record."sender_organization_name"),
  "recipient_account_name" = COALESCE(record."recipient_account_name", record."recipient_organization_name")
FROM "marketplace_accounts" AS sender, "marketplace_accounts" AS recipient
WHERE (record."sender_account_id" IS NULL OR record."recipient_account_id" IS NULL)
  AND sender."organization_id" = record."organization_id"
  AND recipient."organization_id" = record."recipient_organization_id";

UPDATE "marketplace_acceptances" AS record
SET
  "customer_account_id" = COALESCE(record."customer_account_id", customer."id"),
  "supplier_account_id" = COALESCE(record."supplier_account_id", supplier."id")
FROM "marketplace_accounts" AS customer, "marketplace_accounts" AS supplier
WHERE (record."customer_account_id" IS NULL OR record."supplier_account_id" IS NULL)
  AND customer."organization_id" = record."customer_org_id"
  AND supplier."organization_id" = record."supplier_org_id";

UPDATE "marketplace_sales_confirmations" AS record
SET
  "supplier_account_id" = COALESCE(record."supplier_account_id", supplier."id"),
  "customer_account_id" = COALESCE(record."customer_account_id", customer."id")
FROM "marketplace_accounts" AS supplier, "marketplace_accounts" AS customer
WHERE (record."supplier_account_id" IS NULL OR record."customer_account_id" IS NULL)
  AND supplier."organization_id" = record."supplier_org_id"
  AND customer."organization_id" = record."customer_org_id";

UPDATE "marketplace_purchase_orders" AS record
SET
  "customer_account_id" = COALESCE(record."customer_account_id", customer."id"),
  "supplier_account_id" = COALESCE(record."supplier_account_id", supplier."id")
FROM "marketplace_accounts" AS customer, "marketplace_accounts" AS supplier
WHERE (record."customer_account_id" IS NULL OR record."supplier_account_id" IS NULL)
  AND customer."organization_id" = record."customer_org_id"
  AND supplier."organization_id" = record."supplier_org_id";

UPDATE "marketplace_factory_catalog_items" AS record
SET "marketplace_account_id" = account."id"
FROM "marketplace_accounts" AS account
WHERE record."marketplace_account_id" IS NULL
  AND record."organization_id" = account."organization_id";

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "marketplace_listings" WHERE "marketplace_account_id" IS NULL)
    OR EXISTS (SELECT 1 FROM "marketplace_requirements" WHERE "marketplace_account_id" IS NULL)
    OR EXISTS (SELECT 1 FROM "marketplace_inquiries" WHERE "sender_account_id" IS NULL OR "recipient_account_id" IS NULL OR "sender_account_name" IS NULL OR "recipient_account_name" IS NULL)
    OR EXISTS (SELECT 1 FROM "marketplace_acceptances" WHERE "customer_account_id" IS NULL OR "supplier_account_id" IS NULL)
    OR EXISTS (SELECT 1 FROM "marketplace_sales_confirmations" WHERE "supplier_account_id" IS NULL OR "customer_account_id" IS NULL)
    OR EXISTS (SELECT 1 FROM "marketplace_purchase_orders" WHERE "customer_account_id" IS NULL OR "supplier_account_id" IS NULL)
    OR EXISTS (SELECT 1 FROM "marketplace_factory_catalog_items" WHERE "marketplace_account_id" IS NULL)
  THEN
    RAISE EXCEPTION 'Marketplace records could not all be linked to a Workspace organization. No legacy records were removed; resolve the ambiguous records before retrying.';
  END IF;
END
$$;

ALTER TABLE "marketplace_listings"
  ALTER COLUMN "marketplace_account_id" SET NOT NULL,
  ALTER COLUMN "organization_id" DROP NOT NULL;
ALTER TABLE "marketplace_requirements"
  ALTER COLUMN "marketplace_account_id" SET NOT NULL,
  ALTER COLUMN "organization_id" DROP NOT NULL;
ALTER TABLE "marketplace_inquiries"
  ALTER COLUMN "sender_account_id" SET NOT NULL,
  ALTER COLUMN "recipient_account_id" SET NOT NULL,
  ALTER COLUMN "sender_account_name" SET NOT NULL,
  ALTER COLUMN "recipient_account_name" SET NOT NULL,
  ALTER COLUMN "organization_id" DROP NOT NULL,
  ALTER COLUMN "recipient_organization_id" DROP NOT NULL,
  ALTER COLUMN "sender_organization_name" DROP NOT NULL,
  ALTER COLUMN "recipient_organization_name" DROP NOT NULL;
ALTER TABLE "marketplace_acceptances"
  ALTER COLUMN "customer_account_id" SET NOT NULL,
  ALTER COLUMN "supplier_account_id" SET NOT NULL,
  ALTER COLUMN "customer_org_id" DROP NOT NULL,
  ALTER COLUMN "supplier_org_id" DROP NOT NULL;
ALTER TABLE "marketplace_sales_confirmations"
  ALTER COLUMN "supplier_account_id" SET NOT NULL,
  ALTER COLUMN "customer_account_id" SET NOT NULL,
  ALTER COLUMN "supplier_org_id" DROP NOT NULL,
  ALTER COLUMN "customer_org_id" DROP NOT NULL;
ALTER TABLE "marketplace_purchase_orders"
  ALTER COLUMN "customer_account_id" SET NOT NULL,
  ALTER COLUMN "supplier_account_id" SET NOT NULL,
  ALTER COLUMN "customer_org_id" DROP NOT NULL,
  ALTER COLUMN "supplier_org_id" DROP NOT NULL;
ALTER TABLE "marketplace_factory_catalog_items"
  ALTER COLUMN "marketplace_account_id" SET NOT NULL,
  ALTER COLUMN "organization_id" DROP NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_account_members_account_id_fkey' AND conrelid = 'public.marketplace_account_members'::regclass) THEN
    ALTER TABLE "marketplace_account_members" ADD CONSTRAINT "marketplace_account_members_account_id_fkey"
      FOREIGN KEY ("marketplace_account_id") REFERENCES "marketplace_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_account_members_workspace_user_id_fkey' AND conrelid = 'public.marketplace_account_members'::regclass) THEN
    ALTER TABLE "marketplace_account_members" ADD CONSTRAINT "marketplace_account_members_workspace_user_id_fkey"
      FOREIGN KEY ("workspace_user_id") REFERENCES "workspace_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_audit_events_account_id_fkey' AND conrelid = 'public.marketplace_audit_events'::regclass) THEN
    ALTER TABLE "marketplace_audit_events" ADD CONSTRAINT "marketplace_audit_events_account_id_fkey"
      FOREIGN KEY ("marketplace_account_id") REFERENCES "marketplace_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_audit_events_user_id_fkey' AND conrelid = 'public.marketplace_audit_events'::regclass) THEN
    ALTER TABLE "marketplace_audit_events" ADD CONSTRAINT "marketplace_audit_events_user_id_fkey"
      FOREIGN KEY ("user_id") REFERENCES "workspace_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_factory_capacity_entries_account_id_fkey' AND conrelid = 'public.marketplace_factory_capacity_entries'::regclass) THEN
    ALTER TABLE "marketplace_factory_capacity_entries" ADD CONSTRAINT "marketplace_factory_capacity_entries_account_id_fkey"
      FOREIGN KEY ("marketplace_account_id") REFERENCES "marketplace_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_listings_account_id_fkey' AND conrelid = 'public.marketplace_listings'::regclass) THEN
    ALTER TABLE "marketplace_listings" ADD CONSTRAINT "marketplace_listings_account_id_fkey"
      FOREIGN KEY ("marketplace_account_id") REFERENCES "marketplace_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_requirements_account_id_fkey' AND conrelid = 'public.marketplace_requirements'::regclass) THEN
    ALTER TABLE "marketplace_requirements" ADD CONSTRAINT "marketplace_requirements_account_id_fkey"
      FOREIGN KEY ("marketplace_account_id") REFERENCES "marketplace_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_inquiries_sender_account_id_fkey' AND conrelid = 'public.marketplace_inquiries'::regclass) THEN
    ALTER TABLE "marketplace_inquiries" ADD CONSTRAINT "marketplace_inquiries_sender_account_id_fkey"
      FOREIGN KEY ("sender_account_id") REFERENCES "marketplace_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_inquiries_recipient_account_id_fkey' AND conrelid = 'public.marketplace_inquiries'::regclass) THEN
    ALTER TABLE "marketplace_inquiries" ADD CONSTRAINT "marketplace_inquiries_recipient_account_id_fkey"
      FOREIGN KEY ("recipient_account_id") REFERENCES "marketplace_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_acceptances_customer_account_id_fkey' AND conrelid = 'public.marketplace_acceptances'::regclass) THEN
    ALTER TABLE "marketplace_acceptances" ADD CONSTRAINT "marketplace_acceptances_customer_account_id_fkey"
      FOREIGN KEY ("customer_account_id") REFERENCES "marketplace_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_acceptances_supplier_account_id_fkey' AND conrelid = 'public.marketplace_acceptances'::regclass) THEN
    ALTER TABLE "marketplace_acceptances" ADD CONSTRAINT "marketplace_acceptances_supplier_account_id_fkey"
      FOREIGN KEY ("supplier_account_id") REFERENCES "marketplace_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_sales_confirmations_supplier_account_id_fkey' AND conrelid = 'public.marketplace_sales_confirmations'::regclass) THEN
    ALTER TABLE "marketplace_sales_confirmations" ADD CONSTRAINT "marketplace_sales_confirmations_supplier_account_id_fkey"
      FOREIGN KEY ("supplier_account_id") REFERENCES "marketplace_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_sales_confirmations_customer_account_id_fkey' AND conrelid = 'public.marketplace_sales_confirmations'::regclass) THEN
    ALTER TABLE "marketplace_sales_confirmations" ADD CONSTRAINT "marketplace_sales_confirmations_customer_account_id_fkey"
      FOREIGN KEY ("customer_account_id") REFERENCES "marketplace_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_purchase_orders_customer_account_id_fkey' AND conrelid = 'public.marketplace_purchase_orders'::regclass) THEN
    ALTER TABLE "marketplace_purchase_orders" ADD CONSTRAINT "marketplace_purchase_orders_customer_account_id_fkey"
      FOREIGN KEY ("customer_account_id") REFERENCES "marketplace_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_purchase_orders_supplier_account_id_fkey' AND conrelid = 'public.marketplace_purchase_orders'::regclass) THEN
    ALTER TABLE "marketplace_purchase_orders" ADD CONSTRAINT "marketplace_purchase_orders_supplier_account_id_fkey"
      FOREIGN KEY ("supplier_account_id") REFERENCES "marketplace_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_factory_catalog_items_account_id_fkey' AND conrelid = 'public.marketplace_factory_catalog_items'::regclass) THEN
    ALTER TABLE "marketplace_factory_catalog_items" ADD CONSTRAINT "marketplace_factory_catalog_items_account_id_fkey"
      FOREIGN KEY ("marketplace_account_id") REFERENCES "marketplace_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_account_members_marketplace_account_id_workspace_user_id_key"
  ON "marketplace_account_members"("marketplace_account_id", "workspace_user_id");
CREATE INDEX IF NOT EXISTS "marketplace_account_members_workspace_user_id_is_active_idx"
  ON "marketplace_account_members"("workspace_user_id", "is_active");
CREATE INDEX IF NOT EXISTS "marketplace_audit_events_marketplace_account_id_created_at_idx"
  ON "marketplace_audit_events"("marketplace_account_id", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_audit_events_user_id_created_at_idx"
  ON "marketplace_audit_events"("user_id", "created_at");
CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_factory_capacity_entries_marketplace_account_id_capacity_month_key"
  ON "marketplace_factory_capacity_entries"("marketplace_account_id", "capacity_month");
CREATE INDEX IF NOT EXISTS "marketplace_factory_capacity_entries_marketplace_account_id_capacity_month_idx"
  ON "marketplace_factory_capacity_entries"("marketplace_account_id", "capacity_month");
CREATE INDEX IF NOT EXISTS "marketplace_listings_marketplace_account_id_status_created_at_idx"
  ON "marketplace_listings"("marketplace_account_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_requirements_marketplace_account_id_status_created_at_idx"
  ON "marketplace_requirements"("marketplace_account_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_inquiries_sender_account_id_status_created_at_idx"
  ON "marketplace_inquiries"("sender_account_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_inquiries_recipient_account_id_status_created_at_idx"
  ON "marketplace_inquiries"("recipient_account_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_acceptances_customer_account_id_status_created_at_idx"
  ON "marketplace_acceptances"("customer_account_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_acceptances_supplier_account_id_status_created_at_idx"
  ON "marketplace_acceptances"("supplier_account_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_sales_confirmations_customer_account_id_status_issued_at_idx"
  ON "marketplace_sales_confirmations"("customer_account_id", "status", "issued_at");
CREATE INDEX IF NOT EXISTS "marketplace_purchase_orders_supplier_account_id_status_submitted_at_idx"
  ON "marketplace_purchase_orders"("supplier_account_id", "status", "submitted_at");
CREATE INDEX IF NOT EXISTS "marketplace_factory_catalog_items_marketplace_account_id_created_at_idx"
  ON "marketplace_factory_catalog_items"("marketplace_account_id", "created_at");

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "marketplace_acceptances" GROUP BY "listing_id", "customer_account_id" HAVING COUNT(*) > 1) THEN
    RAISE EXCEPTION 'Marketplace acceptances contain duplicate customer accounts for a listing; resolve them before continuing.';
  END IF;
  IF EXISTS (SELECT 1 FROM "marketplace_sales_confirmations" GROUP BY "supplier_account_id", "confirmation_number" HAVING COUNT(*) > 1) THEN
    RAISE EXCEPTION 'Marketplace sales confirmations contain duplicate supplier account numbers; resolve them before continuing.';
  END IF;
  IF EXISTS (SELECT 1 FROM "marketplace_purchase_orders" GROUP BY "customer_account_id", "purchase_order_number" HAVING COUNT(*) > 1) THEN
    RAISE EXCEPTION 'Marketplace purchase orders contain duplicate customer account numbers; resolve them before continuing.';
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_acceptances_listing_id_customer_account_id_key"
  ON "marketplace_acceptances"("listing_id", "customer_account_id");
CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_sales_confirmations_supplier_account_id_confirmation_number_key"
  ON "marketplace_sales_confirmations"("supplier_account_id", "confirmation_number");
CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_purchase_orders_customer_account_id_purchase_order_number_key"
  ON "marketplace_purchase_orders"("customer_account_id", "purchase_order_number");

ALTER TABLE "marketplace_accounts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "marketplace_accounts" FORCE ROW LEVEL SECURITY;
ALTER TABLE "marketplace_account_members" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "marketplace_account_members" FORCE ROW LEVEL SECURITY;
ALTER TABLE "marketplace_audit_events" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "marketplace_audit_events" FORCE ROW LEVEL SECURITY;
ALTER TABLE "marketplace_factory_capacity_entries" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "marketplace_factory_capacity_entries" FORCE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_accounts' AND policyname = 'marketplace_accounts_read') THEN
    CREATE POLICY "marketplace_accounts_read" ON "marketplace_accounts"
      FOR SELECT
      USING (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        OR (
          COALESCE(NULLIF(current_setting('app.marketplace_access', true), ''), 'false') = 'true'
          AND NULLIF(current_setting('app.user_id', true), '') IS NOT NULL
          AND "is_verified" = true
        )
        OR EXISTS (
          SELECT 1 FROM "marketplace_account_members" AS member
          WHERE member."marketplace_account_id" = "marketplace_accounts"."id"
            AND member."workspace_user_id" = NULLIF(current_setting('app.user_id', true), '')
            AND member."is_active" = true
        )
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_accounts' AND policyname = 'marketplace_accounts_insert') THEN
    CREATE POLICY "marketplace_accounts_insert" ON "marketplace_accounts"
      FOR INSERT
      WITH CHECK (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR (
          "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
          AND COALESCE(NULLIF(current_setting('app.marketplace_access', true), ''), 'false') = 'true'
        )
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_accounts' AND policyname = 'marketplace_accounts_update') THEN
    CREATE POLICY "marketplace_accounts_update" ON "marketplace_accounts"
      FOR UPDATE
      USING (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        OR EXISTS (
          SELECT 1 FROM "marketplace_account_members" AS member
          WHERE member."marketplace_account_id" = "marketplace_accounts"."id"
            AND member."workspace_user_id" = NULLIF(current_setting('app.user_id', true), '')
            AND member."is_active" = true
            AND member."can_manage" = true
        )
      )
      WITH CHECK (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        OR EXISTS (
          SELECT 1 FROM "marketplace_account_members" AS member
          WHERE member."marketplace_account_id" = "marketplace_accounts"."id"
            AND member."workspace_user_id" = NULLIF(current_setting('app.user_id', true), '')
            AND member."is_active" = true
            AND member."can_manage" = true
        )
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_account_members' AND policyname = 'marketplace_account_members_read') THEN
    CREATE POLICY "marketplace_account_members_read" ON "marketplace_account_members"
      FOR SELECT
      USING (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "workspace_user_id" = NULLIF(current_setting('app.user_id', true), '')
        OR "marketplace_account_id" = NULLIF(current_setting('app.marketplace_account_id', true), '')
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_account_members' AND policyname = 'marketplace_account_members_insert') THEN
    CREATE POLICY "marketplace_account_members_insert" ON "marketplace_account_members"
      FOR INSERT
      WITH CHECK (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR EXISTS (
          SELECT 1 FROM "marketplace_accounts" AS account
          WHERE account."id" = "marketplace_account_members"."marketplace_account_id"
            AND account."organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        )
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_account_members' AND policyname = 'marketplace_account_members_update') THEN
    CREATE POLICY "marketplace_account_members_update" ON "marketplace_account_members"
      FOR UPDATE
      USING (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "marketplace_account_id" = NULLIF(current_setting('app.marketplace_account_id', true), '')
        OR EXISTS (
          SELECT 1 FROM "marketplace_accounts" AS account
          WHERE account."id" = "marketplace_account_members"."marketplace_account_id"
            AND account."organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        )
      )
      WITH CHECK (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "marketplace_account_id" = NULLIF(current_setting('app.marketplace_account_id', true), '')
        OR EXISTS (
          SELECT 1 FROM "marketplace_accounts" AS account
          WHERE account."id" = "marketplace_account_members"."marketplace_account_id"
            AND account."organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        )
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_audit_events' AND policyname = 'marketplace_audit_events_tenant_access') THEN
    CREATE POLICY "marketplace_audit_events_tenant_access" ON "marketplace_audit_events"
      FOR ALL
      USING (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "marketplace_account_id" = NULLIF(current_setting('app.marketplace_account_id', true), '')
        OR EXISTS (
          SELECT 1 FROM "marketplace_accounts" AS account
          WHERE account."id" = "marketplace_audit_events"."marketplace_account_id"
            AND account."organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        )
      )
      WITH CHECK (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "marketplace_account_id" = NULLIF(current_setting('app.marketplace_account_id', true), '')
        OR EXISTS (
          SELECT 1 FROM "marketplace_accounts" AS account
          WHERE account."id" = "marketplace_audit_events"."marketplace_account_id"
            AND account."organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        )
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'marketplace_factory_capacity_entries' AND policyname = 'marketplace_factory_capacity_entries_tenant_access') THEN
    CREATE POLICY "marketplace_factory_capacity_entries_tenant_access" ON "marketplace_factory_capacity_entries"
      FOR ALL
      USING (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "marketplace_account_id" = NULLIF(current_setting('app.marketplace_account_id', true), '')
        OR EXISTS (
          SELECT 1 FROM "marketplace_accounts" AS account
          WHERE account."id" = "marketplace_factory_capacity_entries"."marketplace_account_id"
            AND account."organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        )
      )
      WITH CHECK (
        COALESCE(NULLIF(current_setting('app.bypass_rls', true), ''), 'false') = 'true'
        OR "marketplace_account_id" = NULLIF(current_setting('app.marketplace_account_id', true), '')
        OR EXISTS (
          SELECT 1 FROM "marketplace_accounts" AS account
          WHERE account."id" = "marketplace_factory_capacity_entries"."marketplace_account_id"
            AND account."organization_id" = NULLIF(current_setting('app.organization_id', true), '')
        )
      );
  END IF;
END
$$;

DO $$
DECLARE
  marketplace_table TEXT;
  account_column TEXT;
  policy_name TEXT;
BEGIN
  FOR marketplace_table, account_column IN
    SELECT * FROM (VALUES
      ('marketplace_listings', 'marketplace_account_id'),
      ('marketplace_requirements', 'marketplace_account_id'),
      ('marketplace_inquiries', 'sender_account_id'),
      ('marketplace_inquiries', 'recipient_account_id'),
      ('marketplace_acceptances', 'customer_account_id'),
      ('marketplace_acceptances', 'supplier_account_id'),
      ('marketplace_sales_confirmations', 'supplier_account_id'),
      ('marketplace_sales_confirmations', 'customer_account_id'),
      ('marketplace_purchase_orders', 'customer_account_id'),
      ('marketplace_purchase_orders', 'supplier_account_id'),
      ('marketplace_factory_catalog_items', 'marketplace_account_id')
    ) AS account_columns(table_name, column_name)
  LOOP
    policy_name := left(marketplace_table, 24) || '_account_' || left(account_column, 20);
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', marketplace_table);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', marketplace_table);
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'public'
        AND tablename = marketplace_table
      AND policyname = policy_name
    ) THEN
      EXECUTE format(
        'CREATE POLICY %I ON %I FOR ALL USING (
          COALESCE(NULLIF(current_setting(''app.bypass_rls'', true), ''''), ''false'') = ''true''
          OR %I = NULLIF(current_setting(''app.marketplace_account_id'', true), '''')
          OR (
            COALESCE(NULLIF(current_setting(''app.marketplace_access'', true), ''''), ''false'') = ''true''
            AND NULLIF(current_setting(''app.user_id'', true), '''') IS NOT NULL
            AND EXISTS (
              SELECT 1 FROM "marketplace_account_members" AS member
              WHERE member."marketplace_account_id" = %I
                AND member."workspace_user_id" = NULLIF(current_setting(''app.user_id'', true), '''')
                AND member."is_active" = true
                AND member."can_manage" = true
            )
          )
          OR EXISTS (
            SELECT 1 FROM "marketplace_accounts" AS account
            WHERE account."id" = %I
              AND account."organization_id" = NULLIF(current_setting(''app.organization_id'', true), '''')
          )
        ) WITH CHECK (
          COALESCE(NULLIF(current_setting(''app.bypass_rls'', true), ''''), ''false'') = ''true''
          OR %I = NULLIF(current_setting(''app.marketplace_account_id'', true), '''')
          OR EXISTS (
            SELECT 1 FROM "marketplace_accounts" AS account
            WHERE account."id" = %I
              AND account."organization_id" = NULLIF(current_setting(''app.organization_id'', true), '''')
          )
        )',
        policy_name,
        marketplace_table,
        account_column,
        account_column,
        account_column,
        account_column,
        account_column
      );
    END IF;
  END LOOP;
END
$$;
