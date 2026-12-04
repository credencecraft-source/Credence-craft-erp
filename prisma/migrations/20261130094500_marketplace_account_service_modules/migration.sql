DO $$
BEGIN
  CREATE TYPE "MarketplaceServiceModuleKey" AS ENUM (
    'BULK_ORDERS',
    'SAMPLE_ORDERS',
    'BULK_FACTORY',
    'SAMPLE_FACTORY',
    'CAD_PATTERN'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END;
$$;

CREATE TABLE IF NOT EXISTS "marketplace_account_service_modules" (
  "id" TEXT NOT NULL,
  "marketplace_account_id" TEXT NOT NULL,
  "module_key" "MarketplaceServiceModuleKey" NOT NULL,
  "is_enabled" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "marketplace_account_service_modules_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "marketplace_account_service_modules_marketplace_account_id__idx"
  ON "marketplace_account_service_modules"("marketplace_account_id", "is_enabled");

CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_account_service_modules_marketplace_account_id__key"
  ON "marketplace_account_service_modules"("marketplace_account_id", "module_key");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'marketplace_account_service_modules_marketplace_account_id_fkey'
      AND conrelid = 'public.marketplace_account_service_modules'::regclass
  ) THEN
    ALTER TABLE "marketplace_account_service_modules"
      ADD CONSTRAINT "marketplace_account_service_modules_marketplace_account_id_fkey"
      FOREIGN KEY ("marketplace_account_id")
      REFERENCES "marketplace_accounts"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END;
$$;
