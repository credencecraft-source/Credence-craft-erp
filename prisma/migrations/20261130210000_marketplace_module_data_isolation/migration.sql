ALTER TABLE "marketplace_factory_capacity_entries"
  ADD COLUMN IF NOT EXISTS "module_key" "MarketplaceServiceModuleKey";
ALTER TABLE "marketplace_listings"
  ADD COLUMN IF NOT EXISTS "module_key" "MarketplaceServiceModuleKey";
ALTER TABLE "marketplace_requirements"
  ADD COLUMN IF NOT EXISTS "module_key" "MarketplaceServiceModuleKey";
ALTER TABLE "marketplace_inquiries"
  ADD COLUMN IF NOT EXISTS "module_key" "MarketplaceServiceModuleKey";
ALTER TABLE "marketplace_acceptances"
  ADD COLUMN IF NOT EXISTS "module_key" "MarketplaceServiceModuleKey";
ALTER TABLE "marketplace_sales_confirmations"
  ADD COLUMN IF NOT EXISTS "module_key" "MarketplaceServiceModuleKey";
ALTER TABLE "marketplace_purchase_orders"
  ADD COLUMN IF NOT EXISTS "module_key" "MarketplaceServiceModuleKey";
ALTER TABLE "marketplace_factory_catalog_items"
  ADD COLUMN IF NOT EXISTS "module_key" "MarketplaceServiceModuleKey";

CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_capacity_account_legacy_month_key"
  ON "marketplace_factory_capacity_entries"("marketplace_account_id", "capacity_month")
  WHERE "module_key" IS NULL;
DROP INDEX IF EXISTS "marketplace_factory_capacity_entries_marketplace_account_id_capacity_month_key";
CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_capacity_account_module_month_key"
  ON "marketplace_factory_capacity_entries"("marketplace_account_id", "module_key", "capacity_month");

CREATE INDEX IF NOT EXISTS "marketplace_listing_module_status_category_created_idx"
  ON "marketplace_listings"("module_key", "status", "category", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_listing_account_module_status_created_idx"
  ON "marketplace_listings"("marketplace_account_id", "module_key", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_requirement_module_status_category_created_idx"
  ON "marketplace_requirements"("module_key", "status", "category", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_requirement_account_module_status_created_idx"
  ON "marketplace_requirements"("marketplace_account_id", "module_key", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_inquiry_sender_module_status_created_idx"
  ON "marketplace_inquiries"("sender_account_id", "module_key", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_inquiry_recipient_module_status_created_idx"
  ON "marketplace_inquiries"("recipient_account_id", "module_key", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_acceptance_customer_module_status_created_idx"
  ON "marketplace_acceptances"("customer_account_id", "module_key", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_acceptance_supplier_module_status_created_idx"
  ON "marketplace_acceptances"("supplier_account_id", "module_key", "status", "created_at");
CREATE INDEX IF NOT EXISTS "marketplace_confirmation_customer_module_status_issued_idx"
  ON "marketplace_sales_confirmations"("customer_account_id", "module_key", "status", "issued_at");
CREATE INDEX IF NOT EXISTS "marketplace_po_customer_module_status_submitted_idx"
  ON "marketplace_purchase_orders"("customer_account_id", "module_key", "status", "submitted_at");
CREATE INDEX IF NOT EXISTS "marketplace_po_supplier_module_status_submitted_idx"
  ON "marketplace_purchase_orders"("supplier_account_id", "module_key", "status", "submitted_at");
CREATE INDEX IF NOT EXISTS "marketplace_catalog_account_module_created_idx"
  ON "marketplace_factory_catalog_items"("marketplace_account_id", "module_key", "created_at");
