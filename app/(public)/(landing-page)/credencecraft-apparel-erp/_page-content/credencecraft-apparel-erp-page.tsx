import {
  BarChart3,
  BookOpenText,
  Boxes,
  Calculator,
  ClipboardList,
  Factory,
  Layers3,
  QrCode,
  Shirt,
  ShoppingBag,
  Store,
  Truck,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import PublicHeader from "@/components/public/public-header";
import PublicLandingRouteNavigation from "@/components/public/public-landing-route-navigation";
import styles from "./credencecraft-apparel-erp-page.module.css";

export const metadata = {
  title: "CredenceCraft Apparel ERP | One Connected System",
  description:
    "Connect apparel product development, manufacturing, finance, inventory, retail and distribution through one customised ERP.",
};

interface ERPModule {
  title: string;
  description: string;
  icon: LucideIcon;
}

const coreBusinessModules: ERPModule[] = [
  {
    title: "Order Management",
    description: "Buyer orders, tracking and delivery management",
    icon: ClipboardList,
  },
  {
    title: "Design & Development",
    description: "Product development, sampling and tech packs",
    icon: Layers3,
  },
  {
    title: "Factory & Production Management",
    description: "Planning, WIP and daily production reports",
    icon: Factory,
  },
  {
    title: "Inventory Management",
    description: "Raw materials, finished goods and style-wise stock",
    icon: Boxes,
  },
  {
    title: "Costing & Procurement",
    description: "Product costing, purchasing and material planning",
    icon: Calculator,
  },
  {
    title: "Finance & Accounting",
    description: "Tally and Zoho Books integrations",
    icon: BookOpenText,
  },
];

const connectedBusinessModules: ERPModule[] = [
  {
    title: "POS & Retail Management",
    description: "Point of sale and retail operations",
    icon: Store,
  },
  {
    title: "Distribution Management",
    description: "Stock movement, distributors and outlets",
    icon: Truck,
  },
  {
    title: "E-commerce Integration",
    description: "Shopify and online-store connections",
    icon: ShoppingBag,
  },
  {
    title: "Barcode & QR Automation",
    description: "Scanning, tracking and process identification",
    icon: QrCode,
  },
  {
    title: "Workforce & Performance Management",
    description: "Recruitment, batch and employee efficiency",
    icon: UsersRound,
  },
  {
    title: "Business Intelligence & Administration",
    description: "Budgets, OCR, analytics, assets and maintenance",
    icon: BarChart3,
  },
];

const connectorRows = [
  { card: 30, phone: 42 },
  { card: 102, phone: 108 },
  { card: 174, phone: 174 },
  { card: 246, phone: 246 },
  { card: 318, phone: 312 },
  { card: 390, phone: 378 },
];

function ModuleCard({ module }: { module: ERPModule }) {
  const Icon = module.icon;

  return (
    <article className={styles.moduleCard}>
      <span className={styles.moduleIcon} aria-hidden="true">
        <Icon size={20} strokeWidth={1.8} />
      </span>
      <span className={styles.moduleDivider} aria-hidden="true" />
      <span className={styles.moduleCopy}>
        <h3 className={styles.moduleTitle}>{module.title}</h3>
        <p className={styles.moduleDescription}>{module.description}</p>
      </span>
    </article>
  );
}

function ModuleColumn({
  heading,
  modules,
  className,
}: {
  heading: string;
  modules: ERPModule[];
  className: string;
}) {
  return (
    <section className={`${styles.moduleColumn} ${className}`} aria-label={heading}>
      <h2 className={styles.moduleHeading}>{heading}</h2>
      <div className={styles.moduleList}>
        {modules.map((module) => (
          <ModuleCard key={module.title} module={module} />
        ))}
      </div>
    </section>
  );
}

export default function CredenceCraftApparelERPPage() {
  return (
    <main className="min-h-dvh bg-[var(--erp-surface)] text-[var(--erp-text)]">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <PublicHeader navigation={<PublicLandingRouteNavigation />} />
        <section
          className={`${styles.pageContent} py-10 sm:py-14`}
          aria-labelledby="apparel-erp-heading"
        >
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>
              CredenceCraft Apparel ERP
            </p>
            <h1 id="apparel-erp-heading" className={styles.heroHeading}>
              <span>Your Entire Apparel Business.</span>
              <span className={styles.headlineHighlight}>One Connected System.</span>
            </h1>
            <p className={styles.supportingText}>
              From product development and factory production to finance, inventory, retail and distribution
              &mdash; manage every critical operation through one customised apparel ERP.
            </p>
          </div>

          <div
            className={styles.ecosystemDiagram}
            role="group"
            aria-label="Twelve connected apparel ERP modules"
          >
            <svg
              className={styles.connectorLayer}
              viewBox="0 0 1000 420"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {connectorRows.map((row, index) => (
                <path
                  key={`left-${row.card}`}
                  className={styles.connectionLine}
                  pathLength="1"
                  d={`M 430 ${row.phone} C 410 ${row.phone}, 414 ${row.card}, 394 ${row.card}`}
                  style={{ animationDelay: `${index * 90}ms` }}
                />
              ))}
              {connectorRows.map((row, index) => (
                <path
                  key={`right-${row.card}`}
                  className={styles.connectionLine}
                  pathLength="1"
                  d={`M 570 ${row.phone} C 590 ${row.phone}, 586 ${row.card}, 606 ${row.card}`}
                  style={{ animationDelay: `${index * 90 + 45}ms` }}
                />
              ))}
              {connectorRows.map((row) => (
                <circle
                  key={`left-node-${row.card}`}
                  className={styles.connectorNode}
                  cx="394"
                  cy={row.card}
                  r="4"
                />
              ))}
              {connectorRows.map((row) => (
                <circle
                  key={`right-node-${row.card}`}
                  className={styles.connectorNode}
                  cx="606"
                  cy={row.card}
                  r="4"
                />
              ))}
            </svg>

            <ModuleColumn
              heading="Core Business Operations"
              modules={coreBusinessModules}
              className={styles.leftColumn}
            />

            <div
              className={styles.phoneColumn}
              role="group"
              aria-label="Central ERP system"
            >
              <div className={styles.phoneHalo} aria-hidden="true" />
              <div className={styles.phoneFrame}>
                <div className={styles.phoneNotch} aria-hidden="true" />
                <div className={styles.phoneIdentity}>
                  <Shirt
                    className={styles.phoneBrandIcon}
                    size={48}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span className={styles.phoneName}>CredenceCraft</span>
                  <strong>Apparel ERP</strong>
                </div>
                <div className={styles.phoneWave} aria-hidden="true" />
              </div>
            </div>

            <ModuleColumn
              heading="Connected Business Management"
              modules={connectedBusinessModules}
              className={styles.rightColumn}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
