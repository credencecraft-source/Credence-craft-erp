ALTER TABLE "marketplace_factory_capacity_entries"
  ADD COLUMN IF NOT EXISTS "total_capacity" DECIMAL(14, 3),
  ADD COLUMN IF NOT EXISTS "booked_capacity" DECIMAL(14, 3);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "marketplace_factory_capacity_entries"
    WHERE COALESCE("total_capacity", "capacity_quantity") IS NULL
       OR COALESCE("total_capacity", "capacity_quantity") < 0
       OR COALESCE("booked_capacity", 0) < 0
       OR COALESCE("booked_capacity", 0) > COALESCE("total_capacity", "capacity_quantity")
  ) THEN
    RAISE EXCEPTION 'Marketplace capacity rows contain unmapped or invalid values; resolve them before enforcing capacity constraints.';
  END IF;
END
$$;

UPDATE "marketplace_factory_capacity_entries"
SET
  "total_capacity" = COALESCE("total_capacity", "capacity_quantity"),
  "booked_capacity" = COALESCE("booked_capacity", 0)
WHERE "total_capacity" IS NULL
   OR "booked_capacity" IS NULL;

ALTER TABLE "marketplace_factory_capacity_entries"
  ALTER COLUMN "total_capacity" SET NOT NULL,
  ALTER COLUMN "booked_capacity" SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'marketplace_factory_capacity_bookings_check'
      AND conrelid = 'public.marketplace_factory_capacity_entries'::regclass
  ) THEN
    ALTER TABLE "marketplace_factory_capacity_entries"
      ADD CONSTRAINT "marketplace_factory_capacity_bookings_check"
      CHECK (
        "total_capacity" >= 0
        AND "booked_capacity" >= 0
        AND "booked_capacity" <= "total_capacity"
      );
  END IF;
END
$$;
