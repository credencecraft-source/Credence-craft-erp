import Link from "next/link";
import { ArrowRight, Building2, ShoppingBag } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";

export default function WorkspaceModuleSelector({
  workspaceId,
}: {
  workspaceId: string;
}) {
  return (
    <section aria-labelledby="workspace-modules-heading" className="space-y-5">
      <div>
        <p className="erp-eyebrow">Your workspace</p>
        <h2 id="workspace-modules-heading" className="text-2xl font-semibold text-[var(--erp-text)]">
          Choose where to work
        </h2>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Link
          href={`/workspace/${workspaceId}/erp`}
          aria-label="Open ERP organization directory"
          className="group block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--erp-brand)] lg:col-span-2"
        >
          <Card className="flex h-full min-h-64 flex-col justify-between gap-6 border-[var(--erp-brand)]/30 bg-[var(--erp-brand-soft)] transition group-hover:border-[var(--erp-brand)] group-hover:shadow-md">
            <div className="flex items-center justify-between gap-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--erp-brand)] text-white shadow-sm">
                <Building2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <Badge>Primary module</Badge>
            </div>
            <div className="max-w-2xl space-y-3">
              <h3 className="text-2xl font-semibold text-[var(--erp-text)] sm:text-3xl">ERP</h3>
              <p className="max-w-xl text-sm leading-6 text-[var(--erp-muted)] sm:text-base">
                Your central workspace for organizations and the ERP tools that run your business.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[var(--erp-brand)]">
              Open ERP <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Card>
        </Link>

        <Link
          href={`/workspace/${workspaceId}/marketplace`}
          aria-label="Open Marketplace"
          className="group block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--erp-brand)]"
        >
          <Card className="flex h-full min-h-64 flex-col justify-between gap-6 transition group-hover:border-[var(--erp-brand)] group-hover:shadow-md">
            <div className="flex items-center justify-between gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--erp-surface-soft)] text-[var(--erp-brand)]">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge>Marketplace</Badge>
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-[var(--erp-text)]">Marketplace</h3>
              <p className="text-sm text-[var(--erp-muted)]">
                Find verified brands, factories, material suppliers, and service providers.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[var(--erp-brand)]">
              Open Marketplace <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Card>
        </Link>
      </div>
    </section>
  );
}
