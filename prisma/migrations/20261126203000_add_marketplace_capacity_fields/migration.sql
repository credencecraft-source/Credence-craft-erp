ALTER TABLE "marketplace_listings"
  ADD COLUMN IF NOT EXISTS "capacity_month" VARCHAR(7);

ALTER TABLE "marketplace_listings"
  ADD COLUMN IF NOT EXISTS "capacity_quantity" DECIMAL(14,3);
