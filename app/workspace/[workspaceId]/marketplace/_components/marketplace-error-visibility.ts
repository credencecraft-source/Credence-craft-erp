import type { MarketplaceDataErrorView } from "./advanced-marketplace-workspace";

type MarketplaceRoleMode = "factory" | "order";
type MarketplaceTab = "dashboard" | "discover" | "styles" | "orders" | "po" | "profile";

export function marketplaceErrorIsRelevant(
  error: MarketplaceDataErrorView,
  roleMode: MarketplaceRoleMode,
  activeTab: MarketplaceTab,
) {
  if (
    error.section === "Marketplace organizations"
    || error.section === "Marketplace organization"
    || error.section === "Marketplace organization profile"
  ) {
    return false;
  }

  if (error.section === "Factory listings" || error.section === "Brand orders") {
    return (activeTab === "dashboard" || activeTab === "discover")
      && error.section === (roleMode === "factory" ? "Factory listings" : "Brand orders");
  }

  if (error.section === "My styles") return activeTab === "dashboard" || activeTab === "styles";
  if (error.section === "Factory Catalog") {
    return roleMode === "order"
      && (activeTab === "dashboard" || activeTab === "styles" || activeTab === "profile");
  }

  if (error.section === "Customer confirmations" || error.section === "Supplier confirmations") {
    const role = roleMode === "factory" ? "Supplier" : "Customer";
    return (activeTab === "dashboard" || activeTab === "orders")
      && error.section === `${role} confirmations`;
  }

  if (error.section === "Customer purchase orders" || error.section === "Supplier purchase orders") {
    const role = roleMode === "factory" ? "Supplier" : "Customer";
    return (activeTab === "dashboard" || activeTab === "po")
      && error.section === `${role} purchase orders`;
  }

  return true;
}
