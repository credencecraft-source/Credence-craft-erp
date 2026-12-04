import {
  MarketplaceAcceptanceStatus,
  MarketplaceCategory,
  MarketplaceInquiryStatus,
  MarketplaceListingStatus,
  MarketplaceProviderType,
  MarketplaceRequirementStatus,
  MarketplaceSalesConfirmationStatus,
  MarketplaceServiceModuleKey,
  Prisma,
} from "@prisma/client";
import { Buffer } from "node:buffer";

import { prisma } from "@/lib/database/prisma-client";
import {
  withMarketplaceAccessContext,
  withMarketplaceAccountContext,
  withTenantMarketplaceContext as withOrganizationMarketplaceContext,
  withPublicMarketplaceReadContext,
} from "@/lib/database/tenant-context";
import {
  requireOrganizationPermission,
} from "@/lib/services/organizations/organization-service";
import { normalizeUppercase } from "@/lib/utilities/text-case";
import {
  isMarketplaceServiceModuleKey,
  MARKETPLACE_SERVICE_MODULES,
} from "./marketplace-service-module-catalog";

const LIST_LIMIT = 24;
const OWNED_LIST_LIMIT = 50;
const MAX_FACTORY_CATALOG_PHOTO_BYTES = 500 * 1024;
const FACTORY_CATALOG_GENDERS = ["MEN", "WOMEN", "BOYS", "GIRLS", "UNISEX"] as const;

function withTenantContext<T>(
  client: typeof prisma,
  marketplaceAccountId: string,
  actorId: string,
  _sourceContext: string,
  _requestId: string | null,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
) {
  return withMarketplaceAccountContext(client, marketplaceAccountId, actorId, fn);
}
function withTenantMarketplaceContext<T>(
  client: typeof prisma,
  marketplaceAccountId: string,
  actorId: string,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
) {
  return withMarketplaceAccountContext(client, marketplaceAccountId, actorId, fn);
}

export class MarketplaceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MarketplaceError";
  }
}

type MarketplaceAccountOption = {
  marketplaceAccountId: string;
  displayName: string;
};

type MarketplaceListFilters = {
  search?: string;
  category?: string;
  providerType?: string;
  sort?: string;
  moduleKey?: MarketplaceServiceModuleKey;
};

function requiredText(value: unknown, label: string, maximumLength: number): string {
  if (typeof value !== "string") {
    throw new MarketplaceError(`${label} is required.`);
  }

  const trimmed = value.trim();
  if (!trimmed) {
    throw new MarketplaceError(`${label} is required.`);
  }
  if (trimmed.length > maximumLength) {
    throw new MarketplaceError(`${label} must be ${maximumLength} characters or fewer.`);
  }

  return normalizeUppercase(trimmed);
}

function requiredIdentifier(value: unknown, label: string, maximumLength: number): string {
  if (typeof value !== "string") {
    throw new MarketplaceError(`${label} is invalid.`);
  }

  const identifier = value.trim();
  if (
    !identifier
    || identifier.length > maximumLength
    || !/^[A-Za-z0-9_-]+$/.test(identifier)
  ) {
    throw new MarketplaceError(`${label} is invalid.`);
  }
  return identifier;
}

function publicMarketplaceAccount(account: {
  display_name: string;
  company_profile: string | null;
  certifications_text: string | null;
  specialized_in_text: string | null;
  total_manpower?: number | null;
  skilled_manpower?: number | null;
  production_lines?: number | null;
  is_verified: boolean;
}) {
  return {
    displayName: account.display_name,
    companyProfile: account.company_profile,
    certifications: account.certifications_text,
    specializations: account.specialized_in_text,
    totalManpower: account.total_manpower ?? null,
    skilledManpower: account.skilled_manpower ?? null,
    productionLines: account.production_lines ?? null,
    isVerified: account.is_verified,
  };
}

function publicMarketplaceListing(listing: {
  id: string;
  provider_type: MarketplaceProviderType;
  category: MarketplaceCategory;
  title: string;
  description: string;
  brand_name: string | null;
  specifications: string | null;
  minimum_order_quantity: Prisma.Decimal | null;
  unit: string | null;
  price: Prisma.Decimal | null;
  currency: string;
  location_city: string | null;
  location_state: string | null;
  location_country: string | null;
  created_at: Date;
  account: {
    display_name: string;
    city: string | null;
    state: string | null;
    country: string | null;
    company_profile: string | null;
    certifications_text: string | null;
    specialized_in_text: string | null;
    total_manpower?: number | null;
    skilled_manpower?: number | null;
    production_lines?: number | null;
    is_verified: boolean;
  };
}) {
  return {
    id: listing.id,
    targetType: "LISTING" as const,
    providerType: listing.provider_type,
    category: listing.category,
    title: listing.title,
    description: listing.description,
    brandName: listing.brand_name,
    specifications: listing.specifications,
    minimumOrderQuantity: listing.minimum_order_quantity?.toString() ?? null,
    unit: listing.unit,
    price: listing.price?.toString() ?? null,
    currency: listing.currency,
    city: listing.location_city ?? listing.account.city,
    state: listing.location_state ?? listing.account.state,
    country: listing.location_country ?? listing.account.country,
    createdAt: listing.created_at.toISOString(),
    targetDate: null,
    account: publicMarketplaceAccount(listing.account),
  };
}

function publicMarketplaceRequirement(requirement: {
  id: string;
  category: MarketplaceCategory;
  title: string;
  description: string;
  required_quantity: Prisma.Decimal | null;
  unit: string | null;
  target_date: Date | null;
  location_city: string | null;
  location_state: string | null;
  location_country: string | null;
  created_at: Date;
  account: {
    display_name: string;
    city: string | null;
    state: string | null;
    country: string | null;
    company_profile: string | null;
    certifications_text: string | null;
    specialized_in_text: string | null;
    total_manpower?: number | null;
    skilled_manpower?: number | null;
    production_lines?: number | null;
    is_verified: boolean;
  };
}) {
  return {
    id: requirement.id,
    targetType: "REQUIREMENT" as const,
    providerType: "BRAND" as const,
    category: requirement.category,
    title: requirement.title,
    description: requirement.description,
    brandName: null,
    specifications: null,
    minimumOrderQuantity: requirement.required_quantity?.toString() ?? null,
    unit: requirement.unit,
    price: null,
    currency: "INR",
    city: requirement.location_city ?? requirement.account.city,
    state: requirement.location_state ?? requirement.account.state,
    country: requirement.location_country ?? requirement.account.country,
    createdAt: requirement.created_at.toISOString(),
    targetDate: requirement.target_date?.toISOString().slice(0, 10) ?? null,
    account: publicMarketplaceAccount(requirement.account),
  };
}

function optionalText(value: unknown, label: string, maximumLength: number): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") {
    throw new MarketplaceError(`${label} is invalid.`);
  }

  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > maximumLength) {
    throw new MarketplaceError(`${label} must be ${maximumLength} characters or fewer.`);
  }

  return normalizeUppercase(trimmed);
}

function enumValue<T extends string>(
  value: unknown,
  values: readonly T[],
  label: string,
): T {
  if (typeof value === "string" && values.includes(value as T)) return value as T;
  throw new MarketplaceError(`Choose a valid ${label.toLowerCase()}.`);
}

function positiveDecimal(
  value: unknown,
  label: string,
  maximumIntegerDigits: number,
  maximumDecimalPlaces: number,
): Prisma.Decimal | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") {
    throw new MarketplaceError(`${label} must be a positive number.`);
  }

  const decimalPattern = new RegExp(
    `^\\d{1,${maximumIntegerDigits}}(?:\\.\\d{1,${maximumDecimalPlaces}})?$`,
  );
  if (!decimalPattern.test(value)) {
    throw new MarketplaceError(`${label} must be a positive number with no more than ${maximumDecimalPlaces} decimal places.`);
  }

  const decimal = new Prisma.Decimal(value);
  if (!decimal.isPositive()) {
    throw new MarketplaceError(`${label} must be greater than zero.`);
  }
  return decimal;
}

function nonNegativeDecimal(
  value: unknown,
  label: string,
  maximumIntegerDigits: number,
  maximumDecimalPlaces: number,
): Prisma.Decimal {
  if (typeof value !== "string") {
    throw new MarketplaceError(`${label} must be a non-negative number.`);
  }

  const decimalPattern = new RegExp(
    `^\\d{1,${maximumIntegerDigits}}(?:\\.\\d{1,${maximumDecimalPlaces}})?$`,
  );
  if (!decimalPattern.test(value)) {
    throw new MarketplaceError(`${label} must be a non-negative number with no more than ${maximumDecimalPlaces} decimal places.`);
  }

  return new Prisma.Decimal(value);
}

function categoryValue(value: unknown) {
  return enumValue(value, Object.values(MarketplaceCategory), "Marketplace category");
}

function searchValue(value: string | undefined) {
  const search = value?.trim() ?? "";
  if (search.length > 100) {
    throw new MarketplaceError("Search text must be 100 characters or fewer.");
  }
  return search ? normalizeUppercase(search) : undefined;
}

function categoryFilter(value: string | undefined) {
  if (!value) return undefined;
  return categoryValue(value);
}

function listingSort(value: string | undefined) {
  if (value === "price-low") return [{ price: "asc" as const }, { created_at: "desc" as const }];
  if (value === "price-high") return [{ price: "desc" as const }, { created_at: "desc" as const }];
  if (value === "minimum-order") return [{ minimum_order_quantity: "asc" as const }, { created_at: "desc" as const }];
  return [{ created_at: "desc" as const }, { id: "desc" as const }];
}

function providerTypeFilter(value: string | undefined) {
  if (!value) return undefined;
  if (value === "FACTORY" || value === "BRAND") {
    return value === "FACTORY"
      ? MarketplaceProviderType.FACTORY
      : MarketplaceProviderType.BRAND;
  }
  throw new MarketplaceError("Choose a valid Marketplace provider type.");
}

function isPngImage(bytes: Buffer) {
  if (
    bytes.length < 45
    || bytes.toString("hex", 0, 8) !== "89504e470d0a1a0a"
    || bytes.readUInt32BE(8) !== 13
    || bytes.toString("ascii", 12, 16) !== "IHDR"
    || bytes.readUInt32BE(16) === 0
    || bytes.readUInt32BE(20) === 0
  ) {
    return false;
  }

  let offset = 8;
  let hasImageData = false;
  while (offset + 12 <= bytes.length) {
    const chunkLength = bytes.readUInt32BE(offset);
    const chunkEnd = offset + 12 + chunkLength;
    if (chunkEnd > bytes.length) return false;
    const chunkType = bytes.toString("ascii", offset + 4, offset + 8);
    if (chunkType === "IDAT") hasImageData = true;
    if (chunkType === "IEND") {
      return chunkLength === 0 && hasImageData && chunkEnd === bytes.length;
    }
    offset = chunkEnd;
  }
  return false;
}

function isJpegImage(bytes: Buffer) {
  if (
    bytes.length < 16
    || bytes[0] !== 0xff
    || bytes[1] !== 0xd8
    || bytes[bytes.length - 2] !== 0xff
    || bytes[bytes.length - 1] !== 0xd9
  ) {
    return false;
  }

  const startOfFrameMarkers = new Set([
    0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
  ]);
  let offset = 2;
  let hasFrame = false;
  while (offset + 4 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }

    const marker = bytes[offset + 1];
    if (marker === 0xda) return hasFrame;
    if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }

    const segmentLength = bytes.readUInt16BE(offset + 2);
    if (segmentLength < 2 || offset + segmentLength + 2 > bytes.length) return false;
    if (startOfFrameMarkers.has(marker)) {
      if (segmentLength < 7) return false;
      const height = bytes.readUInt16BE(offset + 5);
      const width = bytes.readUInt16BE(offset + 7);
      if (width === 0 || height === 0) return false;
      hasFrame = true;
    }
    offset += segmentLength + 2;
  }
  return false;
}

function factoryCatalogPhoto(value: unknown): {
  bytes: Buffer;
  contentType: "image/jpeg" | "image/png" | "image/gif" | "image/webp";
} {
  if (!(value instanceof Uint8Array) || value.byteLength === 0) {
    throw new MarketplaceError("Choose a product photo.");
  }
  if (value.byteLength > MAX_FACTORY_CATALOG_PHOTO_BYTES) {
    throw new MarketplaceError("Product photos must be 500 KB or smaller.");
  }

  const bytes = Buffer.from(value);
  if (isPngImage(bytes)) {
    return { bytes, contentType: "image/png" };
  }
  if (isJpegImage(bytes)) {
    return { bytes, contentType: "image/jpeg" };
  }
  if (
    bytes.length >= 14
    && bytes.toString("ascii", 0, 3) === "GIF"
    && (bytes.toString("ascii", 3, 6) === "87a" || bytes.toString("ascii", 3, 6) === "89a")
    && bytes.readUInt16LE(6) > 0
    && bytes.readUInt16LE(8) > 0
    && bytes.includes(0x2c)
    && bytes[bytes.length - 1] === 0x3b
  ) {
    return { bytes, contentType: "image/gif" };
  }
  if (
    bytes.length >= 30
    && bytes.toString("ascii", 0, 4) === "RIFF"
    && bytes.toString("ascii", 8, 12) === "WEBP"
    && bytes.readUInt32LE(4) + 8 === bytes.length
    && ["VP8 ", "VP8L", "VP8X"].includes(bytes.toString("ascii", 12, 16))
    && bytes.readUInt32LE(16) <= bytes.length - 20
  ) {
    return { bytes, contentType: "image/webp" };
  }

  throw new MarketplaceError("Use a valid JPEG, PNG, GIF, or WebP product photo.");
}

async function authorizeMarketplaceAccount(workspaceUserId: string, marketplaceAccountId: string) {
  const account = await withMarketplaceAccessContext(prisma, workspaceUserId, (tx) =>
    tx.marketplaceAccountMember.findFirst({
      where: {
        marketplace_account_id: marketplaceAccountId,
        workspace_user_id: workspaceUserId,
        is_active: true,
        can_manage: true,
        account: { is: { is_active: true } },
      },
      select: {
        account: {
          select: {
            id: true,
            display_name: true,
            is_active: true,
            is_verified: true,
            organization_id: true,
          },
        },
      },
    }),
  );
  if (!account?.account.is_active) {
    throw new MarketplaceError("Only active Marketplace accounts can manage Marketplace records.");
  }

  return {
    context: {
      id: account.account.id,
      organizationId: account.account.organization_id,
    },
    account: account.account,
  };
}

async function requireEnabledMarketplaceServiceModule(
  tx: Prisma.TransactionClient,
  marketplaceAccountId: string,
  moduleKey: MarketplaceServiceModuleKey,
) {
  const activation = await tx.marketplaceAccountServiceModule.findFirst({
    where: {
      marketplace_account_id: marketplaceAccountId,
      module_key: moduleKey,
      is_enabled: true,
    },
    select: { id: true },
  });
  if (!activation) {
    throw new MarketplaceError("Activate this Marketplace master module before managing its records.");
  }
}

async function requireMarketplaceOrganizationManager(
  workspaceUserId: string,
  publicOrganizationId: string,
) {
  try {
    return await requireOrganizationPermission(
      workspaceUserId,
      publicOrganizationId,
      "MANAGE_MARKETPLACE",
    );
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Access denied:")) {
      throw new MarketplaceError(error.message);
    }
    throw error;
  }
}

export async function listMarketplaceWriteAccounts(
  workspaceUserId: string,
): Promise<MarketplaceAccountOption[]> {
  const accounts = await withMarketplaceAccessContext(
    prisma,
    workspaceUserId,
    (tx) => tx.marketplaceAccountMember.findMany({
      where: {
        workspace_user_id: workspaceUserId,
        is_active: true,
        can_manage: true,
        account: { is: { is_active: true } },
      },
      orderBy: { account: { display_name: "asc" } },
      take: 50,
      select: {
        account: {
          select: {
            id: true,
            display_name: true,
            is_verified: true,
          },
        },
      },
    }),
  );

  return accounts.map(({ account }) => ({
    marketplaceAccountId: account.id,
    displayName: account.display_name,
  }));
}

export async function listMarketplaceServiceModules(
  workspaceUserId: string,
  marketplaceAccountIdValue: unknown,
) {
  const marketplaceAccountId = requiredIdentifier(
    marketplaceAccountIdValue,
    "Marketplace account",
    80,
  );
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);
  const states = await withMarketplaceAccountContext(
    prisma,
    context.id,
    workspaceUserId,
    (tx) => tx.marketplaceAccountServiceModule.findMany({
      where: { marketplace_account_id: context.id },
      select: { module_key: true, is_enabled: true },
    }),
  );
  const enabledByKey = new Map(states.map((state) => [state.module_key, state.is_enabled]));

  return MARKETPLACE_SERVICE_MODULES.map((module) => ({
    ...module,
    isEnabled: enabledByKey.get(module.key) ?? false,
  }));
}

export async function setMarketplaceServiceModuleEnabled(
  workspaceUserId: string,
  input: {
    marketplaceAccountId: unknown;
    moduleKey: unknown;
    isEnabled: unknown;
  },
) {
  const marketplaceAccountId = requiredIdentifier(
    input.marketplaceAccountId,
    "Marketplace account",
    80,
  );
  if (!isMarketplaceServiceModuleKey(input.moduleKey)) {
    throw new MarketplaceError("Choose a valid Marketplace service module.");
  }
  if (typeof input.isEnabled !== "boolean") {
    throw new MarketplaceError("Choose whether the Marketplace service module is active.");
  }

  const moduleKey = input.moduleKey;
  const isEnabled = input.isEnabled;
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withMarketplaceAccountContext(
    prisma,
    context.id,
    workspaceUserId,
    async (tx) => {
      const current = await tx.marketplaceAccountServiceModule.findUnique({
        where: {
          marketplace_account_id_module_key: {
            marketplace_account_id: context.id,
            module_key: moduleKey,
          },
        },
        select: { id: true, is_enabled: true },
      });
      const previousEnabled = current?.is_enabled ?? false;
      if (previousEnabled === isEnabled) {
        return { moduleKey, isEnabled };
      }

      let moduleRecordId: string;
      if (current) {
        const updateResult = await tx.marketplaceAccountServiceModule.updateMany({
          where: {
            id: current.id,
            marketplace_account_id: context.id,
            is_enabled: previousEnabled,
          },
          data: { is_enabled: isEnabled },
        });
        if (updateResult.count === 0) {
          return { moduleKey, isEnabled: previousEnabled };
        }
        moduleRecordId = current.id;
      } else {
        if (!isEnabled) return { moduleKey, isEnabled: false };
        const created = await tx.marketplaceAccountServiceModule.create({
          data: {
            marketplace_account_id: context.id,
            module_key: moduleKey,
            is_enabled: true,
          },
          select: { id: true },
        });
        moduleRecordId = created.id;
      }

      await tx.marketplaceAuditEvent.create({
        data: {
          marketplace_account_id: context.id,
          user_id: workspaceUserId,
          action: isEnabled
            ? "SERVICE_MODULE_ACTIVATED"
            : "SERVICE_MODULE_DEACTIVATED",
          entity_type: "MarketplaceAccountServiceModule",
          entity_id: moduleRecordId,
          details: {
            moduleKey,
            beforeEnabled: previousEnabled,
            afterEnabled: isEnabled,
          },
        },
      });

      return { moduleKey, isEnabled };
    },
  );
}

export async function getMarketplaceAccountProfile(
  workspaceUserId: string,
  marketplaceAccountId: string,
) {
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);
  const profile = await withMarketplaceAccountContext(
    prisma,
    context.id,
    workspaceUserId,
    (tx) => tx.marketplaceAccount.findFirst({
      where: { id: context.id, is_active: true },
      select: {
        display_name: true,
        email: true,
        mobile_number: true,
        gst_number: true,
        address_line_1: true,
        address_line_2: true,
        city: true,
        state: true,
        country: true,
        postal_code: true,
        company_profile: true,
        certifications_text: true,
        specialized_in_text: true,
        total_manpower: true,
        skilled_manpower: true,
        production_lines: true,
      },
    }),
  );
  if (!profile) throw new MarketplaceError("This Marketplace account is not available.");

  const linkedOrganizationId = context.organizationId;
  const organizationProfile = linkedOrganizationId
    ? await withOrganizationMarketplaceContext(
        prisma,
        linkedOrganizationId,
        workspaceUserId,
        (tx) => tx.organization.findFirst({
          where: { id: linkedOrganizationId, is_active: true },
          select: {
            organization_name: true,
            organization_email: true,
            mobile_number: true,
            gst_number: true,
            address_line_1: true,
            address_line_2: true,
            city: true,
            state: true,
            country: true,
            pin_code: true,
          },
        }),
      )
    : null;
  if (linkedOrganizationId && !organizationProfile) {
    throw new MarketplaceError("The linked Workspace organization profile is unavailable.");
  }

  return {
    displayName: organizationProfile ? organizationProfile.organization_name : profile.display_name,
    accountEmail: organizationProfile ? organizationProfile.organization_email : profile.email,
    mobileNumber: organizationProfile ? organizationProfile.mobile_number : profile.mobile_number,
    gstNumber: organizationProfile ? organizationProfile.gst_number : profile.gst_number,
    addressLine1: organizationProfile ? organizationProfile.address_line_1 : profile.address_line_1,
    addressLine2: organizationProfile ? organizationProfile.address_line_2 : profile.address_line_2,
    city: organizationProfile ? organizationProfile.city : profile.city,
    state: organizationProfile ? organizationProfile.state : profile.state,
    country: organizationProfile ? organizationProfile.country : profile.country,
    pinCode: organizationProfile ? organizationProfile.pin_code : profile.postal_code,
    companyProfile: profile.company_profile,
    certificationsText: profile.certifications_text,
    specializedInText: profile.specialized_in_text,
    totalManpower: profile.total_manpower,
    skilledManpower: profile.skilled_manpower,
    productionLines: profile.production_lines,
  };
}

export async function getMarketplaceFactoryProfileForOrganization(
  workspaceUserId: string,
  publicOrganizationId: string,
) {
  const membership = await requireMarketplaceOrganizationManager(workspaceUserId, publicOrganizationId);

  return withOrganizationMarketplaceContext(
    prisma,
    membership.organization_id,
    workspaceUserId,
    async (tx) => {
      const [organization, account] = await Promise.all([
        tx.organization.findFirst({
          where: { id: membership.organization_id, is_active: true },
          select: {
            organization_name: true,
            organization_email: true,
            gst_number: true,
            mobile_number: true,
            address_line_1: true,
            address_line_2: true,
            city: true,
            state: true,
            country: true,
            pin_code: true,
          },
        }),
        tx.marketplaceAccount.findFirst({
          where: { organization_id: membership.organization_id },
          select: {
            id: true,
            company_profile: true,
            certifications_text: true,
            specialized_in_text: true,
            total_manpower: true,
            skilled_manpower: true,
            production_lines: true,
          },
        }),
      ]);

      if (!organization) throw new MarketplaceError("The Workspace organization profile is unavailable.");

      return {
        marketplaceAccountId: account?.id ?? null,
        profile: {
          displayName: organization.organization_name,
          accountEmail: organization.organization_email,
          mobileNumber: organization.mobile_number,
          gstNumber: organization.gst_number,
          addressLine1: organization.address_line_1,
          addressLine2: organization.address_line_2,
          city: organization.city,
          state: organization.state,
          country: organization.country,
          pinCode: organization.pin_code,
          companyProfile: account?.company_profile ?? null,
          certificationsText: account?.certifications_text ?? null,
          specializedInText: account?.specialized_in_text ?? null,
          totalManpower: account?.total_manpower ?? null,
          skilledManpower: account?.skilled_manpower ?? null,
          productionLines: account?.production_lines ?? null,
        },
      };
    },
  );
}

export async function connectMarketplaceAccountToOrganization(
  workspaceUserId: string,
  publicOrganizationId: string,
) {
  const membership = await requireMarketplaceOrganizationManager(workspaceUserId, publicOrganizationId);

  return withOrganizationMarketplaceContext(prisma, membership.organization_id, workspaceUserId, async (tx) => {
    const organization = await tx.organization.findFirst({
      where: { id: membership.organization_id, is_active: true },
      select: {
        organization_name: true,
        organization_email: true,
        gst_number: true,
        mobile_number: true,
        address_line_1: true,
        address_line_2: true,
        city: true,
        state: true,
        country: true,
        pin_code: true,
        approval_status: true,
      },
    });
    if (!organization) throw new MarketplaceError("The Workspace organization profile is unavailable.");

    const existingAccount = await tx.marketplaceAccount.findFirst({
      where: { organization_id: membership.organization_id },
      select: { id: true, display_name: true, is_active: true },
    });
    if (existingAccount && !existingAccount.is_active) {
      throw new MarketplaceError("The linked Marketplace account is inactive. Contact your administrator.");
    }

    const account = existingAccount ?? await tx.marketplaceAccount.create({
      data: {
        organization_id: membership.organization_id,
        display_name: organization.organization_name,
        email: organization.organization_email,
        mobile_number: organization.mobile_number,
        gst_number: organization.gst_number,
        address_line_1: organization.address_line_1,
        address_line_2: organization.address_line_2,
        city: organization.city,
        state: organization.state,
        country: organization.country,
        postal_code: organization.pin_code,
        is_verified: organization.approval_status === "APPROVED",
        created_by_user_id: workspaceUserId,
      },
      select: { id: true, display_name: true },
    });

    await tx.marketplaceAccountMember.upsert({
      where: {
        marketplace_account_id_workspace_user_id: {
          marketplace_account_id: account.id,
          workspace_user_id: workspaceUserId,
        },
      },
      create: {
        marketplace_account_id: account.id,
        workspace_user_id: workspaceUserId,
        can_manage: true,
        is_active: true,
      },
      update: { can_manage: true, is_active: true },
    });

    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: account.id,
        user_id: workspaceUserId,
        action: existingAccount ? "ORGANIZATION_ACCESS_ENABLED" : "ORGANIZATION_PROFILE_LINKED",
        entity_type: "MarketplaceAccount",
        entity_id: account.id,
        details: { organization_id: membership.organization_id },
      },
    });

    return { marketplaceAccountId: account.id, displayName: account.display_name };
  });
}

type MarketplaceProfileSection =
  | "FACTORY_DETAILS"
  | "ADDRESS_GST"
  | "CERTIFICATIONS"
  | "MANPOWER"
  | "SPECIALIZED_IN";

type MarketplaceProfileUpdateInput = {
  marketplaceAccountId: unknown;
  section: unknown;
  displayName?: unknown;
  email?: unknown;
  mobileNumber?: unknown;
  companyProfile?: unknown;
  addressLine1?: unknown;
  addressLine2?: unknown;
  city?: unknown;
  state?: unknown;
  country?: unknown;
  postalCode?: unknown;
  gstNumber?: unknown;
  certificationsText?: unknown;
  totalManpower?: unknown;
  skilledManpower?: unknown;
  productionLines?: unknown;
  specializedInText?: unknown;
};

function marketplaceEmail(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") throw new MarketplaceError("Email is invalid.");
  const email = value.trim();
  if (email.length > 320) throw new MarketplaceError("Email must be 320 characters or fewer.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new MarketplaceError("Enter a valid email address.");
  }
  return email;
}

function nonNegativeInteger(value: unknown, label: string): number | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" || !/^\d{1,7}$/.test(value)) {
    throw new MarketplaceError(`${label} must be a whole number between 0 and 1,000,000.`);
  }
  const result = Number(value);
  if (!Number.isSafeInteger(result) || result > 1_000_000) {
    throw new MarketplaceError(`${label} must be a whole number between 0 and 1,000,000.`);
  }
  return result;
}

function marketplaceProfileUpdateData(
  input: MarketplaceProfileUpdateInput,
  linkedToOrganization = false,
) {
  const section = enumValue(
    input.section,
    ["FACTORY_DETAILS", "ADDRESS_GST", "CERTIFICATIONS", "MANPOWER", "SPECIALIZED_IN"] as const,
    "profile section",
  ) as MarketplaceProfileSection;
  let data: Prisma.MarketplaceAccountUpdateManyMutationInput;
  let organizationData: Prisma.OrganizationUpdateManyMutationInput | null = null;

  switch (section) {
    case "FACTORY_DETAILS": {
      const displayName = requiredText(input.displayName, "Factory name", 255);
      const email = marketplaceEmail(input.email);
      const mobileNumber = optionalText(input.mobileNumber, "Phone", 50);
      data = {
        display_name: displayName,
        email,
        mobile_number: mobileNumber,
        company_profile: optionalText(input.companyProfile, "Company profile", 5000),
      };
      organizationData = {
        organization_name: displayName,
        organization_email: email,
        mobile_number: mobileNumber,
      };
      break;
    }
    case "ADDRESS_GST": {
      const addressLine1 = optionalText(input.addressLine1, "Address line 1", 255);
      const addressLine2 = optionalText(input.addressLine2, "Address line 2", 255);
      const city = optionalText(input.city, "City", 100);
      const state = optionalText(input.state, "State", 100);
      const country = optionalText(input.country, "Country", 100);
      const postalCode = optionalText(input.postalCode, "Postal code", 20);
      const gstNumber = linkedToOrganization
        ? requiredText(input.gstNumber, "GST number", 50)
        : optionalText(input.gstNumber, "GST number", 50);
      data = {
        address_line_1: addressLine1,
        address_line_2: addressLine2,
        city,
        state,
        country,
        postal_code: postalCode,
        gst_number: gstNumber,
      };
      if (linkedToOrganization) {
        organizationData = {
          address_line_1: addressLine1,
          address_line_2: addressLine2,
          city,
          state,
          country,
          pin_code: postalCode,
          gst_number: requiredText(input.gstNumber, "GST number", 50),
        };
      }
      break;
    }
    case "CERTIFICATIONS":
      data = {
        certifications_text: optionalText(input.certificationsText, "Certifications", 5000),
      };
      break;
    case "MANPOWER": {
      const totalManpower = nonNegativeInteger(input.totalManpower, "Total manpower");
      const skilledManpower = nonNegativeInteger(input.skilledManpower, "Skilled manpower");
      const productionLines = nonNegativeInteger(input.productionLines, "Production lines");
      if (totalManpower !== null && skilledManpower !== null && skilledManpower > totalManpower) {
        throw new MarketplaceError("Skilled manpower cannot exceed total manpower.");
      }
      data = {
        total_manpower: totalManpower,
        skilled_manpower: skilledManpower,
        production_lines: productionLines,
      };
      break;
    }
    case "SPECIALIZED_IN":
      data = {
        specialized_in_text: optionalText(input.specializedInText, "Specialized in", 5000),
      };
      break;
  }

  return { section, data, organizationData };
}

export async function updateMarketplaceAccountProfile(
  workspaceUserId: string,
  input: MarketplaceProfileUpdateInput,
) {
  const accountId = requiredIdentifier(input.marketplaceAccountId, "Marketplace account", 80);
  const { section, data } = marketplaceProfileUpdateData(input);
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, accountId);
  const linkedOrganizationId = context.organizationId;
  if (linkedOrganizationId) {
    const organization = await withOrganizationMarketplaceContext(
      prisma,
      linkedOrganizationId,
      workspaceUserId,
      (tx) => tx.organization.findFirst({
        where: { id: linkedOrganizationId, is_active: true },
        select: { organization_id: true },
      }),
    );
    if (!organization) throw new MarketplaceError("The linked Workspace organization profile is unavailable.");
    return updateMarketplaceAccountProfileForOrganization(
      workspaceUserId,
      organization.organization_id,
      input,
    );
  }

  return withMarketplaceAccountContext(prisma, context.id, workspaceUserId, async (tx) => {
    const updated = await tx.marketplaceAccount.updateMany({
      where: { id: context.id, is_active: true },
      data,
    });
    if (updated.count !== 1) {
      throw new MarketplaceError("This Marketplace profile is no longer available.");
    }
    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "PROFILE_UPDATED",
        entity_type: "MarketplaceAccount",
        entity_id: context.id,
        changed_fields: Object.keys(data),
        details: { section },
      },
    });
    return { success: true };
  });
}

export async function updateMarketplaceAccountProfileForOrganization(
  workspaceUserId: string,
  publicOrganizationId: string,
  input: MarketplaceProfileUpdateInput,
) {
  const accountId = requiredIdentifier(input.marketplaceAccountId, "Marketplace account", 80);
  const { section, data, organizationData } = marketplaceProfileUpdateData(input, true);
  const membership = await requireMarketplaceOrganizationManager(workspaceUserId, publicOrganizationId);

  return withOrganizationMarketplaceContext(
    prisma,
    membership.organization_id,
    workspaceUserId,
    async (tx) => {
      const updatedAccount = await tx.marketplaceAccount.updateMany({
        where: {
          id: accountId,
          organization_id: membership.organization_id,
          is_active: true,
        },
        data,
      });
      if (updatedAccount.count !== 1) {
        throw new MarketplaceError("This Marketplace profile is not linked to the selected Workspace organization.");
      }

      if (organizationData) {
        const updatedOrganization = await tx.organization.updateMany({
          where: { id: membership.organization_id, is_active: true },
          data: organizationData,
        });
        if (updatedOrganization.count !== 1) {
          throw new MarketplaceError("The Workspace organization profile is no longer available.");
        }
      }

      await tx.marketplaceAuditEvent.create({
        data: {
          marketplace_account_id: accountId,
          user_id: workspaceUserId,
          action: "PROFILE_UPDATED",
          entity_type: "MarketplaceAccount",
          entity_id: accountId,
          changed_fields: Object.keys(data),
          details: {
            section,
            organization_id: membership.organization_id,
            organization_fields_updated: organizationData ? Object.keys(organizationData) : [],
          },
        },
      });
      return { success: true };
    },
  );
}

export async function listMarketplaceFactoryCapacityEntries(
  workspaceUserId: string,
  marketplaceAccountId: string,
  moduleKey?: MarketplaceServiceModuleKey,
) {
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);
  return withMarketplaceAccountContext(prisma, context.id, workspaceUserId, (tx) =>
    tx.marketplaceFactoryCapacityEntry.findMany({
      where: {
        marketplace_account_id: context.id,
        ...(moduleKey ? { module_key: moduleKey } : {}),
      },
      orderBy: [{ capacity_month: "asc" }, { id: "asc" }],
      take: 120,
      select: {
        id: true,
        capacity_month: true,
        total_capacity: true,
        booked_capacity: true,
        capacity_quantity: true,
        unit: true,
        notes: true,
      },
    }),
  );
}

function marketplaceCapacityMonth(value: unknown): Date {
  if (typeof value !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    throw new MarketplaceError("Choose a valid capacity month.");
  }
  return new Date(`${value}-01T00:00:00.000Z`);
}

export async function saveMarketplaceFactoryCapacityEntry(
  workspaceUserId: string,
  input: {
    marketplaceAccountId: unknown;
    moduleKey: unknown;
    entryId?: unknown;
    capacityMonth: unknown;
    totalCapacity: unknown;
    bookedCapacity: unknown;
    unit: unknown;
    notes?: unknown;
  },
) {
  const accountId = requiredIdentifier(input.marketplaceAccountId, "Marketplace account", 80);
  if (!isMarketplaceServiceModuleKey(input.moduleKey)) {
    throw new MarketplaceError("Choose a valid Marketplace master module.");
  }
  const moduleKey = input.moduleKey;
  const entryId = input.entryId
    ? requiredIdentifier(input.entryId, "Capacity entry", 80)
    : null;
  const capacityMonth = marketplaceCapacityMonth(input.capacityMonth);
  const totalCapacity = positiveDecimal(input.totalCapacity, "Total capacity", 11, 3);
  if (!totalCapacity) throw new MarketplaceError("Total capacity is required.");
  const bookedCapacity = nonNegativeDecimal(input.bookedCapacity, "Already booked capacity", 11, 3);
  if (bookedCapacity.greaterThan(totalCapacity)) {
    throw new MarketplaceError("Already booked capacity cannot exceed total capacity.");
  }
  const availableCapacity = totalCapacity.minus(bookedCapacity);
  const unit = requiredText(input.unit, "Capacity unit", 40);
  const notes = optionalText(input.notes, "Notes", 500);
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, accountId);

  try {
    return await withMarketplaceAccountContext(prisma, context.id, workspaceUserId, async (tx) => {
      await requireEnabledMarketplaceServiceModule(tx, context.id, moduleKey);
      if (entryId) {
        const updated = await tx.marketplaceFactoryCapacityEntry.updateMany({
          where: { id: entryId, marketplace_account_id: context.id, module_key: moduleKey },
          data: {
            capacity_month: capacityMonth,
            total_capacity: totalCapacity,
            booked_capacity: bookedCapacity,
            capacity_quantity: availableCapacity,
            unit,
            notes,
          },
        });
        if (updated.count !== 1) {
          throw new MarketplaceError("This capacity entry is no longer available.");
        }
      } else {
        await tx.marketplaceFactoryCapacityEntry.create({
          data: {
            marketplace_account_id: context.id,
            module_key: moduleKey,
            capacity_month: capacityMonth,
            total_capacity: totalCapacity,
            booked_capacity: bookedCapacity,
            capacity_quantity: availableCapacity,
            unit,
            notes,
          },
        });
      }
      await tx.marketplaceAuditEvent.create({
        data: {
          marketplace_account_id: context.id,
          user_id: workspaceUserId,
          action: entryId ? "FACTORY_CAPACITY_UPDATED" : "FACTORY_CAPACITY_CREATED",
          entity_type: "MarketplaceFactoryCapacityEntry",
          entity_id: entryId,
          details: {
            capacity_month: capacityMonth.toISOString().slice(0, 10),
            total_capacity: totalCapacity.toString(),
            booked_capacity: bookedCapacity.toString(),
            available_capacity: availableCapacity.toString(),
            unit,
          },
        },
      });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new MarketplaceError("A capacity entry already exists for that month.");
    }
    throw error;
  }
}

export async function deleteMarketplaceFactoryCapacityEntry(
  workspaceUserId: string,
  accountIdValue: unknown,
  entryIdValue: unknown,
  moduleKeyValue: unknown,
) {
  const accountId = requiredIdentifier(accountIdValue, "Marketplace account", 80);
  const entryId = requiredIdentifier(entryIdValue, "Capacity entry", 80);
  if (!isMarketplaceServiceModuleKey(moduleKeyValue)) {
    throw new MarketplaceError("Choose a valid Marketplace master module.");
  }
  const moduleKey = moduleKeyValue;
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, accountId);

  return withMarketplaceAccountContext(prisma, context.id, workspaceUserId, async (tx) => {
    await requireEnabledMarketplaceServiceModule(tx, context.id, moduleKey);
    const entry = await tx.marketplaceFactoryCapacityEntry.findFirst({
      where: { id: entryId, marketplace_account_id: context.id, module_key: moduleKey },
      select: { capacity_month: true, capacity_quantity: true, unit: true },
    });
    if (!entry) throw new MarketplaceError("This capacity entry is no longer available.");
    const deleted = await tx.marketplaceFactoryCapacityEntry.deleteMany({
      where: { id: entryId, marketplace_account_id: context.id, module_key: moduleKey },
    });
    if (deleted.count !== 1) throw new MarketplaceError("This capacity entry is no longer available.");
    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "FACTORY_CAPACITY_DELETED",
        entity_type: "MarketplaceFactoryCapacityEntry",
        entity_id: entryId,
        details: {
          capacity_month: entry.capacity_month.toISOString().slice(0, 10),
          capacity_quantity: entry.capacity_quantity.toString(),
          unit: entry.unit,
        },
      },
    });
  });
}

export async function listMarketplaceListings(
  workspaceUserId: string,
  filters: MarketplaceListFilters = {},
) {
  const search = searchValue(filters.search);
  const category = categoryFilter(filters.category);
  const providerType = providerTypeFilter(filters.providerType);
  const orderBy = listingSort(filters.sort);

  return withMarketplaceAccessContext(prisma, workspaceUserId, (tx) =>
    tx.marketplaceListing.findMany({
      where: {
        status: MarketplaceListingStatus.PUBLISHED,
        account: {
          is: {
            is_active: true,
            is_verified: true,
          },
        },
        ...(category ? { category } : {}),
        ...(providerType ? { provider_type: providerType } : {}),
        ...(filters.moduleKey ? { module_key: filters.moduleKey } : {}),
        ...(search ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
            { brand_name: { contains: search, mode: "insensitive" } },
          ],
        } : {}),
      },
      orderBy,
      take: LIST_LIMIT,
      select: {
        id: true,
        provider_type: true,
        category: true,
        title: true,
        description: true,
        brand_name: true,
        specifications: true,
        minimum_order_quantity: true,
        unit: true,
        capacity_month: true,
        capacity_quantity: true,
        price: true,
        currency: true,
        location_city: true,
        location_state: true,
        location_country: true,
        status: true,
        created_at: true,
        account: {
          select: {
            id: true,
            display_name: true,
          },
        },
      },
    }),
  );
}

export async function listMarketplaceRequirements(
  workspaceUserId: string,
  filters: MarketplaceListFilters = {},
) {
  const search = searchValue(filters.search);
  const category = categoryFilter(filters.category);

  return withMarketplaceAccessContext(prisma, workspaceUserId, (tx) =>
    tx.marketplaceRequirement.findMany({
      where: {
        status: MarketplaceRequirementStatus.OPEN,
        account: {
          is: {
            is_active: true,
            is_verified: true,
          },
        },
        ...(category ? { category } : {}),
        ...(filters.moduleKey ? { module_key: filters.moduleKey } : {}),
        ...(search ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        } : {}),
      },
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
      take: LIST_LIMIT,
      select: {
        id: true,
        category: true,
        title: true,
        description: true,
        required_quantity: true,
        unit: true,
        target_date: true,
        location_city: true,
        location_state: true,
        location_country: true,
        status: true,
        created_at: true,
        account: {
          select: {
            display_name: true,
          },
        },
      },
    }),
  );
}

export async function getPublicMarketplaceFeed() {
  const { factories, brandListings, requirements, factoryProductCategories } = await withPublicMarketplaceReadContext(
    prisma,
    async (tx) => {
      const [factories, brandListings, requirements] = await Promise.all([
        tx.marketplaceListing.findMany({
        where: {
          status: MarketplaceListingStatus.PUBLISHED,
          OR: [
            { provider_type: MarketplaceProviderType.FACTORY },
            { category: MarketplaceCategory.FACTORY_CAPACITY },
          ],
          account: { is: { is_active: true, is_verified: true } },
        },
        orderBy: [{ created_at: "desc" }, { id: "desc" }],
        take: 48,
        select: {
          id: true,
          provider_type: true,
          category: true,
          title: true,
          description: true,
          brand_name: true,
          specifications: true,
          minimum_order_quantity: true,
          unit: true,
          capacity_month: true,
          capacity_quantity: true,
          price: true,
          currency: true,
          location_city: true,
          location_state: true,
          location_country: true,
          created_at: true,
          account: {
            select: {
              id: true,
              display_name: true,
              city: true,
              state: true,
              country: true,
              company_profile: true,
              certifications_text: true,
              specialized_in_text: true,
              total_manpower: true,
              skilled_manpower: true,
              production_lines: true,
              is_verified: true,
            },
          },
        },
      }),
        tx.marketplaceListing.findMany({
        where: {
          status: MarketplaceListingStatus.PUBLISHED,
          provider_type: MarketplaceProviderType.BRAND,
          account: { is: { is_active: true, is_verified: true } },
        },
        orderBy: [{ created_at: "desc" }, { id: "desc" }],
        take: 48,
        select: {
          id: true,
          provider_type: true,
          category: true,
          title: true,
          description: true,
          brand_name: true,
          specifications: true,
          minimum_order_quantity: true,
          unit: true,
          price: true,
          currency: true,
          location_city: true,
          location_state: true,
          location_country: true,
          created_at: true,
          account: {
            select: {
              id: true,
              display_name: true,
              city: true,
              state: true,
              country: true,
              company_profile: true,
              certifications_text: true,
              specialized_in_text: true,
              is_verified: true,
            },
          },
        },
      }),
        tx.marketplaceRequirement.findMany({
        where: {
          status: MarketplaceRequirementStatus.OPEN,
          account: { is: { is_active: true, is_verified: true } },
        },
        orderBy: [{ created_at: "desc" }, { id: "desc" }],
        take: 48,
        select: {
          id: true,
          category: true,
          title: true,
          description: true,
          required_quantity: true,
          unit: true,
          target_date: true,
          location_city: true,
          location_state: true,
          location_country: true,
          created_at: true,
          account: {
            select: {
              id: true,
              display_name: true,
              city: true,
              state: true,
              country: true,
              company_profile: true,
              certifications_text: true,
              specialized_in_text: true,
              is_verified: true,
            },
          },
        },
      }),
      ]);
      const factoryAccountIds = Array.from(new Set(factories.map((listing) => listing.account.id)));
      const factoryProductCategories = factoryAccountIds.length
        ? await tx.marketplaceFactoryCatalogItem.groupBy({
          by: ["marketplace_account_id", "category"],
          where: { marketplace_account_id: { in: factoryAccountIds } },
          orderBy: [{ marketplace_account_id: "asc" }, { category: "asc" }],
        })
        : [];

      return { factories, brandListings, requirements, factoryProductCategories };
    },
  );

  type PublicFactoryFeedProfile = ReturnType<typeof publicMarketplaceListing> & {
    providerType: "FACTORY";
    category: MarketplaceCategory;
    capacityMonth: null;
    capacityQuantity: null;
    factoryProductCategories: string[];
    factoryListings: Array<{
      id: string;
      title: string;
      description: string;
      category: MarketplaceCategory;
      specifications: string | null;
      minimumOrderQuantity: string | null;
      unit: string | null;
      capacityMonth: string | null;
      capacityQuantity: string | null;
    }>;
  };
  const groupedFactories = new Map<string, PublicFactoryFeedProfile>();
  const productCategoriesByAccount = new Map<string, string[]>();
  for (const { marketplace_account_id, category } of factoryProductCategories) {
    const categories = productCategoriesByAccount.get(marketplace_account_id) ?? [];
    categories.push(category);
    productCategoriesByAccount.set(marketplace_account_id, categories);
  }

  for (const listing of factories) {
    const summary = {
      id: listing.id,
      title: listing.title,
      description: listing.description,
      category: listing.category,
      specifications: listing.specifications,
      minimumOrderQuantity: listing.minimum_order_quantity?.toString() ?? null,
      unit: listing.unit,
      capacityMonth: listing.capacity_month,
      capacityQuantity: listing.capacity_quantity?.toString() ?? null,
    };
    const existing = groupedFactories.get(listing.account.id);
    if (existing) {
      existing.factoryListings.push(summary);
      continue;
    }

    const publicListing = publicMarketplaceListing(listing);
    groupedFactories.set(listing.account.id, {
      ...publicListing,
      providerType: "FACTORY",
      category: MarketplaceCategory.FACTORY_CAPACITY,
      title: listing.account.display_name,
      description: listing.account.company_profile || listing.description,
      brandName: null,
      specifications: listing.account.specialized_in_text || listing.specifications,
      minimumOrderQuantity: null,
      unit: null,
      capacityMonth: null,
      capacityQuantity: null,
      price: null,
      factoryProductCategories: productCategoriesByAccount.get(listing.account.id) ?? [],
      factoryListings: [summary],
    });
  }

  type PublicBrandSpotlight = {
    id: string;
    displayName: string;
    specializations: string | null;
    orderCount: number;
    orderIds: string[];
    city: string | null;
    state: string | null;
    country: string | null;
    companyProfile: string | null;
    certifications: string | null;
  };
  const groupedBrands = new Map<string, PublicBrandSpotlight>();
  const addBrandOrder = (
    accountId: string,
    recordId: string,
    account: {
      display_name: string;
      specialized_in_text: string | null;
      city: string | null;
      state: string | null;
      country: string | null;
      company_profile: string | null;
      certifications_text: string | null;
    },
  ) => {
    const existing = groupedBrands.get(accountId);
    if (existing) {
      existing.orderCount += 1;
      existing.orderIds.push(recordId);
    } else {
      groupedBrands.set(accountId, {
        id: recordId,
        displayName: account.display_name,
        specializations: account.specialized_in_text,
        orderCount: 1,
        orderIds: [recordId],
        city: account.city,
        state: account.state,
        country: account.country,
        companyProfile: account.company_profile,
        certifications: account.certifications_text,
      });
    }
  };

  for (const listing of brandListings) {
    addBrandOrder(listing.account.id, listing.id, listing.account);
  }
  for (const requirement of requirements) {
    addBrandOrder(requirement.account.id, requirement.id, requirement.account);
  }

  return {
    factories: [...groupedFactories.values()],
    brandListings: brandListings.map(publicMarketplaceListing),
    requirements: requirements.map(publicMarketplaceRequirement),
    brands: [...groupedBrands.values()].sort(
      (left, right) => right.orderCount - left.orderCount || left.displayName.localeCompare(right.displayName),
    ),
  };
}

export async function getPublicMarketplaceFactoryProfile(listingIdValue: string) {
  const listingId = requiredIdentifier(listingIdValue, "Factory listing", 80);

  return withPublicMarketplaceReadContext(prisma, async (tx) => {
    const seedListing = await tx.marketplaceListing.findFirst({
      where: {
        id: listingId,
        status: MarketplaceListingStatus.PUBLISHED,
        OR: [
          { provider_type: MarketplaceProviderType.FACTORY },
          { category: MarketplaceCategory.FACTORY_CAPACITY },
        ],
        account: { is: { is_active: true, is_verified: true } },
      },
      select: { id: true, marketplace_account_id: true },
    });
    if (!seedListing) return null;

    const now = new Date();
    const capacityMonths = Array.from({ length: 6 }, (_, index) =>
      new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + index + 1, 1))
        .toISOString()
        .slice(0, 7),
    );
    const firstMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
    const nextSixMonths = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 7, 1));
    const [account, listings, capacityEntries, catalogItems] = await Promise.all([
      tx.marketplaceAccount.findFirst({
        where: {
          id: seedListing.marketplace_account_id,
          is_active: true,
          is_verified: true,
        },
        select: {
          display_name: true,
          city: true,
          state: true,
          country: true,
          company_profile: true,
          certifications_text: true,
          specialized_in_text: true,
          total_manpower: true,
          skilled_manpower: true,
          production_lines: true,
          is_verified: true,
        },
      }),
      tx.marketplaceListing.findMany({
        where: {
          marketplace_account_id: seedListing.marketplace_account_id,
          status: MarketplaceListingStatus.PUBLISHED,
          OR: [
            { provider_type: MarketplaceProviderType.FACTORY },
            { category: MarketplaceCategory.FACTORY_CAPACITY },
          ],
          account: { is: { is_active: true, is_verified: true } },
        },
        orderBy: [{ created_at: "desc" }, { id: "desc" }],
        take: 48,
        select: {
          id: true,
          provider_type: true,
          category: true,
          title: true,
          description: true,
          brand_name: true,
          specifications: true,
          minimum_order_quantity: true,
          unit: true,
          capacity_month: true,
          capacity_quantity: true,
          price: true,
          currency: true,
          location_city: true,
          location_state: true,
          location_country: true,
          created_at: true,
          account: {
            select: {
              display_name: true,
              city: true,
              state: true,
              country: true,
              company_profile: true,
              certifications_text: true,
              specialized_in_text: true,
              total_manpower: true,
              skilled_manpower: true,
              production_lines: true,
              is_verified: true,
            },
          },
        },
      }),
      tx.marketplaceFactoryCapacityEntry.findMany({
        where: {
          marketplace_account_id: seedListing.marketplace_account_id,
          capacity_month: { gte: firstMonth, lt: nextSixMonths },
        },
        orderBy: { capacity_month: "asc" },
        take: 6,
        select: {
          capacity_month: true,
          total_capacity: true,
          booked_capacity: true,
          unit: true,
        },
      }),
      tx.marketplaceFactoryCatalogItem.findMany({
        where: { marketplace_account_id: seedListing.marketplace_account_id },
        orderBy: [{ created_at: "desc" }, { id: "desc" }],
        take: 24,
        select: {
          id: true,
          category: true,
          subcategory: true,
          gender: true,
          style_name: true,
          photo_content_type: true,
        },
      }),
    ]);

    if (!account || listings.length === 0) return null;

    const publicListings = listings.map((listing) => ({
      id: listing.id,
      title: listing.title,
      description: listing.description,
      category: listing.category,
      specifications: listing.specifications,
      minimumOrderQuantity: listing.minimum_order_quantity?.toString() ?? null,
      unit: listing.unit,
      capacityMonth: listing.capacity_month,
      capacityQuantity: listing.capacity_quantity?.toString() ?? null,
    }));
    const ledger = capacityEntries.map((entry) => {
      const available = entry.total_capacity.minus(entry.booked_capacity);
      return {
        month: entry.capacity_month.toISOString().slice(0, 7),
        totalCapacity: entry.total_capacity.toString(),
        bookedCapacity: entry.booked_capacity.toString(),
        availableCapacity: (available.isNegative() ? new Prisma.Decimal(0) : available).toString(),
        unit: entry.unit,
        source: "LEDGER" as const,
      };
    });
    const ledgerByMonth = new Map(ledger.map((entry) => [entry.month, entry]));
    const listingCapacityByMonth = new Map<string, {
      month: string;
      totalCapacity: null;
      bookedCapacity: null;
      availableCapacity: string;
      unit: string | null;
      source: "PUBLISHED_LISTING";
    }>();
    for (const listing of publicListings) {
      if (!listing.capacityMonth || !listing.capacityQuantity) continue;
      listingCapacityByMonth.set(listing.capacityMonth, {
        month: listing.capacityMonth,
        totalCapacity: null,
        bookedCapacity: null,
        availableCapacity: listing.capacityQuantity,
        unit: listing.unit ?? "Units",
        source: "PUBLISHED_LISTING",
      });
    }
    const monthlyCapacity = capacityMonths.map((month) =>
      ledgerByMonth.get(month)
      ?? listingCapacityByMonth.get(month)
      ?? {
        month,
        totalCapacity: null,
        bookedCapacity: null,
        availableCapacity: null,
        unit: null,
        source: "UNLISTED" as const,
      },
    );

    return {
      id: seedListing.id,
      account: publicMarketplaceAccount(account),
      city: listings[0].location_city ?? account.city,
      state: listings[0].location_state ?? account.state,
      country: listings[0].location_country ?? account.country,
      listings: publicListings,
      capacity: monthlyCapacity,
      catalog: catalogItems.map((item) => ({
        id: item.id,
        category: item.category,
        subcategory: item.subcategory,
        gender: item.gender,
        styleName: item.style_name,
        hasPhoto: Boolean(item.photo_content_type),
      })),
    };
  });
}

export async function getPublicMarketplaceFactoryCatalogPage(
  listingIdValue: string,
  cursorValue?: string,
) {
  const listingId = requiredIdentifier(listingIdValue, "Factory listing", 80);
  const cursor = cursorValue ? requiredIdentifier(cursorValue, "Factory catalog cursor", 80) : null;

  return withPublicMarketplaceReadContext(prisma, async (tx) => {
    const seedListing = await tx.marketplaceListing.findFirst({
      where: {
        id: listingId,
        status: MarketplaceListingStatus.PUBLISHED,
        OR: [
          { provider_type: MarketplaceProviderType.FACTORY },
          { category: MarketplaceCategory.FACTORY_CAPACITY },
        ],
        account: { is: { is_active: true, is_verified: true } },
      },
      select: {
        id: true,
        marketplace_account_id: true,
        account: { select: { display_name: true } },
      },
    });
    if (!seedListing) return null;

    if (cursor) {
      const cursorItem = await tx.marketplaceFactoryCatalogItem.findFirst({
        where: {
          id: cursor,
          marketplace_account_id: seedListing.marketplace_account_id,
        },
        select: { id: true },
      });
      if (!cursorItem) return null;
    }

    const rows = await tx.marketplaceFactoryCatalogItem.findMany({
      where: { marketplace_account_id: seedListing.marketplace_account_id },
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
      take: LIST_LIMIT + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      select: {
        id: true,
        category: true,
        subcategory: true,
        gender: true,
        style_name: true,
        photo_content_type: true,
      },
    });
    const hasMore = rows.length > LIST_LIMIT;
    const items = rows.slice(0, LIST_LIMIT).map((item) => ({
      id: item.id,
      category: item.category,
      subcategory: item.subcategory,
      gender: item.gender,
      styleName: item.style_name,
      hasPhoto: Boolean(item.photo_content_type),
    }));

    return {
      factoryName: seedListing.account.display_name,
      items,
      hasMore,
      nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null,
    };
  });
}

export async function getPublicMarketplaceFactoryCatalogPhoto(
  listingIdValue: string,
  catalogItemIdValue: string,
) {
  const listingId = requiredIdentifier(listingIdValue, "Factory listing", 80);
  const catalogItemId = requiredIdentifier(catalogItemIdValue, "Factory catalog item", 80);

  return withPublicMarketplaceReadContext(prisma, async (tx) => {
    const seedListing = await tx.marketplaceListing.findFirst({
      where: {
        id: listingId,
        status: MarketplaceListingStatus.PUBLISHED,
        OR: [
          { provider_type: MarketplaceProviderType.FACTORY },
          { category: MarketplaceCategory.FACTORY_CAPACITY },
        ],
        account: { is: { is_active: true, is_verified: true } },
      },
      select: { marketplace_account_id: true },
    });
    if (!seedListing) return null;

    const item = await tx.marketplaceFactoryCatalogItem.findFirst({
      where: {
        id: catalogItemId,
        marketplace_account_id: seedListing.marketplace_account_id,
      },
      select: {
        photo_data: true,
        photo_content_type: true,
      },
    });
    if (
      !item?.photo_data
      || !item.photo_content_type
      || !["image/jpeg", "image/png", "image/gif", "image/webp"].includes(item.photo_content_type)
    ) {
      return null;
    }

    return {
      bytes: item.photo_data,
      contentType: item.photo_content_type,
    };
  });
}

export async function getPublicMarketplaceOrder(orderIdValue: string) {
  const orderId = requiredIdentifier(orderIdValue, "Marketplace order", 80);

  return withPublicMarketplaceReadContext(prisma, async (tx) => {
    const publicAccountFilter = { is: { is_active: true, is_verified: true } };
    const [listing, requirement] = await Promise.all([
      tx.marketplaceListing.findFirst({
        where: {
          id: orderId,
          provider_type: MarketplaceProviderType.BRAND,
          status: MarketplaceListingStatus.PUBLISHED,
          account: publicAccountFilter,
        },
        select: {
          id: true,
          provider_type: true,
          category: true,
          title: true,
          description: true,
          brand_name: true,
          specifications: true,
          minimum_order_quantity: true,
          unit: true,
          price: true,
          currency: true,
          location_city: true,
          location_state: true,
          location_country: true,
          created_at: true,
          account: {
            select: {
              display_name: true,
              city: true,
              state: true,
              country: true,
              company_profile: true,
              certifications_text: true,
              specialized_in_text: true,
              is_verified: true,
            },
          },
        },
      }),
      tx.marketplaceRequirement.findFirst({
        where: {
          id: orderId,
          status: MarketplaceRequirementStatus.OPEN,
          account: publicAccountFilter,
        },
        select: {
          id: true,
          category: true,
          title: true,
          description: true,
          required_quantity: true,
          unit: true,
          target_date: true,
          location_city: true,
          location_state: true,
          location_country: true,
          created_at: true,
          account: {
            select: {
              display_name: true,
              city: true,
              state: true,
              country: true,
              company_profile: true,
              certifications_text: true,
              specialized_in_text: true,
              is_verified: true,
            },
          },
        },
      }),
    ]);

    if (listing) return publicMarketplaceListing(listing);
    if (requirement) return publicMarketplaceRequirement(requirement);
    return null;
  });
}

export async function getPublicMarketplaceBrandProfile(seedRecordIdValue: string) {
  const seedRecordId = requiredIdentifier(seedRecordIdValue, "Brand listing", 80);

  return withPublicMarketplaceReadContext(prisma, async (tx) => {
    const publicAccountFilter = { is: { is_active: true, is_verified: true } };
    const [seedListing, seedRequirement] = await Promise.all([
      tx.marketplaceListing.findFirst({
        where: {
          id: seedRecordId,
          provider_type: MarketplaceProviderType.BRAND,
          status: MarketplaceListingStatus.PUBLISHED,
          account: publicAccountFilter,
        },
        select: { marketplace_account_id: true },
      }),
      tx.marketplaceRequirement.findFirst({
        where: {
          id: seedRecordId,
          status: MarketplaceRequirementStatus.OPEN,
          account: publicAccountFilter,
        },
        select: { marketplace_account_id: true },
      }),
    ]);
    const marketplaceAccountId = seedListing?.marketplace_account_id
      ?? seedRequirement?.marketplace_account_id;
    if (!marketplaceAccountId) return null;

    const [account, listings, requirements] = await Promise.all([
      tx.marketplaceAccount.findFirst({
        where: {
          id: marketplaceAccountId,
          is_active: true,
          is_verified: true,
        },
        select: {
          display_name: true,
          city: true,
          state: true,
          country: true,
          company_profile: true,
          certifications_text: true,
          specialized_in_text: true,
          is_verified: true,
        },
      }),
      tx.marketplaceListing.findMany({
        where: {
          marketplace_account_id: marketplaceAccountId,
          provider_type: MarketplaceProviderType.BRAND,
          status: MarketplaceListingStatus.PUBLISHED,
          account: publicAccountFilter,
        },
        orderBy: [{ created_at: "desc" }, { id: "desc" }],
        take: 48,
        select: {
          id: true,
          provider_type: true,
          category: true,
          title: true,
          description: true,
          brand_name: true,
          specifications: true,
          minimum_order_quantity: true,
          unit: true,
          price: true,
          currency: true,
          location_city: true,
          location_state: true,
          location_country: true,
          created_at: true,
          account: {
            select: {
              display_name: true,
              city: true,
              state: true,
              country: true,
              company_profile: true,
              certifications_text: true,
              specialized_in_text: true,
              is_verified: true,
            },
          },
        },
      }),
      tx.marketplaceRequirement.findMany({
        where: {
          marketplace_account_id: marketplaceAccountId,
          status: MarketplaceRequirementStatus.OPEN,
          account: publicAccountFilter,
        },
        orderBy: [{ created_at: "desc" }, { id: "desc" }],
        take: 48,
        select: {
          id: true,
          category: true,
          title: true,
          description: true,
          required_quantity: true,
          unit: true,
          target_date: true,
          location_city: true,
          location_state: true,
          location_country: true,
          created_at: true,
          account: {
            select: {
              display_name: true,
              city: true,
              state: true,
              country: true,
              company_profile: true,
              certifications_text: true,
              specialized_in_text: true,
              is_verified: true,
            },
          },
        },
      }),
    ]);

    if (!account) return null;
    return {
      id: seedRecordId,
      account: publicMarketplaceAccount(account),
      city: account.city,
      state: account.state,
      country: account.country,
      listings: listings.map(publicMarketplaceListing),
      requirements: requirements.map(publicMarketplaceRequirement),
    };
  });
}

export async function listOwnedMarketplaceListings(
  workspaceUserId: string,
  marketplaceAccountId: string,
  moduleKey?: MarketplaceServiceModuleKey,
) {
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, (tx) =>
    tx.marketplaceListing.findMany({
      where: {
        marketplace_account_id: context.id,
        ...(moduleKey ? { module_key: moduleKey } : {}),
      },
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
      take: OWNED_LIST_LIMIT,
      select: {
        id: true,
        provider_type: true,
        category: true,
        title: true,
        description: true,
        brand_name: true,
        minimum_order_quantity: true,
        unit: true,
        capacity_month: true,
        capacity_quantity: true,
        price: true,
        currency: true,
        location_city: true,
        location_state: true,
        location_country: true,
        status: true,
        created_at: true,
        account: {
          select: {
            id: true,
            display_name: true,
          },
        },
      },
    }),
  );
}

export async function listMarketplaceFactoryCatalogItems(
  workspaceUserId: string,
  marketplaceAccountId: string,
  moduleKey?: MarketplaceServiceModuleKey,
) {
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, (tx) =>
    tx.marketplaceFactoryCatalogItem.findMany({
      where: {
        marketplace_account_id: context.id,
        ...(moduleKey ? { module_key: moduleKey } : {}),
      },
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
      take: OWNED_LIST_LIMIT,
      select: {
        id: true,
        category: true,
        subcategory: true,
        gender: true,
        style_name: true,
        photo_content_type: true,
        created_at: true,
      },
    }),
  );
}

export async function getMarketplaceFactoryCatalogItem(
  workspaceUserId: string,
  marketplaceAccountId: string,
  itemId: string,
  moduleKey?: MarketplaceServiceModuleKey,
) {
  const catalogItemId = requiredIdentifier(itemId, "Factory Catalog item", 80);
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, (tx) =>
    tx.marketplaceFactoryCatalogItem.findFirst({
      where: {
        id: catalogItemId,
        marketplace_account_id: context.id,
        ...(moduleKey ? { module_key: moduleKey } : {}),
      },
      select: {
        id: true,
        category: true,
        subcategory: true,
        gender: true,
        style_name: true,
        photo_content_type: true,
        created_at: true,
        updated_at: true,
      },
    }),
  );
}

export async function getMarketplaceFactoryCatalogPhoto(
  workspaceUserId: string,
  marketplaceAccountId: string,
  itemId: string,
  moduleKey?: MarketplaceServiceModuleKey,
) {
  const catalogItemId = requiredIdentifier(itemId, "Factory Catalog item", 80);
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  const item = await withTenantContext(
    prisma,
    context.id,
    workspaceUserId,
    "MARKETPLACE",
    null,
    (tx) => tx.marketplaceFactoryCatalogItem.findFirst({
      where: {
        id: catalogItemId,
        marketplace_account_id: context.id,
        ...(moduleKey ? { module_key: moduleKey } : {}),
      },
      select: {
        photo_data: true,
        photo_content_type: true,
      },
    }),
  );

  if (!item?.photo_data || !item.photo_content_type) return null;
  return {
    bytes: item.photo_data,
    contentType: item.photo_content_type,
  };
}

export async function createMarketplaceFactoryCatalogItem(
  workspaceUserId: string,
  input: {
    marketplaceAccountId: unknown;
    moduleKey: unknown;
    category: unknown;
    subcategory: unknown;
    gender: unknown;
    styleName: unknown;
    photoBytes: unknown;
  },
) {
  const marketplaceAccountId = requiredIdentifier(input.marketplaceAccountId, "Marketplace organization", 80);
  if (!isMarketplaceServiceModuleKey(input.moduleKey)) {
    throw new MarketplaceError("Choose a valid Marketplace master module.");
  }
  const moduleKey = input.moduleKey;
  const category = requiredText(input.category, "Category", 100);
  const subcategory = requiredText(input.subcategory, "Subcategory", 100);
  const gender = enumValue(input.gender, FACTORY_CATALOG_GENDERS, "gender");
  const styleName = requiredText(input.styleName, "Style name", 180);
  const photo = factoryCatalogPhoto(input.photoBytes);
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, async (tx) => {
    await requireEnabledMarketplaceServiceModule(tx, context.id, moduleKey);
    const item = await tx.marketplaceFactoryCatalogItem.create({
      data: {
        marketplace_account_id: context.id,
        module_key: moduleKey,
        created_by_user_id: workspaceUserId,
        category,
        subcategory,
        gender,
        style_name: styleName,
        photo_data: Uint8Array.from(photo.bytes),
        photo_content_type: photo.contentType,
      },
      select: {
        id: true,
        category: true,
        subcategory: true,
        gender: true,
        style_name: true,
      },
    });

    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "FACTORY_CATALOG_ITEM_CREATED",
        entity_type: "MarketplaceFactoryCatalogItem",
        entity_id: item.id,
        details: {
          category: item.category,
          subcategory: item.subcategory,
          gender: item.gender,
          styleName: item.style_name,
        },
      },
    });

    return item;
  });
}

export async function updateMarketplaceFactoryCatalogItem(
  workspaceUserId: string,
  input: {
    marketplaceAccountId: unknown;
    moduleKey: unknown;
    itemId: unknown;
    category: unknown;
    subcategory: unknown;
    gender: unknown;
    styleName: unknown;
    photoBytes?: unknown;
    removePhoto?: unknown;
  },
) {
  const marketplaceAccountId = requiredIdentifier(input.marketplaceAccountId, "Marketplace organization", 80);
  if (!isMarketplaceServiceModuleKey(input.moduleKey)) {
    throw new MarketplaceError("Choose a valid Marketplace master module.");
  }
  const moduleKey = input.moduleKey;
  const itemId = requiredIdentifier(input.itemId, "Factory Catalog item", 80);
  const category = requiredText(input.category, "Category", 100);
  const subcategory = requiredText(input.subcategory, "Subcategory", 100);
  const gender = enumValue(input.gender, FACTORY_CATALOG_GENDERS, "gender");
  const styleName = requiredText(input.styleName, "Style name", 180);
  if (input.removePhoto !== undefined && typeof input.removePhoto !== "boolean") {
    throw new MarketplaceError("Product photo removal confirmation is invalid.");
  }

  const hasPhotoBytes = input.photoBytes !== undefined && input.photoBytes !== null;
  const photo = hasPhotoBytes ? factoryCatalogPhoto(input.photoBytes) : null;
  const removePhoto = input.removePhoto === true;
  if (photo && removePhoto) {
    throw new MarketplaceError("Choose a new photo or remove the current photo, not both.");
  }

  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);
  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, async (tx) => {
    await requireEnabledMarketplaceServiceModule(tx, context.id, moduleKey);
    const before = await tx.marketplaceFactoryCatalogItem.findFirst({
      where: { id: itemId, marketplace_account_id: context.id, module_key: moduleKey },
      select: {
        id: true,
        category: true,
        subcategory: true,
        gender: true,
        style_name: true,
      },
    });
    if (!before) throw new MarketplaceError("This Factory Catalog item is not available to edit.");

    const data: Prisma.MarketplaceFactoryCatalogItemUpdateManyMutationInput = {
      category,
      subcategory,
      gender,
      style_name: styleName,
    };
    if (photo) {
      data.photo_data = Uint8Array.from(photo.bytes);
      data.photo_content_type = photo.contentType;
    } else if (removePhoto) {
      data.photo_data = null;
      data.photo_content_type = null;
    }

    const result = await tx.marketplaceFactoryCatalogItem.updateMany({
      where: { id: itemId, marketplace_account_id: context.id, module_key: moduleKey },
      data,
    });
    if (result.count !== 1) {
      throw new MarketplaceError("This Factory Catalog item is no longer available to edit.");
    }

    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "FACTORY_CATALOG_ITEM_UPDATED",
        entity_type: "MarketplaceFactoryCatalogItem",
        entity_id: itemId,
        details: {
          before: {
            category: before.category,
            subcategory: before.subcategory,
            gender: before.gender,
            styleName: before.style_name,
          },
          after: { category, subcategory, gender, styleName },
          photoChanged: Boolean(photo || removePhoto),
        },
      },
    });

    return { id: itemId };
  });
}

export async function deleteMarketplaceFactoryCatalogItem(
  workspaceUserId: string,
  marketplaceAccountId: string,
  itemId: string,
  moduleKeyValue: unknown,
) {
  const catalogItemId = requiredIdentifier(itemId, "Factory Catalog item", 80);
  if (!isMarketplaceServiceModuleKey(moduleKeyValue)) {
    throw new MarketplaceError("Choose a valid Marketplace master module.");
  }
  const moduleKey = moduleKeyValue;
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, async (tx) => {
    await requireEnabledMarketplaceServiceModule(tx, context.id, moduleKey);
    const item = await tx.marketplaceFactoryCatalogItem.findFirst({
      where: { id: catalogItemId, marketplace_account_id: context.id, module_key: moduleKey },
      select: {
        id: true,
        category: true,
        subcategory: true,
        gender: true,
        style_name: true,
      },
    });
    if (!item) throw new MarketplaceError("This Factory Catalog item is not available to delete.");

    const result = await tx.marketplaceFactoryCatalogItem.deleteMany({
      where: { id: catalogItemId, marketplace_account_id: context.id, module_key: moduleKey },
    });
    if (result.count !== 1) {
      throw new MarketplaceError("This Factory Catalog item is no longer available to delete.");
    }

    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "FACTORY_CATALOG_ITEM_DELETED",
        entity_type: "MarketplaceFactoryCatalogItem",
        entity_id: catalogItemId,
        details: {
          category: item.category,
          subcategory: item.subcategory,
          gender: item.gender,
          styleName: item.style_name,
        },
      },
    });
  });
}

export async function listOwnedMarketplaceRequirements(
  workspaceUserId: string,
  marketplaceAccountId: string,
  moduleKey?: MarketplaceServiceModuleKey,
) {
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, (tx) =>
    tx.marketplaceRequirement.findMany({
      where: {
        marketplace_account_id: context.id,
        ...(moduleKey ? { module_key: moduleKey } : {}),
      },
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
      take: OWNED_LIST_LIMIT,
      select: {
        id: true,
        category: true,
        title: true,
        description: true,
        required_quantity: true,
        unit: true,
        target_date: true,
        location_city: true,
        location_state: true,
        location_country: true,
        status: true,
        created_at: true,
        account: {
          select: {
            display_name: true,
          },
        },
      },
    }),
  );
}

export async function listMarketplaceInquiries(
  workspaceUserId: string,
  marketplaceAccountId: string,
  moduleKey?: MarketplaceServiceModuleKey,
) {
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  const inquiries = await withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, (tx) =>
    tx.marketplaceInquiry.findMany({
      where: {
        ...(moduleKey ? { module_key: moduleKey } : {}),
        OR: [
          { sender_account_id: context.id },
          { recipient_account_id: context.id },
        ],
      },
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
      take: OWNED_LIST_LIMIT,
      select: {
        id: true,
        listing_id: true,
        requirement_id: true,
        target_title: true,
        target_category: true,
        sender_account_name: true,
        recipient_account_name: true,
        message: true,
        response_message: true,
        responded_at: true,
        status: true,
        created_at: true,
        sender_account_id: true,
      },
    }),
  );

  return inquiries.map(({ sender_account_id, ...inquiry }) => ({
    ...inquiry,
    direction: sender_account_id === context.id ? "SENT" as const : "RECEIVED" as const,
  }));
}

export async function listPublicMarketplaceFactoryCapacityEntries(
  workspaceUserId: string,
  marketplaceAccountId: string,
  moduleKey?: MarketplaceServiceModuleKey,
) {
  return withMarketplaceAccessContext(prisma, workspaceUserId, (tx) =>
    tx.marketplaceFactoryCapacityEntry.findMany({
      where: {
        marketplace_account_id: marketplaceAccountId,
        ...(moduleKey ? { module_key: moduleKey } : {}),
        account: {
          is: {
            is_active: true,
            is_verified: true,
          },
        },
      },
      orderBy: [{ capacity_month: "asc" }, { id: "asc" }],
      take: 120,
      select: {
        id: true,
        capacity_month: true,
        total_capacity: true,
        booked_capacity: true,
        capacity_quantity: true,
        unit: true,
        notes: true,
      },
    }),
  );
}

export async function getMarketplaceListing(
  workspaceUserId: string,
  listingId: string,
  marketplaceAccountId?: string,
) {
  const publicListing = await withMarketplaceAccessContext(prisma, workspaceUserId, (tx) =>
    tx.marketplaceListing.findFirst({
      where: {
        id: listingId,
        status: MarketplaceListingStatus.PUBLISHED,
        account: {
          is: {
            is_active: true,
            is_verified: true,
          },
        },
      },
      select: {
        id: true,
        provider_type: true,
        category: true,
        title: true,
        description: true,
        brand_name: true,
        specifications: true,
        minimum_order_quantity: true,
        unit: true,
        capacity_month: true,
        capacity_quantity: true,
        price: true,
        currency: true,
        location_city: true,
        location_state: true,
        location_country: true,
        status: true,
        created_at: true,
        marketplace_account_id: true,
        account: {
          select: {
            display_name: true,
            email: true,
            mobile_number: true,
            gst_number: true,
            address_line_1: true,
            address_line_2: true,
            city: true,
            state: true,
            country: true,
            postal_code: true,
            company_profile: true,
            certifications_text: true,
            specialized_in_text: true,
            total_manpower: true,
            skilled_manpower: true,
            production_lines: true,
            factoryCatalogItems: {
              orderBy: [{ created_at: "desc" }, { id: "desc" }],
              take: 50,
              select: {
                id: true,
                category: true,
                subcategory: true,
                gender: true,
                style_name: true,
              },
            },
          },
        },
      },
    }),
  );
  if (publicListing || !marketplaceAccountId) return publicListing;

  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);
  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, (tx) =>
    tx.marketplaceListing.findFirst({
      where: {
        id: listingId,
        marketplace_account_id: context.id,
      },
      select: {
        id: true,
        provider_type: true,
        category: true,
        title: true,
        description: true,
        brand_name: true,
        specifications: true,
        minimum_order_quantity: true,
        unit: true,
        capacity_month: true,
        capacity_quantity: true,
        price: true,
        currency: true,
        location_city: true,
        location_state: true,
        location_country: true,
        status: true,
        created_at: true,
        marketplace_account_id: true,
        account: {
          select: {
            display_name: true,
            email: true,
            mobile_number: true,
            gst_number: true,
            address_line_1: true,
            address_line_2: true,
            city: true,
            state: true,
            country: true,
            postal_code: true,
            company_profile: true,
            certifications_text: true,
            specialized_in_text: true,
            total_manpower: true,
            skilled_manpower: true,
            production_lines: true,
            factoryCatalogItems: {
              orderBy: [{ created_at: "desc" }, { id: "desc" }],
              take: 50,
              select: {
                id: true,
                category: true,
                subcategory: true,
                gender: true,
                style_name: true,
              },
            },
          },
        },
      },
    }),
  );
}

export async function getMarketplaceRequirement(
  workspaceUserId: string,
  requirementId: string,
  marketplaceAccountId?: string,
) {
  const publicRequirement = await withMarketplaceAccessContext(prisma, workspaceUserId, (tx) =>
    tx.marketplaceRequirement.findFirst({
      where: {
        id: requirementId,
        status: MarketplaceRequirementStatus.OPEN,
        account: {
          is: {
            is_active: true,
            is_verified: true,
          },
        },
      },
      select: {
        id: true,
        category: true,
        title: true,
        description: true,
        required_quantity: true,
        unit: true,
        target_date: true,
        location_city: true,
        location_state: true,
        location_country: true,
        status: true,
        created_at: true,
        marketplace_account_id: true,
        account: {
          select: {
            display_name: true,
          },
        },
      },
    }),
  );
  if (publicRequirement || !marketplaceAccountId) return publicRequirement;

  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);
  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, (tx) =>
    tx.marketplaceRequirement.findFirst({
      where: {
        id: requirementId,
        marketplace_account_id: context.id,
      },
      select: {
        id: true,
        category: true,
        title: true,
        description: true,
        required_quantity: true,
        unit: true,
        target_date: true,
        location_city: true,
        location_state: true,
        location_country: true,
        status: true,
        created_at: true,
        marketplace_account_id: true,
        account: {
          select: {
            display_name: true,
          },
        },
      },
    }),
  );
}

export async function createMarketplaceListing(
  workspaceUserId: string,
  input: {
    marketplaceAccountId: unknown;
    moduleKey: unknown;
    providerType: unknown;
    category: unknown;
    title: unknown;
    description: unknown;
    brandName?: unknown;
    specifications?: unknown;
    minimumOrderQuantity?: unknown;
    unit?: unknown;
    capacityMonth?: unknown;
    capacityQuantity?: unknown;
    price?: unknown;
    currency?: unknown;
    locationCity?: unknown;
    locationState?: unknown;
    locationCountry?: unknown;
  },
) {
  const marketplaceAccountId = requiredIdentifier(input.marketplaceAccountId, "Organization", 80);
  if (!isMarketplaceServiceModuleKey(input.moduleKey)) {
    throw new MarketplaceError("Choose a valid Marketplace master module.");
  }
  const moduleKey = input.moduleKey;
  const providerType = enumValue(
    input.providerType,
    Object.values(MarketplaceProviderType),
    "provider type",
  );
  const category = categoryValue(input.category);
  const title = requiredText(input.title, "Title", 180);
  const description = requiredText(input.description, "Description", 5000);
  const brandName = optionalText(input.brandName, "Brand name", 120);
  const specifications = optionalText(input.specifications, "Specifications", 5000);
  const minimumOrderQuantity = positiveDecimal(input.minimumOrderQuantity, "Minimum order quantity", 11, 3);
  const unit = optionalText(input.unit, "Unit", 40);
  const capacityMonthText = optionalText(input.capacityMonth, "Capacity month", 7);
  if (providerType === MarketplaceProviderType.FACTORY) {
    if (!capacityMonthText || !/^\d{4}-\d{2}$/.test(capacityMonthText)) {
      throw new MarketplaceError("Enter a valid capacity month.");
    }
  }
  const capacityQuantity = positiveDecimal(input.capacityQuantity, "Available capacity", 11, 3);
  if (providerType === MarketplaceProviderType.FACTORY && (!capacityQuantity || !unit)) {
    throw new MarketplaceError("Enter the monthly capacity quantity and unit.");
  }
  if (Boolean(minimumOrderQuantity) !== Boolean(unit)) {
    if (providerType !== MarketplaceProviderType.FACTORY) {
      throw new MarketplaceError("Enter both a minimum order quantity and its unit.");
    }
  }
  const price = positiveDecimal(input.price, "Price", 12, 2);
  const currency = optionalText(input.currency, "Currency", 3) ?? "INR";
  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new MarketplaceError("Currency must be a three-letter code.");
  }
  const locationCity = optionalText(input.locationCity, "City", 100);
  const locationState = optionalText(input.locationState, "State", 100);
  const locationCountry = optionalText(input.locationCountry, "Country", 100);

  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);
  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, async (tx) => {
    await requireEnabledMarketplaceServiceModule(tx, context.id, moduleKey);
    const listing = await tx.marketplaceListing.create({
      data: {
        marketplace_account_id: context.id,
        module_key: moduleKey,
        created_by_user_id: workspaceUserId,
        provider_type: providerType,
        category,
        title,
        description,
        brand_name: brandName,
        specifications,
        minimum_order_quantity: minimumOrderQuantity,
        unit,
        capacity_month: providerType === MarketplaceProviderType.FACTORY ? capacityMonthText : null,
        capacity_quantity: providerType === MarketplaceProviderType.FACTORY ? capacityQuantity : null,
        price,
        currency,
        location_city: locationCity,
        location_state: locationState,
        location_country: locationCountry,
      },
      select: { id: true, category: true, provider_type: true },
    });

    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "LISTING_PUBLISHED",
        entity_type: "MarketplaceListing",
        entity_id: listing.id,
        details: {
          category: listing.category,
          provider_type: listing.provider_type,
        },
      },
    });

    return listing;
  });
}

export async function createMarketplaceRequirement(
  workspaceUserId: string,
  input: {
    marketplaceAccountId: unknown;
    moduleKey: unknown;
    category: unknown;
    title: unknown;
    description: unknown;
    requiredQuantity?: unknown;
    unit?: unknown;
    targetDate?: unknown;
    locationCity?: unknown;
    locationState?: unknown;
    locationCountry?: unknown;
  },
) {
  const marketplaceAccountId = requiredIdentifier(input.marketplaceAccountId, "Organization", 80);
  if (!isMarketplaceServiceModuleKey(input.moduleKey)) {
    throw new MarketplaceError("Choose a valid Marketplace master module.");
  }
  const moduleKey = input.moduleKey;
  const category = categoryValue(input.category);
  const title = requiredText(input.title, "Title", 180);
  const description = requiredText(input.description, "Description", 5000);
  const requiredQuantity = positiveDecimal(input.requiredQuantity, "Required quantity", 11, 3);
  const unit = optionalText(input.unit, "Unit", 40);
  if (Boolean(requiredQuantity) !== Boolean(unit)) {
    throw new MarketplaceError("Enter both a required quantity and its unit.");
  }

  let targetDate: Date | null = null;
  const targetDateText = optionalText(input.targetDate, "Target date", 10);
  if (targetDateText) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDateText)) {
      throw new MarketplaceError("Enter a valid target date.");
    }
    targetDate = new Date(`${targetDateText}T00:00:00.000Z`);
    if (Number.isNaN(targetDate.getTime()) || targetDate.toISOString().slice(0, 10) !== targetDateText) {
      throw new MarketplaceError("Enter a valid target date.");
    }
    if (targetDateText < new Date().toISOString().slice(0, 10)) {
      throw new MarketplaceError("Target date cannot be in the past.");
    }
  }

  const locationCity = optionalText(input.locationCity, "City", 100);
  const locationState = optionalText(input.locationState, "State", 100);
  const locationCountry = optionalText(input.locationCountry, "Country", 100);
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, async (tx) => {
    await requireEnabledMarketplaceServiceModule(tx, context.id, moduleKey);
    const requirement = await tx.marketplaceRequirement.create({
      data: {
        marketplace_account_id: context.id,
        module_key: moduleKey,
        created_by_user_id: workspaceUserId,
        category,
        title,
        description,
        required_quantity: requiredQuantity,
        unit,
        target_date: targetDate,
        location_city: locationCity,
        location_state: locationState,
        location_country: locationCountry,
      },
      select: { id: true, category: true },
    });

    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "REQUIREMENT_POSTED",
        entity_type: "MarketplaceRequirement",
        entity_id: requirement.id,
        details: {
          category: requirement.category,
        },
      },
    });

    return requirement;
  });
}

export async function createMarketplaceInquiry(
  workspaceUserId: string,
  input: {
    marketplaceAccountId: unknown;
    targetType: unknown;
    targetId: unknown;
    message: unknown;
  },
) {
  const marketplaceAccountId = requiredIdentifier(input.marketplaceAccountId, "Organization", 80);
  const targetType = enumValue(input.targetType, ["LISTING", "REQUIREMENT"] as const, "inquiry type");
  const targetId = requiredIdentifier(input.targetId, "Marketplace record", 80);
  const message = requiredText(input.message, "Message", 3000);
  const { context, account } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantMarketplaceContext(prisma, context.id, workspaceUserId, async (tx) => {
    let target: {
      listingId: string | null;
      requirementId: string | null;
      marketplaceAccountId: string;
      displayName: string;
      title: string;
      category: MarketplaceCategory;
      moduleKey: MarketplaceServiceModuleKey | null;
    } | null;

    if (targetType === "LISTING") {
      const listing = await tx.marketplaceListing.findFirst({
        where: {
          id: targetId,
          status: MarketplaceListingStatus.PUBLISHED,
          account: { is: { is_active: true, is_verified: true } },
        },
        select: {
          id: true,
          marketplace_account_id: true,
          module_key: true,
          title: true,
          category: true,
          account: { select: { display_name: true } },
        },
      });
      target = listing
        ? {
          listingId: listing.id,
          requirementId: null,
          marketplaceAccountId: listing.marketplace_account_id,
          displayName: listing.account.display_name,
          title: listing.title,
          category: listing.category,
          moduleKey: listing.module_key,
        }
        : null;
    } else {
      const requirement = await tx.marketplaceRequirement.findFirst({
        where: {
          id: targetId,
          status: MarketplaceRequirementStatus.OPEN,
          account: { is: { is_active: true, is_verified: true } },
        },
        select: {
          id: true,
          marketplace_account_id: true,
          module_key: true,
          title: true,
          category: true,
          account: { select: { display_name: true } },
        },
      });
      target = requirement
        ? {
          listingId: null,
          requirementId: requirement.id,
          marketplaceAccountId: requirement.marketplace_account_id,
          displayName: requirement.account.display_name,
          title: requirement.title,
          category: requirement.category,
          moduleKey: requirement.module_key,
        }
        : null;
    }

    if (!target) {
      throw new MarketplaceError("This Marketplace record is no longer open for inquiries.");
    }
    if (target.marketplaceAccountId === context.id) {
      throw new MarketplaceError("You cannot send an inquiry to your own organization.");
    }
    if (!target.moduleKey) {
      throw new MarketplaceError("This Marketplace record has not been assigned to a service module.");
    }
    await requireEnabledMarketplaceServiceModule(tx, context.id, target.moduleKey);

    const inquiry = await tx.marketplaceInquiry.create({
      data: {
        sender_account_id: context.id,
        recipient_account_id: target.marketplaceAccountId,
        module_key: target.moduleKey,
        created_by_user_id: workspaceUserId,
        listing_id: target.listingId,
        requirement_id: target.requirementId,
        target_title: target.title,
        target_category: target.category,
        sender_account_name: account.display_name,
        recipient_account_name: target.displayName,
        message,
      },
      select: { id: true, target_title: true },
    });

    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "INQUIRY_SENT",
        entity_type: "MarketplaceInquiry",
        entity_id: inquiry.id,
        details: {
          target_title: inquiry.target_title,
          target_type: targetType,
        },
      },
    });

    return inquiry;
  });
}

export async function archiveMarketplaceListing(
  workspaceUserId: string,
  marketplaceAccountId: string,
  listingId: string,
) {
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, async (tx) => {
    const result = await tx.marketplaceListing.updateMany({
      where: {
        id: listingId,
        marketplace_account_id: context.id,
        status: MarketplaceListingStatus.PUBLISHED,
      },
      data: { status: MarketplaceListingStatus.ARCHIVED },
    });
    if (result.count !== 1) {
      throw new MarketplaceError("This listing is not available to archive.");
    }

    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "LISTING_ARCHIVED",
        entity_type: "MarketplaceListing",
        entity_id: listingId,
        details: { status: MarketplaceListingStatus.ARCHIVED },
      },
    });
  });
}

export async function closeMarketplaceRequirement(
  workspaceUserId: string,
  marketplaceAccountId: string,
  requirementId: string,
) {
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, async (tx) => {
    const result = await tx.marketplaceRequirement.updateMany({
      where: {
        id: requirementId,
        marketplace_account_id: context.id,
        status: MarketplaceRequirementStatus.OPEN,
      },
      data: { status: MarketplaceRequirementStatus.CLOSED },
    });
    if (result.count !== 1) {
      throw new MarketplaceError("This requirement is not open.");
    }

    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "REQUIREMENT_CLOSED",
        entity_type: "MarketplaceRequirement",
        entity_id: requirementId,
        details: { status: MarketplaceRequirementStatus.CLOSED },
      },
    });
  });
}

export async function closeMarketplaceInquiry(
  workspaceUserId: string,
  marketplaceAccountId: string,
  inquiryId: string,
) {
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, async (tx) => {
    const result = await tx.marketplaceInquiry.updateMany({
      where: {
        id: inquiryId,
        status: { in: [MarketplaceInquiryStatus.OPEN, MarketplaceInquiryStatus.RESPONDED] },
        OR: [
          { sender_account_id: context.id },
          { recipient_account_id: context.id },
        ],
      },
      data: { status: MarketplaceInquiryStatus.CLOSED },
    });
    if (result.count !== 1) {
      throw new MarketplaceError("This inquiry is already closed or is not accessible.");
    }

    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "INQUIRY_CLOSED",
        entity_type: "MarketplaceInquiry",
        entity_id: inquiryId,
        details: { status: MarketplaceInquiryStatus.CLOSED },
      },
    });
  });
}

export async function respondToMarketplaceInquiry(
  workspaceUserId: string,
  input: {
    marketplaceAccountId: unknown;
    inquiryId: unknown;
    response: unknown;
  },
) {
  const marketplaceAccountId = requiredIdentifier(input.marketplaceAccountId, "Organization", 80);
  const inquiryId = requiredIdentifier(input.inquiryId, "Inquiry", 80);
  const response = requiredText(input.response, "Response", 3000);
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, async (tx) => {
    const result = await tx.marketplaceInquiry.updateMany({
      where: {
        id: inquiryId,
        recipient_account_id: context.id,
        status: MarketplaceInquiryStatus.OPEN,
        response_message: null,
      },
      data: {
        response_message: response,
        responded_by_user_id: workspaceUserId,
        responded_at: new Date(),
        status: MarketplaceInquiryStatus.RESPONDED,
      },
    });
    if (result.count !== 1) {
      throw new MarketplaceError("This inquiry has already been answered or is not accessible.");
    }

    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "INQUIRY_RESPONDED",
        entity_type: "MarketplaceInquiry",
        entity_id: inquiryId,
        details: { status: MarketplaceInquiryStatus.RESPONDED },
      },
    });
  });
}

function marketplaceDate(value: unknown, label: string): Date | null {
  const text = optionalText(value, label, 10);
  if (!text) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    throw new MarketplaceError(`${label} must be a valid date.`);
  }
  const date = new Date(`${text}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) {
    throw new MarketplaceError(`${label} must be a valid date.`);
  }
  return date;
}

export async function acceptMarketplaceListing(
  workspaceUserId: string,
  input: {
    marketplaceAccountId: unknown;
    listingId: unknown;
    quantity: unknown;
    unit: unknown;
    targetDate?: unknown;
    message: unknown;
  },
) {
  const marketplaceAccountId = requiredIdentifier(input.marketplaceAccountId, "Organization", 80);
  const listingId = requiredIdentifier(input.listingId, "Listing", 80);
  const quantity = positiveDecimal(input.quantity, "Acceptance quantity", 11, 3);
  if (!quantity) throw new MarketplaceError("Acceptance quantity is required.");
  const unit = requiredText(input.unit, "Unit", 40);
  const targetDate = marketplaceDate(input.targetDate, "Required date");
  const message = requiredText(input.message, "Acceptance message", 3000);
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, async (tx) => {
    const listing = await tx.marketplaceListing.findFirst({
      where: {
        id: listingId,
        status: MarketplaceListingStatus.PUBLISHED,
        account: { is: { is_active: true, is_verified: true } },
      },
      select: {
        id: true,
        marketplace_account_id: true,
        module_key: true,
        title: true,
      },
    });
    if (!listing) throw new MarketplaceError("This listing is no longer available.");
    if (!listing.module_key) {
      throw new MarketplaceError("This listing has not been assigned to a service module.");
    }
    await requireEnabledMarketplaceServiceModule(tx, context.id, listing.module_key);
    const existing = await tx.marketplaceAcceptance.findFirst({
      where: {
        listing_id: listingId,
        customer_account_id: context.id,
        status: { not: MarketplaceAcceptanceStatus.CANCELLED },
      },
      select: { id: true },
    });
    if (existing) throw new MarketplaceError("This listing has already been accepted by your organization.");

    const acceptance = await tx.marketplaceAcceptance.create({
      data: {
        listing_id: listingId,
        module_key: listing.module_key,
        customer_account_id: context.id,
        supplier_account_id: listing.marketplace_account_id,
        created_by_user_id: workspaceUserId,
        quantity,
        unit,
        target_date: targetDate,
        customer_message: message,
      },
      select: { id: true },
    });

    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "LISTING_ACCEPTED",
        entity_type: "MarketplaceAcceptance",
        entity_id: acceptance.id,
        details: { listing_id: listingId, listing_title: listing.title },
      },
    });

    return acceptance;
  });
}

export async function listCustomerMarketplaceAcceptances(
  workspaceUserId: string,
  marketplaceAccountId: string,
  moduleKey?: MarketplaceServiceModuleKey,
) {
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);
  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, (tx) =>
    tx.marketplaceAcceptance.findMany({
      where: {
        customer_account_id: context.id,
        ...(moduleKey ? { module_key: moduleKey } : {}),
      },
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
      take: OWNED_LIST_LIMIT,
      include: {
        listing: { select: { title: true, brand_name: true, currency: true } },
        supplierAccount: { select: { display_name: true } },
        salesConfirmations: true,
      },
    }),
  );
}

export async function listSupplierMarketplaceAcceptances(
  workspaceUserId: string,
  marketplaceAccountId: string,
  moduleKey?: MarketplaceServiceModuleKey,
) {
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);
  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, (tx) =>
    tx.marketplaceAcceptance.findMany({
      where: {
        supplier_account_id: context.id,
        status: MarketplaceAcceptanceStatus.PENDING,
        ...(moduleKey ? { module_key: moduleKey } : {}),
      },
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
      take: OWNED_LIST_LIMIT,
      include: {
        listing: { select: { title: true, brand_name: true } },
        customerAccount: { select: { display_name: true } },
        salesConfirmations: true,
      },
    }),
  );
}

export async function issueMarketplaceSalesConfirmation(
  workspaceUserId: string,
  input: {
    marketplaceAccountId: unknown;
    acceptanceId: unknown;
    confirmationNumber: unknown;
    quantity: unknown;
    unit: unknown;
    price: unknown;
    currency: unknown;
    deliveryDate?: unknown;
    terms: unknown;
  },
) {
  const marketplaceAccountId = requiredIdentifier(input.marketplaceAccountId, "Organization", 80);
  const acceptanceId = requiredIdentifier(input.acceptanceId, "Acceptance", 80);
  const confirmationNumber = requiredText(input.confirmationNumber, "Confirmation number", 80);
  const quantity = positiveDecimal(input.quantity, "Confirmed quantity", 11, 3);
  const unit = requiredText(input.unit, "Unit", 40);
  const price = positiveDecimal(input.price, "Confirmed price", 12, 2);
  if (!quantity || !price) throw new MarketplaceError("Quantity and price are required.");
  const currency = requiredText(input.currency, "Currency", 3).toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) throw new MarketplaceError("Currency must be a three-letter code.");
  const deliveryDate = marketplaceDate(input.deliveryDate, "Delivery date");
  const terms = requiredText(input.terms, "Confirmation terms", 5000);
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, async (tx) => {
    const acceptance = await tx.marketplaceAcceptance.findFirst({
      where: {
        id: acceptanceId,
        supplier_account_id: context.id,
        status: MarketplaceAcceptanceStatus.PENDING,
        salesConfirmations: { none: {} },
      },
      select: {
        id: true,
        customer_account_id: true,
        supplier_account_id: true,
        module_key: true,
      },
    });
    if (!acceptance) throw new MarketplaceError("This acceptance is not available for confirmation.");
    if (!acceptance.module_key) {
      throw new MarketplaceError("This acceptance has not been assigned to a service module.");
    }
    await requireEnabledMarketplaceServiceModule(tx, context.id, acceptance.module_key);

    const confirmation = await tx.marketplaceSalesConfirmation.create({
      data: {
        acceptance_id: acceptance.id,
        module_key: acceptance.module_key,
        supplier_account_id: acceptance.supplier_account_id,
        customer_account_id: acceptance.customer_account_id,
        issued_by_user_id: workspaceUserId,
        confirmation_number: confirmationNumber,
        quantity,
        unit,
        price,
        currency,
        delivery_date: deliveryDate,
        terms,
      },
      select: { id: true, confirmation_number: true },
    });
    await tx.marketplaceAcceptance.update({
      where: { id: acceptance.id },
      data: { status: MarketplaceAcceptanceStatus.ACCEPTED },
    });
    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "SALES_CONFIRMATION_ISSUED",
        entity_type: "MarketplaceSalesConfirmation",
        entity_id: confirmation.id,
        details: { confirmation_number: confirmation.confirmation_number, acceptance_id: acceptance.id },
      },
    });
    return confirmation;
  });
}

export async function listMarketplacePurchaseOrders(
  workspaceUserId: string,
  marketplaceAccountId: string,
  role: "CUSTOMER" | "SUPPLIER",
  moduleKey?: MarketplaceServiceModuleKey,
) {
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);
  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, (tx) =>
    tx.marketplacePurchaseOrder.findMany({
      where: role === "CUSTOMER"
        ? { customer_account_id: context.id, ...(moduleKey ? { module_key: moduleKey } : {}) }
        : { supplier_account_id: context.id, ...(moduleKey ? { module_key: moduleKey } : {}) },
      orderBy: [{ submitted_at: "desc" }, { id: "desc" }],
      take: OWNED_LIST_LIMIT,
      include: {
        confirmation: {
          include: {
            acceptance: {
              include: {
                listing: { select: { title: true, brand_name: true } },
              },
            },
          },
        },
        customerAccount: { select: { display_name: true } },
        supplierAccount: { select: { display_name: true } },
      },
    }),
  );
}

export async function listMarketplaceSalesConfirmations(
  workspaceUserId: string,
  marketplaceAccountId: string,
  role: "CUSTOMER" | "SUPPLIER",
  moduleKey?: MarketplaceServiceModuleKey,
) {
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);
  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, (tx) =>
    tx.marketplaceSalesConfirmation.findMany({
      where: role === "CUSTOMER"
        ? { customer_account_id: context.id, ...(moduleKey ? { module_key: moduleKey } : {}) }
        : { supplier_account_id: context.id, ...(moduleKey ? { module_key: moduleKey } : {}) },
      orderBy: [{ issued_at: "desc" }, { id: "desc" }],
      take: OWNED_LIST_LIMIT,
      include: {
        acceptance: {
          include: {
            listing: { select: { title: true, brand_name: true } },
          },
        },
        customerAccount: { select: { display_name: true } },
        supplierAccount: { select: { display_name: true } },
        purchaseOrders: { select: { id: true, purchase_order_number: true, status: true } },
      },
    }),
  );
}

export async function submitMarketplacePurchaseOrder(
  workspaceUserId: string,
  input: {
    marketplaceAccountId: unknown;
    confirmationId: unknown;
    purchaseOrderNumber: unknown;
    quantity: unknown;
    unit: unknown;
    price: unknown;
    currency: unknown;
    deliveryDate?: unknown;
    notes: unknown;
  },
) {
  const marketplaceAccountId = requiredIdentifier(input.marketplaceAccountId, "Organization", 80);
  const confirmationId = requiredIdentifier(input.confirmationId, "Confirmation", 80);
  const purchaseOrderNumber = requiredText(input.purchaseOrderNumber, "Purchase order number", 80);
  const quantity = positiveDecimal(input.quantity, "Purchase order quantity", 11, 3);
  const unit = requiredText(input.unit, "Unit", 40);
  const price = positiveDecimal(input.price, "Purchase order price", 12, 2);
  if (!quantity || !price) throw new MarketplaceError("Quantity and price are required.");
  const currency = requiredText(input.currency, "Currency", 3).toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) throw new MarketplaceError("Currency must be a three-letter code.");
  const deliveryDate = marketplaceDate(input.deliveryDate, "Delivery date");
  const notes = requiredText(input.notes, "Purchase order notes", 5000);
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, async (tx) => {
    const confirmation = await tx.marketplaceSalesConfirmation.findFirst({
      where: {
        id: confirmationId,
        customer_account_id: context.id,
        status: MarketplaceSalesConfirmationStatus.ISSUED,
      },
      select: {
        id: true,
        supplier_account_id: true,
        customer_account_id: true,
        module_key: true,
      },
    });
    if (!confirmation) throw new MarketplaceError("This sales confirmation is not available for purchase order submission.");
    if (!confirmation.module_key) {
      throw new MarketplaceError("This sales confirmation has not been assigned to a service module.");
    }
    await requireEnabledMarketplaceServiceModule(tx, context.id, confirmation.module_key);

    const existing = await tx.marketplacePurchaseOrder.findUnique({
      where: { confirmation_id: confirmationId },
      select: { id: true },
    });
    if (existing) throw new MarketplaceError("A purchase order has already been submitted for this confirmation.");

    const purchaseOrder = await tx.marketplacePurchaseOrder.create({
      data: {
        confirmation_id: confirmation.id,
        module_key: confirmation.module_key,
        customer_account_id: confirmation.customer_account_id,
        supplier_account_id: confirmation.supplier_account_id,
        submitted_by_user_id: workspaceUserId,
        purchase_order_number: purchaseOrderNumber,
        quantity,
        unit,
        price,
        currency,
        delivery_date: deliveryDate,
        notes,
      },
      select: { id: true, purchase_order_number: true },
    });
    await tx.marketplaceSalesConfirmation.update({
      where: { id: confirmation.id },
      data: { status: MarketplaceSalesConfirmationStatus.ACCEPTED },
    });
    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "PURCHASE_ORDER_SUBMITTED",
        entity_type: "MarketplacePurchaseOrder",
        entity_id: purchaseOrder.id,
        details: {
          purchase_order_number: purchaseOrder.purchase_order_number,
          confirmation_id: confirmation.id,
        },
      },
    });
    return purchaseOrder;
  });
}
export async function submitDirectMarketplacePurchaseOrder(
  workspaceUserId: string,
  input: {
    marketplaceAccountId: unknown;
    confirmationId: unknown;
  },
) {
  const marketplaceAccountId = requiredIdentifier(input.marketplaceAccountId, "Organization", 80);
  const confirmationId = requiredIdentifier(input.confirmationId, "Confirmation", 80);
  const { context } = await authorizeMarketplaceAccount(workspaceUserId, marketplaceAccountId);

  return withTenantContext(prisma, context.id, workspaceUserId, "MARKETPLACE", null, async (tx) => {
    const confirmation = await tx.marketplaceSalesConfirmation.findFirst({
      where: {
        id: confirmationId,
        customer_account_id: context.id,
        status: MarketplaceSalesConfirmationStatus.ISSUED,
      },
      select: {
        id: true,
        supplier_account_id: true,
        customer_account_id: true,
        quantity: true,
        unit: true,
        price: true,
        currency: true,
        delivery_date: true,
        module_key: true,
      },
    });
    if (!confirmation) throw new MarketplaceError("This factory quote is not available.");
    if (!confirmation.module_key) {
      throw new MarketplaceError("This factory quote has not been assigned to a service module.");
    }
    await requireEnabledMarketplaceServiceModule(tx, context.id, confirmation.module_key);

    const existing = await tx.marketplacePurchaseOrder.findUnique({
      where: { confirmation_id: confirmationId },
      select: { id: true },
    });
    if (existing) throw new MarketplaceError("A purchase order has already been sent for this quote.");

    const purchaseOrderNumber = `MPO-${Date.now().toString().slice(-10)}`;
    const purchaseOrder = await tx.marketplacePurchaseOrder.create({
      data: {
        confirmation_id: confirmation.id,
        module_key: confirmation.module_key,
        customer_account_id: confirmation.customer_account_id,
        supplier_account_id: confirmation.supplier_account_id,
        submitted_by_user_id: workspaceUserId,
        purchase_order_number: purchaseOrderNumber,
        quantity: confirmation.quantity,
        unit: confirmation.unit,
        price: confirmation.price,
        currency: confirmation.currency,
        delivery_date: confirmation.delivery_date,
        notes: "Purchase order sent directly from Marketplace.",
      },
      select: { id: true, purchase_order_number: true },
    });
    await tx.marketplaceSalesConfirmation.update({
      where: { id: confirmation.id },
      data: { status: MarketplaceSalesConfirmationStatus.ACCEPTED },
    });
    await tx.marketplaceAuditEvent.create({
      data: {
        marketplace_account_id: context.id,
        user_id: workspaceUserId,
        action: "PURCHASE_ORDER_SENT",
        entity_type: "MarketplacePurchaseOrder",
        entity_id: purchaseOrder.id,
        details: {
          purchase_order_number: purchaseOrder.purchase_order_number,
          confirmation_id: confirmation.id,
          direct_action: true,
        },
      },
    });
    return purchaseOrder;
  });
}
