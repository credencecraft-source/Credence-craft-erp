DO $$
BEGIN
  CREATE TYPE "MarketplaceAcceptanceStatus" AS ENUM ('PENDING', 'ACCEPTED', 'CANCELLED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
  CREATE TYPE "MarketplaceSalesConfirmationStatus" AS ENUM ('ISSUED', 'ACCEPTED', 'CANCELLED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
  CREATE TYPE "MarketplacePurchaseOrderStatus" AS ENUM ('SUBMITTED', 'ACKNOWLEDGED', 'CANCELLED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

CREATE TABLE IF NOT EXISTS "marketplace_acceptances" (
  "id" TEXT NOT NULL,
  "listing_id" TEXT NOT NULL,
  "customer_org_id" TEXT NOT NULL,
  "supplier_org_id" TEXT NOT NULL,
  "created_by_user_id" TEXT NOT NULL,
  "quantity" DECIMAL(14,3) NOT NULL,
  "unit" VARCHAR(40) NOT NULL,
  "target_date" DATE,
  "customer_message" TEXT NOT NULL,
  "status" "MarketplaceAcceptanceStatus" NOT NULL DEFAULT 'PENDING',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "marketplace_acceptances_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "marketplace_sales_confirmations" (
  "id" TEXT NOT NULL,
  "acceptance_id" TEXT NOT NULL,
  "supplier_org_id" TEXT NOT NULL,
  "customer_org_id" TEXT NOT NULL,
  "issued_by_user_id" TEXT NOT NULL,
  "confirmation_number" VARCHAR(80) NOT NULL,
  "quantity" DECIMAL(14,3) NOT NULL,
  "unit" VARCHAR(40) NOT NULL,
  "price" DECIMAL(14,2) NOT NULL,
  "currency" CHAR(3) NOT NULL,
  "delivery_date" DATE,
  "terms" TEXT NOT NULL,
  "status" "MarketplaceSalesConfirmationStatus" NOT NULL DEFAULT 'ISSUED',
  "issued_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "marketplace_sales_confirmations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "marketplace_purchase_orders" (
  "id" TEXT NOT NULL,
  "confirmation_id" TEXT NOT NULL,
  "customer_org_id" TEXT NOT NULL,
  "supplier_org_id" TEXT NOT NULL,
  "submitted_by_user_id" TEXT NOT NULL,
  "purchase_order_number" VARCHAR(80) NOT NULL,
  "quantity" DECIMAL(14,3) NOT NULL,
  "unit" VARCHAR(40) NOT NULL,
  "price" DECIMAL(14,2) NOT NULL,
  "currency" CHAR(3) NOT NULL,
  "delivery_date" DATE,
  "notes" TEXT NOT NULL,
  "status" "MarketplacePurchaseOrderStatus" NOT NULL DEFAULT 'SUBMITTED',
  "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "marketplace_purchase_orders_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_acceptances_listing_id_fkey' AND conrelid = 'public.marketplace_acceptances'::regclass) THEN
    ALTER TABLE "marketplace_acceptances" ADD CONSTRAINT "marketplace_acceptances_listing_id_fkey"
      FOREIGN KEY ("listing_id") REFERENCES "marketplace_listings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_acceptances_customer_org_id_fkey' AND conrelid = 'public.marketplace_acceptances'::regclass) THEN
    ALTER TABLE "marketplace_acceptances" ADD CONSTRAINT "marketplace_acceptances_customer_org_id_fkey"
      FOREIGN KEY ("customer_org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_acceptances_supplier_org_id_fkey' AND conrelid = 'public.marketplace_acceptances'::regclass) THEN
    ALTER TABLE "marketplace_acceptances" ADD CONSTRAINT "marketplace_acceptances_supplier_org_id_fkey"
      FOREIGN KEY ("supplier_org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_acceptances_created_by_user_id_fkey' AND conrelid = 'public.marketplace_acceptances'::regclass) THEN
    ALTER TABLE "marketplace_acceptances" ADD CONSTRAINT "marketplace_acceptances_created_by_user_id_fkey"
      FOREIGN KEY ("created_by_user_id") REFERENCES "workspace_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_sales_confirmations_acceptance_id_fkey' AND conrelid = 'public.marketplace_sales_confirmations'::regclass) THEN
    ALTER TABLE "marketplace_sales_confirmations" ADD CONSTRAINT "marketplace_sales_confirmations_acceptance_id_fkey"
      FOREIGN KEY ("acceptance_id") REFERENCES "marketplace_acceptances"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_sales_confirmations_supplier_org_id_fkey' AND conrelid = 'public.marketplace_sales_confirmations'::regclass) THEN
    ALTER TABLE "marketplace_sales_confirmations" ADD CONSTRAINT "marketplace_sales_confirmations_supplier_org_id_fkey"
      FOREIGN KEY ("supplier_org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_sales_confirmations_customer_org_id_fkey' AND conrelid = 'public.marketplace_sales_confirmations'::regclass) THEN
    ALTER TABLE "marketplace_sales_confirmations" ADD CONSTRAINT "marketplace_sales_confirmations_customer_org_id_fkey"
      FOREIGN KEY ("customer_org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_sales_confirmations_issued_by_user_id_fkey' AND conrelid = 'public.marketplace_sales_confirmations'::regclass) THEN
    ALTER TABLE "marketplace_sales_confirmations" ADD CONSTRAINT "marketplace_sales_confirmations_issued_by_user_id_fkey"
      FOREIGN KEY ("issued_by_user_id") REFERENCES "workspace_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_purchase_orders_confirmation_id_fkey' AND conrelid = 'public.marketplace_purchase_orders'::regclass) THEN
    ALTER TABLE "marketplace_purchase_orders" ADD CONSTRAINT "marketplace_purchase_orders_confirmation_id_fkey"
      FOREIGN KEY ("confirmation_id") REFERENCES "marketplace_sales_confirmations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_purchase_orders_customer_org_id_fkey' AND conrelid = 'public.marketplace_purchase_orders'::regclass) THEN
    ALTER TABLE "marketplace_purchase_orders" ADD CONSTRAINT "marketplace_purchase_orders_customer_org_id_fkey"
      FOREIGN KEY ("customer_org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_purchase_orders_supplier_org_id_fkey' AND conrelid = 'public.marketplace_purchase_orders'::regclass) THEN
    ALTER TABLE "marketplace_purchase_orders" ADD CONSTRAINT "marketplace_purchase_orders_supplier_org_id_fkey"
      FOREIGN KEY ("supplier_org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'marketplace_purchase_orders_submitted_by_user_id_fkey' AND conrelid = 'public.marketplace_purchase_orders'::regclass) THEN
    ALTER TABLE "marketplace_purchase_orders" ADD CONSTRAINT "marketplace_purchase_orders_submitted_by_user_id_fkey"
      FOREIGN KEY ("submitted_by_user_id") REFERENCES "workspace_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_acceptances_listing_customer_key"
  ON "marketplace_acceptances"("listing_id", "customer_org_id");
CREATE INDEX IF NOT EXISTS "marketplace_acceptances_customer_status_created_idx"
  ON "marketplace_acceptances"("customer_org_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_acceptances_supplier_status_created_idx"
  ON "marketplace_acceptances"("supplier_org_id", "status", "created_at");

CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_sales_confirmations_acceptance_key"
  ON "marketplace_sales_confirmations"("acceptance_id");
CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_sales_confirmations_supplier_number_key"
  ON "marketplace_sales_confirmations"("supplier_org_id", "confirmation_number");
CREATE INDEX IF NOT EXISTS "marketplace_sales_confirmations_customer_status_issued_idx"
  ON "marketplace_sales_confirmations"("customer_org_id", "status", "issued_at");

CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_purchase_orders_confirmation_key"
  ON "marketplace_purchase_orders"("confirmation_id");
CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_purchase_orders_customer_number_key"
  ON "marketplace_purchase_orders"("customer_org_id", "purchase_order_number");
CREATE INDEX IF NOT EXISTS "marketplace_purchase_orders_supplier_status_submitted_idx"
  ON "marketplace_purchase_orders"("supplier_org_id", "status", "submitted_at");
