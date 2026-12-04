import Image from "next/image";

export default function MarketplacePublicCatalogPhoto({
  src,
  alt,
  fallbackText,
  loading = "lazy",
}: {
  src: string | null;
  alt: string;
  fallbackText: string;
  loading?: "eager" | "lazy";
}) {
  return (
    <div className="marketplace-catalog-art relative flex h-36 items-center justify-center overflow-hidden">
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          loading={loading}
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          unoptimized
          className="object-cover"
        />
      ) : (
        <span aria-hidden="true" className="marketplace-medallion flex h-16 w-16 items-center justify-center rounded-2xl text-lg font-bold">
          {fallbackText}
        </span>
      )}
    </div>
  );
}
