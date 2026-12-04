import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Prisma } from "@prisma/client";

const mocks = vi.hoisted(() => {
  const tx = {
    organization: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
    marketplaceListing: {
      create: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      updateMany: vi.fn(),
    },
    marketplaceRequirement: {
      create: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      updateMany: vi.fn(),
    },
    marketplaceInquiry: {
      create: vi.fn(),
      findMany: vi.fn(),
      updateMany: vi.fn(),
    },
    marketplaceAcceptance: {
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    marketplaceSalesConfirmation: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    marketplacePurchaseOrder: {
      create: vi.fn(),
      findUnique: vi.fn(),
    },
    marketplaceFactoryCatalogItem: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      groupBy: vi.fn(),
      updateMany: vi.fn(),
      deleteMany: vi.fn(),
    },
    marketplaceFactoryCapacityEntry: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      updateMany: vi.fn(),
      deleteMany: vi.fn(),
    },
    marketplaceAccount: {
      findFirst: vi.fn(),
      create: vi.fn(),
      updateMany: vi.fn(),
    },
    marketplaceAccountMember: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      upsert: vi.fn(),
    },
    marketplaceAccountServiceModule: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      updateMany: vi.fn(),
      create: vi.fn(),
    },
    marketplaceAuditEvent: {
      create: vi.fn(),
    },
    auditEvent: {
      create: vi.fn(),
    },
  };

  return {
    prisma: {},
    tx,
    withTenantContext: vi.fn(),
    withMarketplaceAccessContext: vi.fn(),
    withMarketplaceAccountContext: vi.fn(),
    withOrganizationMarketplaceContext: vi.fn(),
    withTenantMarketplaceContext: vi.fn(),
    withPublicMarketplaceReadContext: vi.fn(),
    requireOrganizationContext: vi.fn(),
    requireOrganizationPermission: vi.fn(),
  };
});

vi.mock("@/lib/database/prisma-client", () => ({ prisma: mocks.prisma }));
vi.mock("@/lib/database/tenant-context", () => ({
  withTenantContext: mocks.withTenantContext,
  withMarketplaceAccessContext: mocks.withMarketplaceAccessContext,
  withMarketplaceAccountContext: mocks.withMarketplaceAccountContext,
  withOrganizationMarketplaceContext: mocks.withOrganizationMarketplaceContext,
  withTenantMarketplaceContext: mocks.withTenantMarketplaceContext,
  withPublicMarketplaceReadContext: mocks.withPublicMarketplaceReadContext,
}));
vi.mock("@/lib/services/organizations/organization-service", () => ({
  requireOrganizationContext: mocks.requireOrganizationContext,
  requireOrganizationPermission: mocks.requireOrganizationPermission,
}));

import {
  acceptMarketplaceListing,
  createMarketplaceInquiry,
  createMarketplaceFactoryCatalogItem,
  createMarketplaceListing,
  deleteMarketplaceFactoryCatalogItem,
  getPublicMarketplaceFeed,
  getPublicMarketplaceFactoryCatalogPhoto,
  getPublicMarketplaceFactoryCatalogPage,
  getPublicMarketplaceFactoryProfile,
  getPublicMarketplaceOrder,
  getMarketplaceAccountProfile,
  listMarketplaceInquiries,
  listMarketplaceListings,
  listMarketplaceRequirements,
  listMarketplaceServiceModules,
  listMarketplaceFactoryCatalogItems,
  saveMarketplaceFactoryCapacityEntry,
  setMarketplaceServiceModuleEnabled,
  submitDirectMarketplacePurchaseOrder,
  updateMarketplaceFactoryCatalogItem,
} from "./marketplace-service";

describe("Marketplace service", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  beforeEach(() => {
    vi.resetAllMocks();
    mocks.requireOrganizationContext.mockResolvedValue({
      id: "org_internal_1",
      marketplaceAccountId: "org-public-1",
      membershipId: "membership_1",
      role: "OWNER",
    });
    mocks.requireOrganizationPermission.mockResolvedValue({ role: "OWNER" });
    mocks.withTenantContext.mockImplementation(async (_prisma, _orgId, _actorId, _source, _requestId, callback) =>
      callback(mocks.tx),
    );
    mocks.withMarketplaceAccessContext.mockImplementation(async (_prisma, _actorId, callback) =>
      callback(mocks.tx),
    );
    mocks.withMarketplaceAccountContext.mockImplementation(async (_prisma, _accountId, _actorId, callback) =>
      callback(mocks.tx),
    );
    mocks.withOrganizationMarketplaceContext.mockImplementation(async (_prisma, _organizationId, _actorId, callback) =>
      callback(mocks.tx),
    );
    mocks.withTenantMarketplaceContext.mockImplementation(async (_prisma, _orgId, _actorId, callback) =>
      callback(mocks.tx),
    );
    mocks.withPublicMarketplaceReadContext.mockImplementation(async (_prisma, callback) =>
      callback(mocks.tx),
    );
    mocks.tx.organization.findFirst.mockResolvedValue({
      id: "org_internal_1",
      organization_name: "TEST TEXTILES",
    });
    mocks.tx.marketplaceListing.create.mockResolvedValue({
      id: "listing_1",
      category: "RAW_MATERIAL",
      provider_type: "RAW_MATERIAL_SUPPLIER",
    });
    mocks.tx.auditEvent.create.mockResolvedValue({});
    mocks.tx.marketplaceListing.findMany.mockResolvedValue([]);
    mocks.tx.marketplaceFactoryCatalogItem.groupBy.mockResolvedValue([]);
    mocks.tx.marketplaceAccountMember.findFirst.mockResolvedValue({
      account: {
        id: "org-public-1",
        display_name: "TEST TEXTILES",
        is_active: true,
        is_verified: true,
        organization_id: "org_internal_1",
      },
    });
    mocks.tx.marketplaceAccountServiceModule.findFirst.mockResolvedValue({ id: "module_activation_1" });
    mocks.tx.marketplaceAccount.findFirst.mockResolvedValue({
      id: "org-public-1",
      display_name: "TEST TEXTILES",
      company_profile: null,
      certifications_text: null,
      specialized_in_text: null,
      total_manpower: null,
      skilled_manpower: null,
      production_lines: null,
    });
  });

  it("writes normalized listing data to the authorized internal organization and audits it", async () => {
    await createMarketplaceListing("user_1", {
      marketplaceAccountId: "org-public-1",
      moduleKey: "CAD_PATTERN",
      providerType: "RAW_MATERIAL_SUPPLIER",
      category: "RAW_MATERIAL",
      title: "Cotton fabric",
      description: "Soft cotton fabric, ready for sampling.",
      minimumOrderQuantity: "25.5",
      unit: "metre",
      price: "14.25",
      currency: "inr",
      locationCity: "Surat",
    });

    const createCall = mocks.tx.marketplaceListing.create.mock.calls[0][0];
    expect(createCall.data).toMatchObject({
      marketplace_account_id: "org-public-1",
      created_by_user_id: "user_1",
      provider_type: "RAW_MATERIAL_SUPPLIER",
      category: "RAW_MATERIAL",
      title: "COTTON FABRIC",
      description: "SOFT COTTON FABRIC, READY FOR SAMPLING.",
      unit: "METRE",
      currency: "INR",
      location_city: "SURAT",
    });
    expect(createCall.data.minimum_order_quantity.toString()).toBe("25.5");
    expect(createCall.data.price.toString()).toBe("14.25");
    expect(mocks.tx.marketplaceAuditEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        marketplace_account_id: "org-public-1",
        user_id: "user_1",
        action: "LISTING_PUBLISHED",
      }),
    });
  });

  it("rejects malformed or negative quantities before authorization or persistence", async () => {
    await expect(createMarketplaceListing("user_1", {
      marketplaceAccountId: "org-public-1",
      moduleKey: "BULK_FACTORY",
      providerType: "FACTORY",
      category: "FACTORY_CAPACITY",
      title: "Cut and sew",
      description: "Production capacity available.",
      minimumOrderQuantity: "-1",
      unit: "PCS",
    })).rejects.toThrow("Minimum order quantity must be a positive number");

    expect(mocks.requireOrganizationContext).not.toHaveBeenCalled();
    expect(mocks.tx.marketplaceListing.create).not.toHaveBeenCalled();
  });

  it("groups factory listings internally without exposing account IDs or private fields", async () => {
    mocks.tx.marketplaceRequirement.findMany.mockResolvedValue([]);
    mocks.tx.marketplaceListing.findMany
      .mockResolvedValueOnce([
        {
          id: "listing_public_1",
          provider_type: "FACTORY",
          category: "FACTORY_CAPACITY",
          title: "CUT AND SEW",
          description: "APPAREL PRODUCTION",
          brand_name: null,
          specifications: "KNITS",
          minimum_order_quantity: new Prisma.Decimal("100"),
          unit: "PCS",
          capacity_month: "2026-12",
          capacity_quantity: new Prisma.Decimal("5000"),
          price: new Prisma.Decimal("3.25"),
          currency: "INR",
          location_city: null,
          location_state: null,
          location_country: null,
          created_at: new Date("2026-11-28T00:00:00.000Z"),
          account: {
            id: "account_internal_1",
            display_name: "VERIFIED FACTORY",
            city: "TIRUPUR",
            state: "TN",
            country: "IN",
            company_profile: "APPAREL MANUFACTURING",
            certifications_text: "GOTS",
            specialized_in_text: "KNITS",
            total_manpower: 40,
            skilled_manpower: 30,
            production_lines: 4,
            is_verified: true,
          },
        },
        {
          id: "listing_public_2",
          provider_type: "FACTORY",
          category: "FACTORY_CAPACITY",
          title: "KNITWEAR PRODUCTION",
          description: "KNITWEAR",
          brand_name: null,
          specifications: null,
          minimum_order_quantity: null,
          unit: "PCS",
          capacity_month: null,
          capacity_quantity: null,
          price: null,
          currency: "INR",
          location_city: null,
          location_state: null,
          location_country: null,
          created_at: new Date("2026-11-27T00:00:00.000Z"),
          account: {
            id: "account_internal_1",
            display_name: "VERIFIED FACTORY",
            city: "TIRUPUR",
            state: "TN",
            country: "IN",
            company_profile: "APPAREL MANUFACTURING",
            certifications_text: "GOTS",
            specialized_in_text: "KNITS",
            total_manpower: 40,
            skilled_manpower: 30,
            production_lines: 4,
            is_verified: true,
          },
        },
        {
          id: "listing_public_3",
          provider_type: "FACTORY",
          category: "FACTORY_CAPACITY",
          title: "CUT AND SEW",
          description: "APPAREL PRODUCTION",
          brand_name: null,
          specifications: "KNITS",
          minimum_order_quantity: null,
          unit: "PCS",
          capacity_month: null,
          capacity_quantity: null,
          price: null,
          currency: "INR",
          location_city: null,
          location_state: null,
          location_country: null,
          created_at: new Date("2026-11-26T00:00:00.000Z"),
          account: {
            id: "account_internal_2",
            display_name: "VERIFIED FACTORY",
            city: "TIRUPUR",
            state: "TN",
            country: "IN",
            company_profile: "APPAREL MANUFACTURING",
            certifications_text: "GOTS",
            specialized_in_text: "KNITS",
            total_manpower: 40,
            skilled_manpower: 30,
            production_lines: 4,
            is_verified: true,
          },
        },
      ])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);
    mocks.tx.marketplaceFactoryCatalogItem.groupBy.mockResolvedValue([
      { marketplace_account_id: "account_internal_1", category: "WE" },
      { marketplace_account_id: "account_internal_2", category: "KNIT" },
    ]);

    const feed = await getPublicMarketplaceFeed();

    expect(mocks.withPublicMarketplaceReadContext).toHaveBeenCalledOnce();
    expect(feed.factories).toHaveLength(2);
    expect(feed.factories[0]).toMatchObject({
      id: "listing_public_1",
      capacityQuantity: null,
      price: null,
      city: "TIRUPUR",
      account: {
        displayName: "VERIFIED FACTORY",
        certifications: "GOTS",
        productionLines: 4,
      },
      factoryListings: [
        { id: "listing_public_1", capacityQuantity: "5000" },
        { id: "listing_public_2", capacityQuantity: null },
      ],
      factoryProductCategories: ["WE"],
    });
    expect(feed.factories[1].factoryProductCategories).toEqual(["KNIT"]);
    expect(feed.factories[0]).not.toHaveProperty("marketplaceAccountId");
    expect(feed.factories[0]).not.toHaveProperty("serverAccountId");
    expect(JSON.stringify(feed.factories)).not.toContain("account_internal_");
    expect(mocks.tx.marketplaceFactoryCatalogItem.groupBy).toHaveBeenCalledWith({
      by: ["marketplace_account_id", "category"],
      where: { marketplace_account_id: { in: ["account_internal_1", "account_internal_2"] } },
      orderBy: [{ marketplace_account_id: "asc" }, { category: "asc" }],
    });

    for (const [query] of mocks.tx.marketplaceListing.findMany.mock.calls) {
      expect(query.where).toMatchObject({
        status: "PUBLISHED",
        account: { is: { is_active: true, is_verified: true } },
      });
      expect(query.select.account.select).not.toHaveProperty("email");
      expect(query.select.account.select).not.toHaveProperty("mobile_number");
      expect(query.select.account.select).not.toHaveProperty("gst_number");
      expect(query.select).not.toHaveProperty("marketplace_account_id");
    }
  });

  it("persists factory monthly capacity as an organization-owned listing", async () => {
    await createMarketplaceListing("user_1", {
      marketplaceAccountId: "org-public-1",
      moduleKey: "BULK_ORDERS",
      providerType: "FACTORY",
      category: "FACTORY_CAPACITY",
      title: "December production capacity",
      description: "Cut and sew capacity available.",
      capacityMonth: "2026-12",
      capacityQuantity: "5000",
      unit: "pcs",
      currency: "inr",
    });
    expect(mocks.tx.marketplaceListing.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        provider_type: "FACTORY",
        category: "FACTORY_CAPACITY",
        title: "DECEMBER PRODUCTION CAPACITY",
        capacity_month: "2026-12",
        unit: "PCS",
        currency: "INR",
      }),
    }));
  });

  it("returns an active verified factory profile with Decimal capacity safely serialized", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-15T12:00:00.000Z"));
    mocks.tx.marketplaceListing.findFirst.mockResolvedValue({
      id: "listing_public_1",
      marketplace_account_id: "account_internal_1",
    });
    mocks.tx.marketplaceAccount.findFirst.mockResolvedValue({
      display_name: "VERIFIED FACTORY",
      city: "TIRUPUR",
      state: "TN",
      country: "INDIA",
      company_profile: "APPAREL MANUFACTURING",
      certifications_text: "GOTS, ISO",
      specialized_in_text: "KNITS",
      total_manpower: 40,
      skilled_manpower: 30,
      production_lines: 4,
      is_verified: true,
    });
    mocks.tx.marketplaceListing.findMany.mockResolvedValue([{
      id: "listing_public_1",
      title: "CUT AND SEW",
      description: "APPAREL PRODUCTION",
      category: "FACTORY_CAPACITY",
      specifications: "KNITS",
      minimum_order_quantity: new Prisma.Decimal("100"),
      unit: "PCS",
      capacity_month: "2026-12",
      capacity_quantity: new Prisma.Decimal("5000"),
      location_city: null,
      location_state: null,
      location_country: null,
    }]);
    mocks.tx.marketplaceFactoryCapacityEntry.findMany.mockResolvedValue([{
      capacity_month: new Date("2026-12-01T00:00:00.000Z"),
      total_capacity: new Prisma.Decimal("1000"),
      booked_capacity: new Prisma.Decimal("250"),
      unit: "PCS",
    }]);
    mocks.tx.marketplaceFactoryCatalogItem.findMany.mockResolvedValue([{
      id: "catalog_item_1",
      category: "WOVEN",
      subcategory: "JACKETS",
      gender: "UNISEX",
      style_name: "FIELD JACKET",
      photo_content_type: "image/webp",
    }]);

    const profile = await getPublicMarketplaceFactoryProfile("listing_public_1");

    expect(profile).toMatchObject({
      id: "listing_public_1",
      account: { displayName: "VERIFIED FACTORY", isVerified: true },
      capacity: expect.arrayContaining([{
        month: "2026-12",
        totalCapacity: "1000",
        bookedCapacity: "250",
        availableCapacity: "750",
        unit: "PCS",
        source: "LEDGER",
      }]),
      catalog: [{ category: "WOVEN", subcategory: "JACKETS", gender: "UNISEX", styleName: "FIELD JACKET", hasPhoto: true }],
    });
    expect(profile?.capacity).toHaveLength(6);
    expect(JSON.stringify(profile)).not.toContain("account_internal_1");
    expect(mocks.tx.marketplaceListing.findFirst.mock.calls[0][0].where).toMatchObject({
      id: "listing_public_1",
      status: "PUBLISHED",
      account: { is: { is_active: true, is_verified: true } },
    });
    expect(mocks.tx.marketplaceAccount.findFirst.mock.calls[0][0].select).not.toHaveProperty("email");
    expect(mocks.tx.marketplaceAccount.findFirst.mock.calls[0][0].select).not.toHaveProperty("gst_number");
    expect(mocks.tx.marketplaceFactoryCatalogItem.findMany.mock.calls[0][0].select).not.toHaveProperty("photo_data");
  });

  it("pages through a verified factory's public catalog without exposing photo data", async () => {
    mocks.tx.marketplaceListing.findFirst.mockResolvedValue({
      id: "listing_public_1",
      marketplace_account_id: "account_public_1",
      account: { display_name: "VERIFIED FACTORY" },
    });
    mocks.tx.marketplaceFactoryCatalogItem.findMany.mockResolvedValue(
      Array.from({ length: 25 }, (_, index) => ({
        id: `catalog_${index + 1}`,
        category: "WOVEN",
        subcategory: "JACKETS",
        gender: "UNISEX",
        style_name: `STYLE ${index + 1}`,
      })),
    );

    const page = await getPublicMarketplaceFactoryCatalogPage("listing_public_1");

    expect(page).toMatchObject({
      factoryName: "VERIFIED FACTORY",
      hasMore: true,
      nextCursor: "catalog_24",
    });
    expect(page?.items).toHaveLength(24);
    expect(mocks.tx.marketplaceListing.findFirst.mock.calls[0][0].where).toMatchObject({
      id: "listing_public_1",
      status: "PUBLISHED",
      account: { is: { is_active: true, is_verified: true } },
    });
    expect(mocks.tx.marketplaceFactoryCatalogItem.findMany.mock.calls[0][0]).toMatchObject({
      where: { marketplace_account_id: "account_public_1" },
      take: 25,
    });
    expect(mocks.tx.marketplaceFactoryCatalogItem.findMany.mock.calls[0][0].select).not.toHaveProperty("photo_data");
  });

  it("rejects a catalog cursor that does not belong to the verified factory", async () => {
    mocks.tx.marketplaceListing.findFirst.mockResolvedValue({
      id: "listing_public_1",
      marketplace_account_id: "account_public_1",
      account: { display_name: "VERIFIED FACTORY" },
    });
    mocks.tx.marketplaceFactoryCatalogItem.findFirst.mockResolvedValue(null);

    const page = await getPublicMarketplaceFactoryCatalogPage("listing_public_1", "other_account_item");

    expect(page).toBeNull();
    expect(mocks.tx.marketplaceFactoryCatalogItem.findFirst.mock.calls[0][0].where).toEqual({
      id: "other_account_item",
      marketplace_account_id: "account_public_1",
    });
    expect(mocks.tx.marketplaceFactoryCatalogItem.findMany).not.toHaveBeenCalled();
  });

  it("serves a catalog photo only for an item owned by a published verified factory", async () => {
    const photoBytes = Uint8Array.from([0x89, 0x50, 0x4e, 0x47]);
    mocks.tx.marketplaceListing.findFirst.mockResolvedValue({
      marketplace_account_id: "account_public_1",
    });
    mocks.tx.marketplaceFactoryCatalogItem.findFirst.mockResolvedValue({
      photo_data: photoBytes,
      photo_content_type: "image/png",
    });

    await expect(getPublicMarketplaceFactoryCatalogPhoto("listing_public_1", "catalog_item_1"))
      .resolves.toEqual({ bytes: photoBytes, contentType: "image/png" });

    expect(mocks.tx.marketplaceListing.findFirst.mock.calls[0][0].where).toMatchObject({
      id: "listing_public_1",
      status: "PUBLISHED",
      account: { is: { is_active: true, is_verified: true } },
    });
    expect(mocks.tx.marketplaceFactoryCatalogItem.findFirst).toHaveBeenCalledWith({
      where: {
        id: "catalog_item_1",
        marketplace_account_id: "account_public_1",
      },
      select: { photo_data: true, photo_content_type: true },
    });
  });

  it("does not return photos for unpublished factories or missing catalog photos", async () => {
    mocks.tx.marketplaceListing.findFirst.mockResolvedValue(null);

    await expect(getPublicMarketplaceFactoryCatalogPhoto("listing_private_1", "catalog_item_1"))
      .resolves.toBeNull();
    expect(mocks.tx.marketplaceFactoryCatalogItem.findFirst).not.toHaveBeenCalled();

    mocks.tx.marketplaceListing.findFirst.mockResolvedValue({
      marketplace_account_id: "account_public_1",
    });
    mocks.tx.marketplaceFactoryCatalogItem.findFirst.mockResolvedValue({
      photo_data: null,
      photo_content_type: null,
    });

    await expect(getPublicMarketplaceFactoryCatalogPhoto("listing_public_1", "catalog_item_1"))
      .resolves.toBeNull();
  });

  it("serves only published brand listings or open requirements as public order detail", async () => {
    mocks.tx.marketplaceListing.findFirst.mockResolvedValue({
      id: "brand_listing_public_1",
      provider_type: "BRAND",
      category: "FINISHED_GOODS",
      title: "SUMMER KNIT ORDER",
      description: "APPAREL PRODUCTION",
      brand_name: "BRAND A",
      specifications: "COTTON JERSEY",
      minimum_order_quantity: new Prisma.Decimal("1000"),
      unit: "PCS",
      price: new Prisma.Decimal("4.25"),
      currency: "INR",
      location_city: "TIRUPUR",
      location_state: null,
      location_country: "INDIA",
      created_at: new Date("2026-11-28T00:00:00.000Z"),
      account: {
        display_name: "VERIFIED BRAND",
        city: null,
        state: null,
        country: null,
        company_profile: null,
        certifications_text: null,
        specialized_in_text: null,
        is_verified: true,
      },
    });
    mocks.tx.marketplaceRequirement.findFirst.mockResolvedValue(null);

    const order = await getPublicMarketplaceOrder("brand_listing_public_1");

    expect(order).toMatchObject({
      id: "brand_listing_public_1",
      targetType: "LISTING",
      title: "SUMMER KNIT ORDER",
      minimumOrderQuantity: "1000",
      price: "4.25",
      targetDate: null,
    });
    expect(mocks.tx.marketplaceListing.findFirst.mock.calls[0][0].where).toMatchObject({
      status: "PUBLISHED",
      provider_type: "BRAND",
      account: { is: { is_active: true, is_verified: true } },
    });
    expect(mocks.tx.marketplaceRequirement.findFirst.mock.calls[0][0].where).toMatchObject({
      status: "OPEN",
      account: { is: { is_active: true, is_verified: true } },
    });
  });

  it("returns profile fields only after authorizing the public organization ID", async () => {
    mocks.tx.organization.findFirst.mockResolvedValue({
      organization_name: "TEST TEXTILES",
      organization_email: "INFO@TEST.TEXTILES",
      mobile_number: "5550100",
      gst_number: "GST-001",
      address_line_1: "1 FACTORY ROAD",
      address_line_2: null,
      city: "SURAT",
      state: "GUJARAT",
      country: "INDIA",
      pin_code: "395001",
    });
    mocks.tx.marketplaceAccount.findFirst.mockResolvedValue({
      id: "org-public-1",
      display_name: "TEST TEXTILES",
      email: "INFO@TEST.TEXTILES",
      mobile_number: "5550100",
      gst_number: "GST-001",
      address_line_1: "1 FACTORY ROAD",
      address_line_2: null,
      city: "SURAT",
      state: "GUJARAT",
      country: "INDIA",
      postal_code: "395001",
      company_profile: null,
      certifications_text: null,
      specialized_in_text: null,
      total_manpower: null,
      skilled_manpower: null,
      production_lines: null,
    });

    await expect(getMarketplaceAccountProfile("user_1", "org-public-1")).resolves.toMatchObject({
      displayName: "TEST TEXTILES",
      accountEmail: "INFO@TEST.TEXTILES",
      mobileNumber: "5550100",
      gstNumber: "GST-001",
      addressLine1: "1 FACTORY ROAD",
      addressLine2: null,
      city: "SURAT",
      state: "GUJARAT",
      country: "INDIA",
      pinCode: "395001",
    });

    expect(mocks.tx.organization.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: {
      id: "org_internal_1",
      is_active: true,
      },
    }));
  });

  it("does not read profile details when Marketplace organization authorization fails", async () => {
    mocks.tx.marketplaceAccountMember.findFirst.mockResolvedValue(null);

    await expect(getMarketplaceAccountProfile("user_1", "org-public-1"))
      .rejects.toThrow("Only active Marketplace accounts");
    expect(mocks.tx.organization.findFirst).not.toHaveBeenCalled();
  });

  it("limits public discovery to approved published records and bounded results", async () => {
    await listMarketplaceListings("user_1", { category: "RAW_MATERIAL" });

    expect(mocks.withMarketplaceAccessContext).toHaveBeenCalledWith(
      mocks.prisma,
      "user_1",
      expect.any(Function),
    );
    expect(mocks.tx.marketplaceListing.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        status: "PUBLISHED",
        category: "RAW_MATERIAL",
        account: {
          is: {
            is_active: true,
            is_verified: true,
          },
        },
      }),
      take: 24,
    }));
  });

  it("filters factory and brand listings for the marketplace header switch", async () => {
    await listMarketplaceListings("user_1", { providerType: "FACTORY", moduleKey: "BULK_FACTORY" });

    expect(mocks.tx.marketplaceListing.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        provider_type: "FACTORY",
        status: "PUBLISHED",
        module_key: "BULK_FACTORY",
      }),
      take: 24,
    }));
  });

  it("filters owned requirements by the selected Marketplace module", async () => {
    await listMarketplaceRequirements("user_1", { moduleKey: "SAMPLE_ORDERS" });

    expect(mocks.tx.marketplaceRequirement.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ module_key: "SAMPLE_ORDERS" }),
    }));
  });

  it("rejects module writes when the Marketplace module is disabled", async () => {
    mocks.tx.marketplaceAccountServiceModule.findFirst.mockResolvedValue(null);

    await expect(createMarketplaceListing("user_1", {
      marketplaceAccountId: "org-public-1",
      moduleKey: "SAMPLE_ORDERS",
      providerType: "BRAND",
      category: "FINISHED_GOODS",
      title: "Sample order",
      description: "A sample order for review.",
      minimumOrderQuantity: "1",
      unit: "PCS",
      currency: "INR",
    })).rejects.toThrow("Activate this Marketplace master module");

    expect(mocks.tx.marketplaceListing.create).not.toHaveBeenCalled();
  });

  it("returns saved module state only for a managed Marketplace account", async () => {
    mocks.tx.marketplaceAccountMember.findFirst.mockResolvedValue({
      account: {
        id: "account_1",
        display_name: "ACCOUNT",
        is_active: true,
        is_verified: true,
        organization_id: null,
      },
    });
    mocks.tx.marketplaceAccountServiceModule.findMany.mockResolvedValue([
      { module_key: "BULK_ORDERS", is_enabled: true },
    ]);

    const modules = await listMarketplaceServiceModules("user_1", "account_1");

    expect(modules.find((module) => module.key === "BULK_ORDERS")?.isEnabled).toBe(true);
    expect(modules.filter((module) => module.isEnabled)).toHaveLength(1);
    expect(mocks.tx.marketplaceAccountServiceModule.findMany).toHaveBeenCalledWith({
      where: { marketplace_account_id: "account_1" },
      select: { module_key: true, is_enabled: true },
    });
  });

  it("persists module activation and writes an audit event atomically", async () => {
    mocks.tx.marketplaceAccountMember.findFirst.mockResolvedValue({
      account: {
        id: "account_1",
        display_name: "ACCOUNT",
        is_active: true,
        is_verified: true,
        organization_id: null,
      },
    });
    mocks.tx.marketplaceAccountServiceModule.findUnique.mockResolvedValue(null);
    mocks.tx.marketplaceAccountServiceModule.create.mockResolvedValue({ id: "module_1" });

    const result = await setMarketplaceServiceModuleEnabled("user_1", {
      marketplaceAccountId: "account_1",
      moduleKey: "BULK_ORDERS",
      isEnabled: true,
    });

    expect(result).toEqual({ moduleKey: "BULK_ORDERS", isEnabled: true });
    expect(mocks.tx.marketplaceAccountServiceModule.create).toHaveBeenCalledWith({
      data: {
        marketplace_account_id: "account_1",
        module_key: "BULK_ORDERS",
        is_enabled: true,
      },
      select: { id: true },
    });
    expect(mocks.tx.marketplaceAuditEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        marketplace_account_id: "account_1",
        user_id: "user_1",
        action: "SERVICE_MODULE_ACTIVATED",
        entity_type: "MarketplaceAccountServiceModule",
        entity_id: "module_1",
        details: {
          moduleKey: "BULK_ORDERS",
          beforeEnabled: false,
          afterEnabled: true,
        },
      }),
    });
  });

  it("rejects module activation when the user is not an account manager", async () => {
    mocks.tx.marketplaceAccountMember.findFirst.mockResolvedValue(null);

    await expect(setMarketplaceServiceModuleEnabled("user_1", {
      marketplaceAccountId: "account_1",
      moduleKey: "BULK_ORDERS",
      isEnabled: true,
    })).rejects.toThrow("Only active Marketplace accounts can manage Marketplace records.");

    expect(mocks.tx.marketplaceAccountServiceModule.create).not.toHaveBeenCalled();
    expect(mocks.tx.marketplaceAuditEvent.create).not.toHaveBeenCalled();
  });

  it("rejects unknown module keys before database writes", async () => {
    await expect(setMarketplaceServiceModuleEnabled("user_1", {
      marketplaceAccountId: "account_1",
      moduleKey: "UNKNOWN_MODULE",
      isEnabled: true,
    })).rejects.toThrow("Choose a valid Marketplace service module.");

    expect(mocks.tx.marketplaceAccountServiceModule.create).not.toHaveBeenCalled();
  });

  it("creates an audited factory catalog item with validated image bytes and tenant ownership", async () => {
    const gif = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
    mocks.tx.marketplaceFactoryCatalogItem.create.mockResolvedValue({
      id: "catalog_item_1",
      category: "TOPS",
      subcategory: "T-SHIRTS",
      gender: "WOMEN",
      style_name: "BASIC TEE",
    });

    await createMarketplaceFactoryCatalogItem("user_1", {
      marketplaceAccountId: "org-public-1",
      moduleKey: "BULK_ORDERS",
      category: "tops",
      subcategory: "t-shirts",
      gender: "WOMEN",
      styleName: "Basic tee",
      photoBytes: gif,
    });

    const createCall = mocks.tx.marketplaceFactoryCatalogItem.create.mock.calls[0][0];
    expect(createCall.data).toMatchObject({
      marketplace_account_id: "org-public-1",
      created_by_user_id: "user_1",
      category: "TOPS",
      subcategory: "T-SHIRTS",
      gender: "WOMEN",
      style_name: "BASIC TEE",
      photo_content_type: "image/gif",
    });
    expect(Buffer.from(createCall.data.photo_data).equals(gif)).toBe(true);
    expect(mocks.tx.marketplaceAuditEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        marketplace_account_id: "org-public-1",
        user_id: "user_1",
        action: "FACTORY_CATALOG_ITEM_CREATED",
        entity_id: "catalog_item_1",
      }),
    });
  });

  it("rejects unsupported image content and gender before writing a catalog item", async () => {
    await expect(createMarketplaceFactoryCatalogItem("user_1", {
      marketplaceAccountId: "org-public-1",
      moduleKey: "BULK_ORDERS",
      category: "TOPS",
      subcategory: "T-SHIRTS",
      gender: "ANY",
      styleName: "Basic tee",
      photoBytes: new Uint8Array([0x3c, 0x73, 0x76, 0x67]),
    })).rejects.toThrow("Choose a valid gender.");

    await expect(createMarketplaceFactoryCatalogItem("user_1", {
      marketplaceAccountId: "org-public-1",
      moduleKey: "BULK_ORDERS",
      category: "TOPS",
      subcategory: "T-SHIRTS",
      gender: "WOMEN",
      styleName: "Basic tee",
      photoBytes: new Uint8Array([0x3c, 0x73, 0x76, 0x67]),
    })).rejects.toThrow("Use a valid JPEG, PNG, GIF, or WebP product photo.");

    await expect(createMarketplaceFactoryCatalogItem("user_1", {
      marketplaceAccountId: "org-public-1",
      moduleKey: "BULK_ORDERS",
      category: "TOPS",
      subcategory: "T-SHIRTS",
      gender: "WOMEN",
      styleName: "Basic tee",
      photoBytes: Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    })).rejects.toThrow("Use a valid JPEG, PNG, GIF, or WebP product photo.");

    expect(mocks.tx.marketplaceFactoryCatalogItem.create).not.toHaveBeenCalled();
    expect(mocks.tx.marketplaceAuditEvent.create).not.toHaveBeenCalled();
  });

  it("lists factory catalog items only under the authorized internal organization", async () => {
    mocks.tx.marketplaceFactoryCatalogItem.findMany.mockResolvedValue([]);

    await listMarketplaceFactoryCatalogItems("user_1", "org-public-1", "BULK_ORDERS");

    expect(mocks.tx.marketplaceFactoryCatalogItem.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { marketplace_account_id: "org-public-1", module_key: "BULK_ORDERS" },
      take: 50,
    }));
  });

  it("updates and deletes catalog items with tenant-scoped filters and audit events", async () => {
    mocks.tx.marketplaceFactoryCatalogItem.findFirst.mockResolvedValue({
      id: "catalog_item_1",
      category: "TOPS",
      subcategory: "T-SHIRTS",
      gender: "WOMEN",
      style_name: "BASIC TEE",
    });

    mocks.tx.marketplaceFactoryCatalogItem.updateMany.mockResolvedValue({ count: 1 });
    mocks.tx.marketplaceFactoryCatalogItem.deleteMany.mockResolvedValue({ count: 1 });

    await updateMarketplaceFactoryCatalogItem("user_1", {
      marketplaceAccountId: "org-public-1",
      moduleKey: "BULK_ORDERS",
      itemId: "catalog_item_1",
      category: "TOPS",
      subcategory: "POLOS",
      gender: "WOMEN",
      styleName: "PIQUE POLO",
    });
    await deleteMarketplaceFactoryCatalogItem("user_1", "org-public-1", "catalog_item_1", "BULK_ORDERS");

    expect(mocks.tx.marketplaceFactoryCatalogItem.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: "catalog_item_1", marketplace_account_id: "org-public-1", module_key: "BULK_ORDERS" },
    }));
    expect(mocks.tx.marketplaceFactoryCatalogItem.deleteMany).toHaveBeenCalledWith({
      where: { id: "catalog_item_1", marketplace_account_id: "org-public-1", module_key: "BULK_ORDERS" },
    });
    expect(mocks.tx.marketplaceAuditEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ action: "FACTORY_CATALOG_ITEM_UPDATED" }),
    });
    expect(mocks.tx.marketplaceAuditEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ action: "FACTORY_CATALOG_ITEM_DELETED" }),
    });
  });

  it("calculates available monthly factory capacity exactly and persists total and booked values", async () => {
    mocks.tx.marketplaceFactoryCapacityEntry.create.mockResolvedValue({ id: "capacity_1" });

    await saveMarketplaceFactoryCapacityEntry("user_1", {
      marketplaceAccountId: "org-public-1",
      moduleKey: "BULK_ORDERS",
      capacityMonth: "2026-12",
      totalCapacity: "1000",
      bookedCapacity: "325.125",
      unit: "pieces",
    });

    expect(mocks.tx.marketplaceFactoryCapacityEntry.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        marketplace_account_id: "org-public-1",
        total_capacity: new Prisma.Decimal("1000"),
        booked_capacity: new Prisma.Decimal("325.125"),
        capacity_quantity: new Prisma.Decimal("674.875"),
        unit: "PIECES",
      }),
    });
    expect(mocks.tx.marketplaceAuditEvent.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        details: expect.objectContaining({
          total_capacity: "1000",
          booked_capacity: "325.125",
          available_capacity: "674.875",
        }),
      }),
    }));
  });

  it("rejects booked factory capacity above the monthly total", async () => {
    await expect(saveMarketplaceFactoryCapacityEntry("user_1", {
      marketplaceAccountId: "org-public-1",
      moduleKey: "BULK_ORDERS",
      capacityMonth: "2026-12",
      totalCapacity: "100",
      bookedCapacity: "100.001",
      unit: "pieces",
    })).rejects.toThrow("Already booked capacity cannot exceed total capacity.");

    expect(mocks.tx.marketplaceFactoryCapacityEntry.create).not.toHaveBeenCalled();
    expect(mocks.tx.marketplaceFactoryCapacityEntry.updateMany).not.toHaveBeenCalled();
  });

  it("checks the target and creates the inquiry in one tenant-scoped Marketplace transaction", async () => {
    mocks.tx.marketplaceListing.findFirst.mockResolvedValue({
      id: "listing_2",
      marketplace_account_id: "supplier-account-1",
      module_key: "BULK_FACTORY",
      organization_id: "org_internal_2",
      title: "Cotton fabric",
      category: "RAW_MATERIAL",
      account: { display_name: "SUPPLIER" },
    });
    mocks.tx.marketplaceInquiry.create.mockResolvedValue({
      id: "inquiry_1",
      target_title: "Cotton fabric",
    });

    await createMarketplaceInquiry("user_1", {
      marketplaceAccountId: "org-public-1",
      targetType: "LISTING",
      targetId: "listing_2",
      message: "Please share your current availability.",
    });

    expect(mocks.tx.marketplaceListing.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ id: "listing_2", status: "PUBLISHED" }),
    }));
    expect(mocks.tx.marketplaceInquiry.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        sender_account_id: "org-public-1",
        recipient_account_id: "supplier-account-1",
        listing_id: "listing_2",
      }),
    }));
    expect(mocks.tx.marketplaceAuditEvent.create).toHaveBeenCalled();
  });

  it("does not create an inquiry when the target is no longer available", async () => {
    mocks.tx.marketplaceListing.findFirst.mockResolvedValue(null);

    await expect(createMarketplaceInquiry("user_1", {
      marketplaceAccountId: "org-public-1",
      targetType: "LISTING",
      targetId: "listing_2",
      message: "Please share your current availability.",
    })).rejects.toThrow("This Marketplace record is no longer open for inquiries.");

    expect(mocks.tx.marketplaceInquiry.create).not.toHaveBeenCalled();
    expect(mocks.tx.marketplaceAuditEvent.create).not.toHaveBeenCalled();
  });

  it("lists inquiries only for the authorized account and marks received requests", async () => {
    mocks.tx.marketplaceInquiry.findMany.mockResolvedValue([{
      id: "inquiry_1",
      listing_id: "listing_2",
      requirement_id: null,
      target_title: "Cut and sew",
      target_category: "FACTORY_CAPACITY",
      sender_account_name: "BUYER",
      recipient_account_name: "TEST TEXTILES",
      message: "CAPACITY BLOCK REQUEST",
      response_message: null,
      responded_at: null,
      status: "OPEN",
      created_at: new Date("2026-11-01T00:00:00.000Z"),
      sender_account_id: "buyer-account",
    }]);

    const inquiries = await listMarketplaceInquiries("user_1", "org-public-1");

    expect(mocks.tx.marketplaceInquiry.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        OR: [
          { sender_account_id: "org-public-1" },
          { recipient_account_id: "org-public-1" },
        ],
      },
    }));
    expect(inquiries).toHaveLength(1);
    expect(inquiries[0]).toMatchObject({
      id: "inquiry_1",
      target_title: "Cut and sew",
      direction: "RECEIVED",
    });
  });

  it("returns six upcoming full months and marks months without capacity as unlisted", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-15T12:00:00.000Z"));
    mocks.tx.marketplaceListing.findFirst.mockResolvedValue({
      id: "listing_1",
      marketplace_account_id: "factory-account",
    });
    mocks.tx.marketplaceAccount.findFirst.mockResolvedValue({
      id: "factory-account",
      display_name: "TEST FACTORY",
      city: null,
      state: null,
      country: null,
      company_profile: null,
      certifications_text: null,
      specialized_in_text: null,
      total_manpower: null,
      skilled_manpower: null,
      production_lines: null,
      is_verified: true,
    });
    mocks.tx.marketplaceListing.findMany.mockResolvedValue([{
      id: "listing_1",
      provider_type: "FACTORY",
      category: "FACTORY_CAPACITY",
      title: "Cut and sew",
      description: "Apparel manufacturing",
      brand_name: null,
      specifications: null,
      minimum_order_quantity: null,
      unit: "PCS",
      capacity_month: "2026-11",
      capacity_quantity: new Prisma.Decimal("500"),
      price: null,
      currency: "INR",
      location_city: null,
      location_state: null,
      location_country: null,
      created_at: new Date("2026-10-01T00:00:00.000Z"),
    }]);
    mocks.tx.marketplaceFactoryCapacityEntry.findMany.mockResolvedValue([]);
    mocks.tx.marketplaceFactoryCatalogItem.findMany.mockResolvedValue([]);

    const profile = await getPublicMarketplaceFactoryProfile("listing_1");

    expect(profile?.capacity.map((entry) => entry.month)).toEqual([
      "2026-11",
      "2026-12",
      "2027-01",
      "2027-02",
      "2027-03",
      "2027-04",
    ]);
    expect(profile?.capacity[0]).toMatchObject({
      totalCapacity: null,
      bookedCapacity: null,
      availableCapacity: "500",
      source: "PUBLISHED_LISTING",
    });
    expect(profile?.capacity.slice(1).every((entry) =>
      entry.totalCapacity === null && entry.bookedCapacity === null && entry.availableCapacity === null
      && entry.source === "UNLISTED")).toBe(true);
    expect(mocks.tx.marketplaceFactoryCapacityEntry.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        capacity_month: {
          gte: new Date("2026-11-01T00:00:00.000Z"),
          lt: new Date("2027-05-01T00:00:00.000Z"),
        },
      }),
    }));
  });

  it("accepts a listing into a tenant-scoped Marketplace acceptance record", async () => {
    mocks.tx.marketplaceListing.findFirst.mockResolvedValue({
      id: "listing_2",
      marketplace_account_id: "supplier-account-1",
      module_key: "BULK_FACTORY",
      title: "PRIVATE LABEL T-SHIRT",
    });
    mocks.tx.marketplaceAcceptance.findFirst.mockResolvedValue(null);
    mocks.tx.marketplaceAcceptance.create.mockResolvedValue({ id: "acceptance_1" });

    await acceptMarketplaceListing("user_1", {
      marketplaceAccountId: "org-public-1",
      listingId: "listing_2",
      quantity: "500",
      unit: "pcs",
      targetDate: "2026-12-31",
      message: "Create this style for our brand.",
    });

    expect(mocks.tx.marketplaceAcceptance.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        listing_id: "listing_2",
        customer_account_id: "org-public-1",
        supplier_account_id: "supplier-account-1",
        created_by_user_id: "user_1",
        unit: "PCS",
        customer_message: "CREATE THIS STYLE FOR OUR BRAND.",
      }),
    }));
    expect(mocks.tx.marketplaceAuditEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        marketplace_account_id: "org-public-1",
        user_id: "user_1",
        action: "LISTING_ACCEPTED",
        entity_type: "MarketplaceAcceptance",
        entity_id: "acceptance_1",
      }),
    });
  });

  it("allows acceptance of a listing owned by the same organization", async () => {
    mocks.tx.marketplaceListing.findFirst.mockResolvedValue({
      id: "listing_own",
      marketplace_account_id: "org-public-1",
      module_key: "BULK_FACTORY",
      title: "OWN LISTING",
    });
    mocks.tx.marketplaceAcceptance.findFirst.mockResolvedValue(null);
    mocks.tx.marketplaceAcceptance.create.mockResolvedValue({ id: "acceptance_own" });

    await acceptMarketplaceListing("user_1", {
      marketplaceAccountId: "org-public-1",
      listingId: "listing_own",
      quantity: "100",
      unit: "pcs",
      message: "Accept for internal testing.",
    });

    expect(mocks.tx.marketplaceAcceptance.create).toHaveBeenCalled();
  });

  it("creates and sends a purchase order directly from a factory quote", async () => {
    mocks.tx.marketplaceSalesConfirmation.findFirst.mockResolvedValue({
      id: "confirmation_1",
      supplier_account_id: "supplier-account-1",
      customer_account_id: "org-public-1",
      quantity: new Prisma.Decimal("500"),
      unit: "PCS",
      price: new Prisma.Decimal("230"),
      currency: "INR",
      delivery_date: null,
      module_key: "BULK_FACTORY",
    });
    mocks.tx.marketplacePurchaseOrder.findUnique.mockResolvedValue(null);
    mocks.tx.marketplacePurchaseOrder.create.mockResolvedValue({
      id: "po_1",
      purchase_order_number: "MPO-123",
    });

    await submitDirectMarketplacePurchaseOrder("user_1", {
      marketplaceAccountId: "org-public-1",
      confirmationId: "confirmation_1",
    });

    expect(mocks.tx.marketplacePurchaseOrder.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        confirmation_id: "confirmation_1",
        customer_account_id: "org-public-1",
        supplier_account_id: "supplier-account-1",
        notes: "Purchase order sent directly from Marketplace.",
      }),
    }));
  });
});
