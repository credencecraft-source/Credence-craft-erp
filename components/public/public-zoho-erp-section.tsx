import Image from "next/image";
import {
  ArrowDown,
  ArrowLeftRight,
  Boxes,
  Factory,
  GraduationCap,
  Headset,
  Layers3,
  PackageCheck,
  ShoppingCart,
  Tag,
} from "lucide-react";

import styles from "./public-zoho-erp-section.module.css";

const businessAreas = [
  { title: "Design & development", icon: Layers3 },
  { title: "Sampling", icon: PackageCheck },
  { title: "Production & WIP", icon: Factory },
  { title: "Inventory (RM / WIP / FG)", icon: Boxes },
  { title: "Materials & purchasing", icon: ShoppingCart },
  { title: "Other core operations", icon: Tag },
];

const services = [
  {
    title: "Custom ERP development",
    detail: "Built around your apparel workflows.",
    icon: Layers3,
  },
  {
    title: "Implementation & training",
    detail: "A guided rollout for your whole team.",
    icon: GraduationCap,
  },
  {
    title: "Managed support",
    detail: "Coordinated delivery and ongoing support.",
    icon: Headset,
  },
];

export default function PublicZohoErpSection() {
  return (
    <section
      id="zoho-apparel-erp"
      className={`${styles.hero} scroll-mt-8`}
      aria-labelledby="zoho-erp-heading"
    >
      <div className={styles.story}>
        <p className="erp-eyebrow">Official Zoho Partner</p>
        <h1
          id="zoho-erp-heading"
          className="mt-4 text-4xl font-semibold leading-[1.04] tracking-[-0.05em] sm:text-5xl lg:text-6xl"
        >
          Build your custom apparel ERP on{" "}
          <Image
            src="/zoho/zoho.svg"
            alt="Zoho"
            width={1024}
            height={450}
            unoptimized
            className={styles.inlineZohoLogo}
          />
        </h1>
        <p className={styles.description}>
          Credence Craft builds a tailored apparel ERP on the Zoho platform,
          bringing design, production, materials, inventory and sales channels
          together in one connected system.
        </p>
        <ul className={styles.services} aria-label="Credence Craft services">
          {services.map(({ title, detail, icon: Icon }) => (
            <li key={title} className={styles.service}>
              <Icon size={22} aria-hidden="true" className={styles.serviceIcon} />
              <div>
                <h2>{title}</h2>
                <p>{detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <section
        className={styles.architectureCard}
        aria-labelledby="zoho-architecture-heading"
      >
        <div className={styles.architectureHeading}>
          <h2 id="zoho-architecture-heading">Apparel core operations on</h2>
          <Image
            src="/zoho/creator.svg"
            alt="Zoho Creator"
            width={940}
            height={296}
            unoptimized
            className={styles.creatorHeaderLogo}
          />
        </div>

        <div className={styles.businessAreas}>
          {businessAreas.map(({ title, icon: Icon }) => (
            <article key={title} className={styles.businessArea}>
              <Icon size={23} aria-hidden="true" className={styles.businessIcon} />
              <h3>{title}</h3>
            </article>
          ))}
        </div>

        <div className={styles.topConnector} aria-hidden="true">
          <ArrowDown size={18} />
        </div>

        <div
          className={styles.ecosystemGrid}
          role="group"
          aria-label="Connected Zoho products"
        >
          <article className={styles.productCard}>
            <Image
              src="/zoho/books.svg"
              alt="Zoho Books"
              width={860}
              height={296}
              unoptimized
              className={styles.booksLogo}
            />
            <p>Finance & accounting</p>
          </article>

          <ArrowLeftRight
            size={22}
            aria-hidden="true"
            className={styles.ecosystemArrow}
          />

          <article className={styles.erpHub}>
            <Image
              src="/zoho/creator.svg"
              alt="Zoho Creator"
              width={940}
              height={296}
              unoptimized
              className={styles.creatorHubLogo}
            />
            <h3>Custom apparel ERP</h3>
            <p>Built and implemented by Credence Craft</p>
          </article>

          <ArrowLeftRight
            size={22}
            aria-hidden="true"
            className={styles.ecosystemArrow}
          />

          <article className={styles.productCard}>
            <Image
              src="/zoho/commerce.svg"
              alt="Zoho Commerce"
              width={1206}
              height={296}
              unoptimized
              className={styles.commerceLogo}
            />
            <p>Online store operations</p>
          </article>
        </div>

        <div className={styles.bottomConnector} aria-hidden="true">
          <ArrowDown size={18} />
        </div>

        <article className={styles.posCard}>
          <Image
            src="/zoho/pos.svg"
            alt="Zoho POS"
            width={735}
            height={296}
            unoptimized
            className={styles.posLogo}
          />
          <span className={styles.posDivider} aria-hidden="true" />
          <div>
            <h3>Retail & distribution</h3>
            <p>Physical outlets and point-of-sale</p>
          </div>
        </article>
      </section>
    </section>
  );
}
