export const MARKETPLACE_CATEGORY_OPTIONS = [
  { value: "FINISHED_GOODS", label: "Finished goods" },
  { value: "RAW_MATERIAL", label: "Raw materials" },
  { value: "FACTORY_CAPACITY", label: "Factory capacity" },
  { value: "SERVICE", label: "Services" },
] as const;

export const MARKETPLACE_PROVIDER_OPTIONS = [
  { value: "BRAND", label: "Brand" },
  { value: "FACTORY", label: "Factory" },
  { value: "RAW_MATERIAL_SUPPLIER", label: "Raw-material supplier" },
  { value: "SERVICE_PROVIDER", label: "Service provider" },
] as const;
