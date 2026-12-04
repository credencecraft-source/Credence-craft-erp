import Link from "next/link";

import styles from "./public-landing-tabs.module.css";

const landingSections = [
  {
    label: "Zoho Apparel ERP",
    href: "/#zoho-apparel-erp",
    style: styles.zohoApparelErpTab,
  },
  { label: "Services", href: "/#services", style: styles.servicesTab },
  {
    label: "How it works",
    href: "/#workflow",
    style: styles.howItWorksTab,
  },
  { label: "About us", href: "/#impact", style: styles.aboutTab },
  { label: "Terms", href: "/#terms", style: styles.termsTab },
];

export default function PublicLandingRouteNavigation() {
  return (
    <nav className={styles.routeNavigation} aria-label="Main site navigation">
      {landingSections.map((section) => (
        <Link
          key={section.label}
          href={section.href}
          className={`${styles.sectionTab} ${section.style}`}
        >
          {section.label}
        </Link>
      ))}
      <Link
        href="/credencecraft-apparel-erp"
        aria-current="page"
        className={`${styles.sectionTab} ${styles.credenceCraftErpTab}`}
      >
        CredenceCraft Apparel ERP
      </Link>
    </nav>
  );
}
