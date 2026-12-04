"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";


export default function PublicHeader({
  navigation,
}: {
  navigation?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[var(--erp-border)] py-1 lg:flex-nowrap">
      <Link href="/" className="flex items-center gap-2.5" aria-label="Credence Craft home">
        <Image
          src="/credence-craft-apparel-erp-logo.png"
          alt="Credence Craft Apparel ERP"
          width={1569}
          height={692}
          sizes="(max-width: 640px) 112px, 128px"
          className="h-auto w-28 object-contain sm:w-32"
        />
      </Link>
      {navigation ? (
        <div className="order-3 w-full min-w-0 lg:order-2 lg:flex-1">
          {navigation}
        </div>
      ) : null}
      <nav aria-label="Account" className="order-2 ml-auto shrink-0 lg:order-3">
        <Link href="/sign-in" className="inline-flex items-center gap-1.5 rounded-full bg-[var(--erp-brand)] px-3 py-2 text-[0.6875rem] font-semibold text-white transition-colors hover:bg-[var(--erp-brand-hover)]">
          <span>Sign in</span>
          <ArrowUpRight size={12} />
        </Link>
      </nav>
    </header>
  );
}