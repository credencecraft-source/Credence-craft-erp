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
