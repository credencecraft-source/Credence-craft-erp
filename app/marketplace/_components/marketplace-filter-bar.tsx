"use client";

import { RotateCcw } from "lucide-react";

import Button from "@/components/ui/Button";
import MarketplaceDropdown from "./marketplace-dropdown";
import { MARKETPLACE_MOQ_FILTERS } from "./marketplace-filter-logic";

export default function MarketplaceFilterBar({
  location,
  certification,
  productCategory,
  moq,
  deliveryMonth,
  locations,
  certifications,
  productCategories,
  deliveryMonths,
  showProductCategory,
  onLocationChange,
  onCertificationChange,
  onProductCategoryChange,
  onMoqChange,
  onDeliveryMonthChange,
  onReset,
}: {
  location: string;
  certification: string;
  productCategory: string;
  moq: string;
  deliveryMonth: string;
  locations: string[];
  certifications: string[];
  productCategories: string[];
  deliveryMonths: Array<{ value: string; label: string }>;
  showProductCategory: boolean;
  onLocationChange: (value: string) => void;
  onCertificationChange: (value: string) => void;
  onProductCategoryChange: (value: string) => void;
  onMoqChange: (value: string) => void;
  onDeliveryMonthChange: (value: string) => void;
  onReset: () => void;
}) {
  return (
    <section className="marketplace-filter-bar" aria-label="Marketplace filters">
      <div className={`marketplace-filter-fields${showProductCategory ? " marketplace-filter-fields--with-category" : ""}`}>
        <MarketplaceDropdown
          label="Filter by location"
          value={location}
          onChange={onLocationChange}
          className="marketplace-filter-dropdown"
          options={[
            { value: "", label: "All locations" },
            ...locations.map((item) => ({ value: item, label: item })),
          ]}
        />
        <MarketplaceDropdown
          label="Filter by certification"
          value={certification}
          onChange={onCertificationChange}
          className="marketplace-filter-dropdown"
          options={[
            { value: "", label: "All certifications" },
            ...certifications.map((item) => ({ value: item, label: item })),
          ]}
        />
        {showProductCategory ? (
          <MarketplaceDropdown
            label="Filter by product category"
            value={productCategory}
            onChange={onProductCategoryChange}
            className="marketplace-filter-dropdown"
            options={[
              { value: "", label: "All product categories" },
              ...productCategories.map((item) => ({ value: item, label: item })),
            ]}
          />
        ) : null}
        <MarketplaceDropdown
          label="Filter by minimum order quantity"
          value={moq}
          onChange={onMoqChange}
          className="marketplace-filter-dropdown"
          options={[...MARKETPLACE_MOQ_FILTERS]}
        />
        <MarketplaceDropdown
          label="Filter by delivery month"
          value={deliveryMonth}
          onChange={onDeliveryMonthChange}
          className="marketplace-filter-dropdown"
          options={[
            { value: "", label: "Any delivery month" },
            ...deliveryMonths,
          ]}
        />
      </div>
      <div className="marketplace-filter-bar-actions">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="marketplace-button marketplace-button--quiet marketplace-filter-reset"
          aria-label="Reset Marketplace filters"
          onClick={onReset}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </Button>
      </div>
    </section>
  );
}
