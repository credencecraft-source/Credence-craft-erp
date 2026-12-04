"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import Tabs, { type Tab } from "@/components/ui/Tabs";
import PublicHeader from "./public-header";
import styles from "./public-landing-tabs.module.css";

type PublicLandingSection =
  | "about"
  | "how-it-works"
  | "services"
  | "zoho-apparel-erp"
  | "terms";

const sectionOrder: readonly PublicLandingSection[] = [
  "zoho-apparel-erp",
  "services",
  "how-it-works",
  "about",
  "terms",
];

interface PublicLandingTab {
  value: PublicLandingSection;
  label: string;
  hash: string;
  children: ReactNode;
  wide?: boolean;
}

const sectionStyles: Record<PublicLandingSection, string> = {
  about: styles.aboutTab,
  "how-it-works": styles.howItWorksTab,
  services: styles.servicesTab,
  "zoho-apparel-erp": styles.zohoApparelErpTab,
  terms: styles.termsTab,
};

export default function PublicLandingTabs({
  tabs,
}: {
  tabs: readonly PublicLandingTab[];
}) {
  const [selectedSection, setSelectedSection] = useState<PublicLandingSection>("zoho-apparel-erp");

  useEffect(() => {
    const syncSectionFromHash = () => {
      const currentHash = window.location.hash.slice(1);
      const section = tabs.find((tab) => tab.hash === currentHash);
      if (section) setSelectedSection(section.value);
    };

    syncSectionFromHash();
    window.addEventListener("hashchange", syncSectionFromHash);
    return () => window.removeEventListener("hashchange", syncSectionFromHash);
  }, [tabs]);

  const orderedTabs = [...tabs].sort(
    (left, right) =>
      sectionOrder.indexOf(left.value) - sectionOrder.indexOf(right.value),
  );

  const tabControls: Tab<PublicLandingSection>[] = orderedTabs.map((tab) => ({
    value: tab.value,
    label: tab.label,
    id: `home-tab-${tab.value}`,
    panelId: `home-panel-${tab.value}`,
    className: `${styles.sectionTab} ${sectionStyles[tab.value]}`,
  }));

  const selectSection = (value: PublicLandingSection) => {
    const section = tabs.find((tab) => tab.value === value);
    if (!section) return;

    setSelectedSection(value);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}#${section.hash}`,
    );
  };

  return (
    <>
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <PublicHeader
          navigation={
            <div className={styles.headerNavigation}>
              <Tabs
                tabs={tabControls}
                value={selectedSection}
                onChange={selectSection}
                ariaLabel="Landing page sections"
                compact
                scrollable
                className={styles.tabList}
              />
              <Link
                href="/credencecraft-apparel-erp"
                className={`${styles.sectionTab} ${styles.credenceCraftErpTab}`}
              >
                CredenceCraft Apparel ERP
              </Link>
            </div>
          }
        />
      </div>
      {orderedTabs.map((tab) => (
        <section
          key={tab.value}
          id={`home-panel-${tab.value}`}
          role="tabpanel"
          aria-labelledby={`home-tab-${tab.value}`}
          tabIndex={0}
          hidden={selectedSection !== tab.value}
          className={`${styles.tabPanel} ${tab.wide ? styles.wideTabPanel : ""}`}
        >
          {tab.children}
        </section>
      ))}
    </>
  );
}
