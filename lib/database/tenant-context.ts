import { Prisma, PrismaClient } from "@prisma/client";

export async function withTenantContext<T>(
  prisma: PrismaClient,
  organizationId: string,
  actorId: string | null,
  sourceContext: string,
  requestId: string | null,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  if (!organizationId.trim()) {
    throw new Error("Tenant context requires an organization ID.");
  }

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.organization_id', ${organizationId}, true)`;
    await tx.$executeRaw`SELECT set_config('app.marketplace_account_id', '', true)`;
    await tx.$executeRaw`SELECT set_config('app.user_id', ${actorId ?? ""}, true)`;
    await tx.$executeRaw`SELECT set_config('app.actor_type', ${actorId ? "USER" : "SYSTEM_JOB"}, true)`;
    await tx.$executeRaw`SELECT set_config('app.source_context', ${sourceContext}, true)`;
    await tx.$executeRaw`SELECT set_config('app.request_id', ${requestId ?? ""}, true)`;
    await tx.$executeRaw`SELECT set_config('app.bypass_rls', 'false', true)`;
    await tx.$executeRaw`SELECT set_config('app.marketplace_access', 'false', true)`;
    return fn(tx);
  });
}

export async function withMarketplaceAccessContext<T>(
  prisma: PrismaClient,
  actorId: string,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  if (!actorId.trim()) {
    throw new Error("Marketplace access requires an authenticated user.");
  }

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.organization_id', '', true)`;
    await tx.$executeRaw`SELECT set_config('app.marketplace_account_id', '', true)`;
    await tx.$executeRaw`SELECT set_config('app.user_id', ${actorId}, true)`;
    await tx.$executeRaw`SELECT set_config('app.actor_type', 'USER', true)`;
    await tx.$executeRaw`SELECT set_config('app.source_context', 'MARKETPLACE', true)`;
    await tx.$executeRaw`SELECT set_config('app.request_id', '', true)`;
    await tx.$executeRaw`SELECT set_config('app.bypass_rls', 'false', true)`;
    await tx.$executeRaw`SELECT set_config('app.marketplace_access', 'true', true)`;
    return fn(tx);
  }, { timeout: 15000 });
}

export async function withPublicMarketplaceReadContext<T>(
  prisma: PrismaClient,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT
        set_config('app.organization_id', '', true),
        set_config('app.marketplace_account_id', '', true),
        set_config('app.user_id', 'PUBLIC_MARKETPLACE', true),
        set_config('app.actor_type', 'PUBLIC', true),
        set_config('app.source_context', 'PUBLIC_MARKETPLACE_READ', true),
        set_config('app.request_id', '', true),
        set_config('app.bypass_rls', 'false', true),
        set_config('app.marketplace_access', 'true', true)
    `;
    return fn(tx);
  }, { timeout: 15000 });
}

export async function withMarketplaceAccountContext<T>(
  prisma: PrismaClient,
  marketplaceAccountId: string,
  actorId: string,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  if (!marketplaceAccountId.trim() || !actorId.trim()) {
    throw new Error("Marketplace account context requires an account and authenticated user.");
  }

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.organization_id', '', true)`;
    await tx.$executeRaw`SELECT set_config('app.marketplace_account_id', ${marketplaceAccountId}, true)`;
    await tx.$executeRaw`SELECT set_config('app.user_id', ${actorId}, true)`;
    await tx.$executeRaw`SELECT set_config('app.actor_type', 'USER', true)`;
    await tx.$executeRaw`SELECT set_config('app.source_context', 'MARKETPLACE', true)`;
    await tx.$executeRaw`SELECT set_config('app.request_id', '', true)`;
    await tx.$executeRaw`SELECT set_config('app.bypass_rls', 'false', true)`;
    await tx.$executeRaw`SELECT set_config('app.marketplace_access', 'true', true)`;
    return fn(tx);
  }, { timeout: 15000 });
}

export async function withTenantMarketplaceContext<T>(
  prisma: PrismaClient,
  organizationId: string,
  actorId: string,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  if (!organizationId.trim() || !actorId.trim()) {
    throw new Error("Marketplace tenant context requires an organization and authenticated user.");
  }

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.organization_id', ${organizationId}, true)`;
    await tx.$executeRaw`SELECT set_config('app.marketplace_account_id', '', true)`;
    await tx.$executeRaw`SELECT set_config('app.user_id', ${actorId}, true)`;
    await tx.$executeRaw`SELECT set_config('app.actor_type', 'USER', true)`;
    await tx.$executeRaw`SELECT set_config('app.source_context', 'MARKETPLACE', true)`;
    await tx.$executeRaw`SELECT set_config('app.request_id', '', true)`;
    await tx.$executeRaw`SELECT set_config('app.bypass_rls', 'false', true)`;
    await tx.$executeRaw`SELECT set_config('app.marketplace_access', 'true', true)`;
    return fn(tx);
  });
}
