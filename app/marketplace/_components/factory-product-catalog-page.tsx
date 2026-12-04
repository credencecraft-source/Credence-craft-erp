import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2 } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import FactoryProfileSignInDialog from "./factory-profile-sign-in-dialog";
import MarketplacePublicCatalogPhoto from "./marketplace-public-catalog-photo";
import styles from "./marketplace-public-theme.module.css";

type FactoryProduct = {
  id: string;
  category: string;
  subcategory: string;
  gender: string;
  styleName: string;
  hasPhoto: boolean;
};

function titleCase(value: string) {
  return value.trim().toLocaleLowerCase().replace(/\b[a-z]/g, (letter) => letter.toLocaleUpperCase());
}

export default function FactoryProductCatalogPage({
  factorySlug,
  products,
  hasMore,
  nextCursor,
  cursor,
}: {
  factorySlug: string;
  products: FactoryProduct[];
  hasMore: boolean;
  nextCursor: string | null;
  cursor: string | null;
}) {
  const profileHref = `/marketplace/factory/${encodeURIComponent(factorySlug)}`;
  const catalogHref = `${profileHref}/Products/`;

  return (
    <div data-marketplace-theme="atelier-gold" className={`${styles.themeScope} ${styles.pageRoot} marketplace-root`}>
      <header className="marketplace-header">
        <div className="marketplace-detail-navbar mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/marketplace" className="marketplace-brand flex items-center gap-3 rounded-lg">
            <span className="marketplace-brand-mark flex h-10 w-10 items-center justify-center rounded-2xl">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="marketplace-brand-name block text-sm font-bold">Credence Craft</span>
              <span className="marketplace-muted block text-xs">Apparel Marketplace</span>
            </span>
          </Link>
          <FactoryProfileSignInDialog />
        </div>
      </header>

      <main className="marketplace-profile-main mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="marketplace-profile-breadcrumb flex flex-wrap items-center gap-3">
          <Link href={profileHref} className="marketplace-back-link inline-flex items-center gap-2 rounded-xl px-3 py-2 font-semibold">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Factory profile
          </Link>
          <span aria-hidden="true" className="marketplace-muted">/</span>
          <span aria-current="page" className="marketplace-muted">Products</span>
        </nav>

        {products.length > 0 ? (
          <section aria-label="Factory products" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="marketplace-section-heading text-2xl">Products</h1>
              </div>
              {cursor ? (
                <Link href={catalogHref} className="marketplace-link text-sm font-semibold">First page</Link>
              ) : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product, index) => (
                <Card key={product.id} className="marketplace-catalog-card overflow-hidden p-0">
                  <article>
                    <MarketplacePublicCatalogPhoto
                      src={product.hasPhoto
                        ? `/marketplace/factory/${encodeURIComponent(factorySlug)}/Products/${encodeURIComponent(product.id)}/photo`
                        : null}
                      alt={titleCase(product.styleName)}
                      fallbackText={product.styleName.trim().slice(0, 2).toUpperCase() || "CC"}
                      loading={index === 0 ? "eager" : "lazy"}
                    />
                    <div className="space-y-2 p-4">
                      <h3 className="font-semibold">{titleCase(product.styleName)}</h3>
                      <p className="marketplace-muted text-sm">
                        {titleCase(product.category)} · {titleCase(product.subcategory)}
                      </p>
                      <Badge className="marketplace-badge">{titleCase(product.gender)}</Badge>
                    </div>
                  </article>
                </Card>
              ))}
            </div>
            {hasMore && nextCursor ? (
              <div className="flex justify-end">
                <Link
                  href={`${catalogHref}?cursor=${encodeURIComponent(nextCursor)}`}
                  className="marketplace-button marketplace-button--primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
                >
                  More products
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ) : null}
          </section>
        ) : (
          <Card className="marketplace-profile-panel p-6">
            <p className="marketplace-muted text-sm">No products are currently available for public display.</p>
          </Card>
        )}

        <div>
          <Link href={profileHref} className="marketplace-link inline-flex items-center gap-2 text-sm font-semibold">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to factory
          </Link>
        </div>
      </main>
    </div>
  );
}
