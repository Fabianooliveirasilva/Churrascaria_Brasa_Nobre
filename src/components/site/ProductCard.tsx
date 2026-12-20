import Image from "next/image";
import { AddToCart } from "@/components/site/cart/AddToCart";
import { Badge } from "@/components/ui/layout";
import { Price } from "@/components/ui/Price";
import { cx } from "@/lib/cx";
import { findImage } from "@/lib/images";
import { priceLabel } from "@/lib/price-label";
import type { PublicProduct } from "@/server/services/catalog";

/** Sem foto própria, o cartão vira tipográfico — nunca usa foto de outro prato. */
export function ProductCard({
  product,
  ordering,
}: {
  product: PublicProduct;
  ordering: boolean;
}) {
  const image = product.imagePath ? findImage(product.imagePath) : undefined;
  return (
    <article
      className={cx(
        "flex flex-col overflow-hidden rounded-sm",
        image ? "bg-charcoal-900" : "border-copper-600 border",
      )}
    >
      {image ? (
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="aspect-4/3 w-full object-cover"
        />
      ) : null}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className={image ? "text-2xl" : "text-3xl"}>{product.name}</h3>
        <p className="text-cream-300">
          {product.description}
          {product.serves
            ? ` ${product.serves.charAt(0).toUpperCase()}${product.serves.slice(1)} pessoas.`
            : ""}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
          <Price {...priceLabel(product)} />
          {product.available ? null : <Badge>Indisponível hoje</Badge>}
          {ordering && product.available && product.availableOnline ? (
            <AddToCart productId={product.id} name={product.name} />
          ) : null}
        </div>
      </div>
    </article>
  );
}
