import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const tx = {
    organization: {
      findFirst: vi.fn(),
      updateMany: vi.fn(),
    },
    marketplaceAccount: {
      findFirst: vi.fn(),
      create: vi.fn(),
      updateMany: vi.fn(),
    },
    marketplaceAccountMember: {
      findFirst: vi.fn(),
      upsert: vi.fn(),
    },
    marketplaceAuditEvent: {
      create: vi.fn(),
    },
  };

  return {
    prisma: {},
    tx,
    withMarketplaceAccessContext: vi.fn(),
    withMarketplaceAccountContext: vi.fn(),
    withTenantMarketplaceContext: vi.fn(),
    requireOrganizationPermission: vi.fn(),
  };
});

vi.mock("@/lib/database/prisma-client", () => ({ prisma: mocks.prisma }));
vi.mock("@/lib/database/tenant-context", () => ({
  withMarketplaceAccessContext: mocks.withMarketplaceAccessContext,
  withMarketplaceAccountContext: mocks.withMarketplaceAccountContext,
  withTenantMarketplaceContext: mocks.withTenantMarketplaceContext,
}));
vi.mock("@/lib/services/organizations/organization-service", () => ({
  requireOrganizationPermission: mocks.requireOrganizationPermission,
}));

import {
  connectMarketplaceAccountToOrganization,
  getMarketplaceAccountProfile,
  getMarketplaceFactoryProfileForOrganization,
  updateMarketplaceAccountProfile,
  updateMarketplaceAccountProfileForOrganization,
} from "./marketplace-service";

const organizationProfile = {
  organization_name: "TEST TEXTILES",
  organization_email: "INFO@TEST.TEXTILES",
  gst_number: "GST-001",
  mobile_number: "5550100",
  address_line_1: "1 FACTORY ROAD",
  address_line_2: null,
  city: "SURAT",
  state: "GUJARAT",
  country: "INDIA",
  pin_code: "395001",
  approval_status: "APPROVED",
};

function marketplaceMember() {
  return {
    account: {
      id: "marketplace_account_1",
      display_name: "TEST TEXTILES",
      is_active: true,
      is_verified: true,
      organization_id: "org_internal_1",
    },
  };
}

describe("Marketplace profile linked to Workspace organization", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.requireOrganizationPermission.mockResolvedValue({ organization_id: "org_internal_1" });
    mocks.withMarketplaceAccessContext.mockImplementation(async (_prisma, _userId, callback) =>
      callback(mocks.tx),
    );
    mocks.withMarketplaceAccountContext.mockImplementation(async (_prisma, _accountId, _userId, callback) =>
      callback(mocks.tx),
    );
    mocks.withTenantMarketplaceContext.mockImplementation(async (_prisma, _organizationId, _userId, callback) =>
      callback(mocks.tx),
    );
    mocks.tx.organization.findFirst.mockResolvedValue(organizationProfile);
    mocks.tx.marketplaceAccount.findFirst.mockResolvedValue(null);
    mocks.tx.marketplaceAccount.create.mockResolvedValue({
      id: "marketplace_account_1",
      display_name: "TEST TEXTILES",
    });
    mocks.tx.marketplaceAccount.updateMany.mockResolvedValue({ count: 1 });
    mocks.tx.organization.updateMany.mockResolvedValue({ count: 1 });
    mocks.tx.marketplaceAccountMember.upsert.mockResolvedValue({});
    mocks.tx.marketplaceAuditEvent.create.mockResolvedValue({});
  });

  it("reads shared identity fields from the authorized internal organization", async () => {
    mocks.tx.marketplaceAccount.findFirst.mockResolvedValue({
      id: "marketplace_account_1",
      company_profile: "APPAREL FACTORY",
      certifications_text: "ISO 9001",
      specialized_in_text: "KNITWEAR",
      total_manpower: 80,
      skilled_manpower: 45,
      production_lines: 4,
    });

    await expect(getMarketplaceFactoryProfileForOrganization("user_1", "org-public-1")).resolves.toEqual({
      marketplaceAccountId: "marketplace_account_1",
      profile: {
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
        companyProfile: "APPAREL FACTORY",
        certificationsText: "ISO 9001",
        specializedInText: "KNITWEAR",
        totalManpower: 80,
        skilledManpower: 45,
        productionLines: 4,
      },
    });

    expect(mocks.requireOrganizationPermission).toHaveBeenCalledWith(
      "user_1",
      "org-public-1",
      "MANAGE_MARKETPLACE",
    );
    expect(mocks.withTenantMarketplaceContext).toHaveBeenCalledWith(
      mocks.prisma,
      "org_internal_1",
      "user_1",
      expect.any(Function),
    );
    expect(mocks.tx.organization.findFirst.mock.calls[0][0].where).toEqual({
      id: "org_internal_1",
      is_active: true,
    });
  });

  it("uses the linked Workspace profile even when the route has no organization query parameter", async () => {
    mocks.tx.marketplaceAccountMember.findFirst.mockResolvedValue(marketplaceMember());
    mocks.tx.marketplaceAccount.findFirst.mockResolvedValue({
      display_name: "STALE FACTORY NAME",
      email: "stale@example.com",
      mobile_number: "5550999",
      gst_number: "GST-OLD",
      address_line_1: "OLD ADDRESS",
      address_line_2: null,
      city: "OLD CITY",
      state: "OLD STATE",
      country: "OLD COUNTRY",
      postal_code: "OLD PIN",
      company_profile: "APPAREL FACTORY",
      certifications_text: "ISO 9001",
      specialized_in_text: "KNITWEAR",
      total_manpower: 80,
      skilled_manpower: 45,
      production_lines: 4,
    });
    mocks.tx.organization.findFirst.mockResolvedValue({
      ...organizationProfile,
      organization_email: null,
    });

    await expect(getMarketplaceAccountProfile("user_1", "marketplace_account_1")).resolves.toMatchObject({
      displayName: "TEST TEXTILES",
      accountEmail: null,
      mobileNumber: "5550100",
      addressLine1: "1 FACTORY ROAD",
      city: "SURAT",
      pinCode: "395001",
      companyProfile: "APPAREL FACTORY",
    });
  });

  it("creates a linked Marketplace account and grants access only after organization permission", async () => {
    await expect(connectMarketplaceAccountToOrganization("user_1", "org-public-1")).resolves.toEqual({
      marketplaceAccountId: "marketplace_account_1",
      displayName: "TEST TEXTILES",
    });

    expect(mocks.requireOrganizationPermission).toHaveBeenCalledWith(
      "user_1",
      "org-public-1",
      "MANAGE_MARKETPLACE",
    );
    expect(mocks.tx.marketplaceAccount.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        organization_id: "org_internal_1",
        display_name: "TEST TEXTILES",
        email: "INFO@TEST.TEXTILES",
        gst_number: "GST-001",
        is_verified: true,
        created_by_user_id: "user_1",
      }),
      select: { id: true, display_name: true },
    });
    expect(mocks.tx.marketplaceAccountMember.upsert).toHaveBeenCalledWith(expect.objectContaining({
      create: expect.objectContaining({
        marketplace_account_id: "marketplace_account_1",
        workspace_user_id: "user_1",
        can_manage: true,
        is_active: true,
      }),
    }));
    expect(mocks.tx.marketplaceAuditEvent.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ action: "ORGANIZATION_PROFILE_LINKED" }),
    }));
  });

  it("updates organization identity and Marketplace profile fields in the same transaction", async () => {
    await updateMarketplaceAccountProfileForOrganization("user_1", "org-public-1", {
      marketplaceAccountId: "marketplace_account_1",
      section: "FACTORY_DETAILS",
      displayName: "New Factory",
      email: "Factory@Example.com",
      mobileNumber: "5550200",
      companyProfile: "Cut and sew manufacturer",
    });

    expect(mocks.tx.marketplaceAccount.updateMany).toHaveBeenCalledWith({
      where: {
        id: "marketplace_account_1",
        organization_id: "org_internal_1",
        is_active: true,
      },
      data: expect.objectContaining({
        display_name: "NEW FACTORY",
        email: "Factory@Example.com",
        mobile_number: "5550200",
        company_profile: "CUT AND SEW MANUFACTURER",
      }),
    });
    expect(mocks.tx.organization.updateMany).toHaveBeenCalledWith({
      where: { id: "org_internal_1", is_active: true },
      data: {
        organization_name: "NEW FACTORY",
        organization_email: "Factory@Example.com",
        mobile_number: "5550200",
      },
    });
  });

  it("routes profile edits through the organization even when no organization ID is submitted", async () => {
    mocks.tx.marketplaceAccountMember.findFirst.mockResolvedValue(marketplaceMember());
    mocks.tx.organization.findFirst
      .mockResolvedValueOnce({ organization_id: "org-public-1" });

    await updateMarketplaceAccountProfile("user_1", {
      marketplaceAccountId: "marketplace_account_1",
      section: "FACTORY_DETAILS",
      displayName: "New Factory",
    });

    expect(mocks.requireOrganizationPermission).toHaveBeenCalledWith(
      "user_1",
      "org-public-1",
      "MANAGE_MARKETPLACE",
    );
    expect(mocks.tx.organization.updateMany).toHaveBeenCalledWith({
      where: { id: "org_internal_1", is_active: true },
      data: expect.objectContaining({ organization_name: "NEW FACTORY" }),
    });
  });

  it("rejects account IDs not linked to the authorized organization", async () => {
    mocks.tx.marketplaceAccount.updateMany.mockResolvedValue({ count: 0 });

    await expect(updateMarketplaceAccountProfileForOrganization("user_1", "org-public-1", {
      marketplaceAccountId: "other_account",
      section: "FACTORY_DETAILS",
      displayName: "New Factory",
    })).rejects.toThrow("This Marketplace profile is not linked to the selected Workspace organization.");

    expect(mocks.tx.organization.updateMany).not.toHaveBeenCalled();
    expect(mocks.tx.marketplaceAuditEvent.create).not.toHaveBeenCalled();
  });
});
