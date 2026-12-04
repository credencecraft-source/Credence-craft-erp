"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  ChevronDown,
} from "lucide-react";
import Sidebar from "@/components/ui/Sidebar";
import Button from "@/components/ui/Button";
import NavigationLinkStatus from "@/components/ui/navigation-link-status";
import { shouldShowPlatformNavigationSection } from "@/lib/auth/platform-navigation-access";

type NavigationItem = {
  label: string;
  href?: string;
  children?: NavigationItem[];
};

const NAV_SECTIONS: Array<{ title: string; items: NavigationItem[]; directItem?: boolean }> = [
  {
    title: "CMO",
    items: [
      { label: "Leads", href: "/platform/leads" },
      { label: "Sales team", href: "/platform/leads/sales-team" },
      { label: "Organisations", href: "/platform/organisations" },
      { label: "Subscriptions", href: "/platform/subscriptions" },
      { label: "Workspace Users", href: "/platform/workspace-users" },
      { label: "Campaigns", href: "/platform/campaigns" },
    ],
  },
  {
    title: "Sales",
    items: [
      { label: "Leads", href: "/platform/leads" },
      { label: "Campaigns", href: "/platform/campaigns" },
    ],
  },
  {
    title: "CTO",
    items: [
      { label: "AI Settings", href: "/platform/ai-control-panel" },
    ],
  },
  {
    title: "Masters",
    items: [
      { label: "Business Types", href: "/platform/business-types" },
      { label: "Segments", href: "/platform/segments" },
      { label: "Tags", href: "/platform/tags" },
      { label: "Plans", href: "/platform/plan/workspace" },
    ],
  },
  {
    title: "Support",
    items: [
      { label: "Support Tickets", href: "/platform/support-tickets" },
    ],
  },
  {
    title: "Legacy Management",
    directItem: true,
    items: [
      { label: "Legacy Management", href: "/platform/legacy-management" },
    ],
  },
  {
    title: "Settings",
    items: [
      { label: "Email and OTP", href: "/platform/settings/email" },
      {
        label: "Mobile OTP (MSG91)",
        href: "/platform/settings/mobile-otp",
      },
      { label: "Databases", href: "/platform/databases" },
      { label: "WhatsApp API", href: "/platform/whatsapp" },
      { label: "Platform access", href: "/platform/settings/access" },
    ],
  },
];

export default function PlatformRootLayoutClient({
  accessLabel,
  isSuperAdminView,
  canManageAccounts,
  canAccessConfiguration,
  canAccessLeadsAndSubscriptions,
  canAccessLeads,
  canManageSalesTeam,
  canAccessWorkspace,
  canAccessWorkspaceUsers,
  canAccessSupport,
  canAccessLegacyManagement,
  canAccessOrganizations,
  canAccessCampaigns,
  canAccessAISettings,
  attentionCounts,
}: {
  accessLabel: string;
  isSuperAdminView: boolean;
  canManageAccounts: boolean;
  canAccessConfiguration: boolean;
  canAccessLeadsAndSubscriptions: boolean;
  canAccessLeads: boolean;
  canManageSalesTeam: boolean;
  canAccessWorkspace: boolean;
  canAccessWorkspaceUsers: boolean;
  canAccessSupport: boolean;
  canAccessLegacyManagement: boolean;
  canAccessOrganizations: boolean;
  canAccessCampaigns: boolean;
  canAccessAISettings: boolean;
  attentionCounts: {
    openTickets: number;
    pendingOrganizations: number;
    pendingSubscriptions: number;
    total: number;
  };
}) {
  const pathname = usePathname();
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const toggleSection = (title: string, isOpen: boolean) => {
    setOpenSections((prev) => ({
      ...prev,
      [title]: !isOpen,
    }));
  };

  const isItemCurrent = (item: NavigationItem): boolean =>
    Boolean(
      (item.href && (pathname === item.href || pathname.startsWith(`${item.href}/`))) ||
      item.children?.some(isItemCurrent),
    );

  const renderNavigationItems = (items: NavigationItem[]): ReactNode =>
    items.map((item) => {
      if (item.children) {
        return (
          <div key={item.label} className="space-y-1 pt-2">
            <p className="px-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {item.label}
            </p>
            <div className="ml-2 border-l border-slate-800 pl-2">
              {renderNavigationItems(item.children)}
            </div>
          </div>
        );
      }
      if (!item.href) return null;

      const isCurrentPage = pathname === item.href || pathname.startsWith(`${item.href}/`);
      const attentionCount = item.href === "/platform/support-tickets"
        ? attentionCounts.openTickets
        : item.href === "/platform/organisations"
          ? attentionCounts.pendingOrganizations
          : item.href === "/platform/subscriptions"
            ? attentionCounts.pendingSubscriptions
            : 0;

      return (
        <div key={item.href}>
          <Link
            href={item.href}
            aria-label={item.label}
            aria-current={isCurrentPage ? "page" : undefined}
            title={item.label}
            className={`flex items-center gap-3 px-2 py-2 text-sm font-normal transition-colors ${
              isCurrentPage
                ? "rounded-md bg-[var(--erp-brand)] font-medium text-white"
                : "text-slate-200 hover:rounded-md hover:bg-slate-800 hover:text-white"
            }`}
          >
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${isCurrentPage ? "bg-white" : "bg-slate-500"}`}
              aria-hidden="true"
            />
            <span className="hidden whitespace-nowrap group-data-[expanded=true]:block">
              {item.label}
            </span>
            <NavigationLinkStatus expanded={true} />
            {attentionCount > 0 && (
              <span
                aria-label={`${attentionCount} items need attention`}
                className="ml-auto rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold leading-none text-slate-950"
              >
                {attentionCount}
              </span>
            )}
          </Link>
        </div>
      );
    });

  const visibleSections = NAV_SECTIONS.filter((section) => {
    if (!shouldShowPlatformNavigationSection(section.title, isSuperAdminView)) {
      return false;
    }

    if (!isSuperAdminView && canManageAccounts) {
      return section.title === "Masters" || section.title === "Settings";
    }

    if (section.title === "Support") {
      return canAccessSupport;
    }
    if (section.title === "Legacy Management") {
      return canAccessLegacyManagement;
    }

    if (section.title === "CMO") {
      return canAccessLeadsAndSubscriptions &&
        !canManageAccounts &&
        (canAccessOrganizations || canAccessCampaigns);
    }
    if (section.title === "CTO") {
      return canAccessAISettings;
    }
    if (section.title === "Sales") {
      return canAccessLeads && !canAccessLeadsAndSubscriptions && !canManageAccounts;
    }
    if (section.title === "Subscriptions") {
      return canAccessConfiguration;
    }
    if (section.title === "Masters" && isSuperAdminView) {
      return false;
    }
    return (
      (!isSuperAdminView || section.title !== "Support") &&
      (isSuperAdminView && section.title === "Settings"
        ? true
        : canAccessConfiguration ||
          !["Masters", "Settings"].includes(section.title))
    );
  });

  return (
    <Sidebar className="group erp-platform-shell border-slate-800 bg-slate-950 text-slate-200 shadow-none">
      <div className="mb-3 flex items-center gap-2.5 border-b border-slate-800 p-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--erp-brand)] text-white">
          <Building2 size={16} aria-hidden="true" />
        </div>

        <div className="hidden group-data-[expanded=true]:block">
          <h2 className="text-[1.125rem] font-semibold text-white">Platform</h2>
          <p className="text-[0.625rem] text-slate-400">{accessLabel}</p>
        </div>
      </div>

      <nav className="space-y-1">
        {visibleSections.map((section) => {
          const items = section.items
            .filter((item) => item.href !== "/platform/settings/access" || canManageAccounts)
            .filter((item) => item.href !== "/platform/campaigns" || canAccessCampaigns)
            .filter((item) => item.href !== "/platform/leads/sales-team" || canManageSalesTeam)
            .filter((item) => item.href !== "/platform/whatsapp" || canAccessConfiguration)
            .filter((item) => item.href !== "/platform/subscriptions" || canAccessLeadsAndSubscriptions)
            .filter((item) => item.href !== "/platform/workspace-users" || canAccessWorkspace || canAccessWorkspaceUsers)
            .filter((item) => item.href !== "/platform/plan/workspace" || !isSuperAdminView)
            .filter((item) => !isSuperAdminView || section.title !== "Settings" || item.href === "/platform/settings/access");
          const isCurrentSection = items.some(isItemCurrent);
          const isOpen = openSections[section.title] ?? isCurrentSection;

          if (section.directItem) {
            return (
              <div key={section.title} className="space-y-1">
                {renderNavigationItems(items)}
              </div>
            );
          }

          return (
            <div key={section.title} className="space-y-1">
              <Button
                onClick={() => toggleSection(section.title, isOpen)}
                variant="ghost"
                aria-expanded={isOpen}
                aria-label={section.title}
                title={section.title}
                className="flex w-full items-center justify-between rounded-md border-0 px-2 py-2 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:border-0 focus-visible:bg-slate-800 focus-visible:ring-0 focus-visible:ring-offset-0"
                type="button"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-slate-500"
                    aria-hidden="true"
                  />
                  <span className="hidden text-[0.875rem] font-medium text-slate-300 group-data-[expanded=true]:block">
                    {section.title}
                  </span>
                </div>
                <ChevronDown
                  size={14}
                  className={`hidden text-slate-400 transition-transform duration-200 group-data-[expanded=true]:block ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </Button>

              {isOpen && (
                <div className="ml-3 space-y-1 border-l border-slate-800 pl-2 group-data-[expanded=true]:ml-4 group-data-[expanded=true]:pl-3">
                  {renderNavigationItems(items)}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </Sidebar>
  );
}