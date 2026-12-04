"use client";

import { useActionState, type ComponentType } from "react";
import { Building2, Factory, PackageCheck, Ruler, Scissors } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import {
  MARKETPLACE_SERVICE_MODULES,
  type MarketplaceServiceModuleDefinition,
} from "@/lib/services/marketplace/marketplace-service-module-catalog";
import {
  setMarketplaceServiceModuleEnabledAction,
  type MarketplaceActionState,
} from "../../_actions/marketplace-actions";

type MarketplaceServiceModuleCardProps = {
  workspaceId: string;
  marketplaceAccountId: string;
  module: MarketplaceServiceModuleDefinition;
  isEnabled: boolean;
};

const serviceIcons: Record<MarketplaceServiceModuleDefinition["key"], ComponentType<{ className?: string }>> = {
  BULK_ORDERS: PackageCheck,
  SAMPLE_ORDERS: Scissors,
  BULK_FACTORY: Factory,
  SAMPLE_FACTORY: Scissors,
  CAD_PATTERN: Ruler,
};

function MarketplaceServiceModuleCard({
  workspaceId,
  marketplaceAccountId,
  module,
  isEnabled,
}: MarketplaceServiceModuleCardProps) {
  const action = setMarketplaceServiceModuleEnabledAction.bind(null, workspaceId);
  const [state, formAction, pending] = useActionState<MarketplaceActionState, FormData>(action, {});
  const ServiceIcon = serviceIcons[module.key];

  return (
    <Card className="flex min-w-0 flex-col gap-4 p-5">
      <form action={formAction} className="flex min-w-0 flex-1 flex-col gap-4">
        <input type="hidden" name="marketplaceAccountId" value={marketplaceAccountId} />
        <input type="hidden" name="moduleKey" value={module.key} />
        <input type="hidden" name="isEnabled" value={String(!isEnabled)} />
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--erp-border)] bg-[var(--erp-surface-soft)] text-[var(--erp-brand)]">
            <ServiceIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge>{isEnabled ? "ACTIVE" : "AVAILABLE"}</Badge>
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-semibold">{module.name}</h4>
          <p className="mt-1 text-sm text-[var(--erp-muted)]">{module.description}</p>
        </div>
        <Button
          type="submit"
          variant={isEnabled ? "secondary" : "primary"}
          aria-label={`${isEnabled ? "Deactivate" : "Activate"} ${module.name}`}
          aria-pressed={isEnabled}
          disabled={pending || !marketplaceAccountId}
        >
          {pending ? "Saving..." : isEnabled ? "Deactivate" : "Activate"}
        </Button>
      </form>
      {state.error ? <p role="alert" className="text-sm text-[var(--erp-danger)]">{state.error}</p> : null}
      {state.success ? <p role="status" className="text-sm text-[var(--erp-success)]">{state.success}</p> : null}
    </Card>
  );
}

export default function MarketplaceServiceModuleActivator({
  workspaceId,
  marketplaceAccountId,
  enabledModuleKeys,
}: {
  workspaceId: string;
  marketplaceAccountId: string | null;
  enabledModuleKeys: MarketplaceServiceModuleDefinition["key"][];
}) {
  const groupIcons = {
    "I Need Orders": Factory,
    "I Need a Factory": Building2,
  } as const;
  const groupDescriptions = {
    "I Need Orders": "Services for factories looking for brand orders.",
    "I Need a Factory": "Services for brands looking for manufacturing partners.",
  } as const;
  const groups = ["I Need Orders", "I Need a Factory"] as const;

  return (
    <section className="space-y-4" aria-label="Marketplace master modules">
      <header>
        <p className="erp-eyebrow">Marketplace</p>
        <h2 className="erp-section-heading">Marketplace master modules</h2>
        <p className="mt-1 text-sm text-[var(--erp-muted)]">
          Enable the Marketplace services this account needs. Changes are saved for authorized account members.
        </p>
      </header>

      {!marketplaceAccountId ? (
        <p role="alert" className="rounded-xl border border-[var(--erp-border)] bg-[var(--erp-surface)] p-4 text-sm text-[var(--erp-muted)]">
          No active Marketplace account is available to manage. Ask an existing account manager for access.
        </p>
      ) : null}

      {groups.map((group) => {
        const GroupIcon = groupIcons[group];

        return (
          <section key={group} className="space-y-3" aria-label={group}>
            <header className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--erp-border)] bg-[var(--erp-surface)] text-[var(--erp-brand)]">
                <GroupIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-base font-semibold">{group}</h3>
                <p className="mt-1 text-sm text-[var(--erp-muted)]">{groupDescriptions[group]}</p>
              </div>
            </header>

            <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {MARKETPLACE_SERVICE_MODULES.filter((module) => module.group === group).map((module) => (
                <MarketplaceServiceModuleCard
                  key={module.key}
                  workspaceId={workspaceId}
                  marketplaceAccountId={marketplaceAccountId ?? ""}
                  module={module}
                  isEnabled={enabledModuleKeys.includes(module.key)}
                />
              ))}
            </div>
          </section>
        );
      })}
    </section>
  );
}
