import type { Metadata } from "next";

import { prisma } from "@/lib/prisma";
import { BUNDLE_PERCENT, bundleMinFor } from "@/lib/bundle";
import { BundleBuilder, type BundleCategory } from "@/components/public/BundleBuilder";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Build Your Own Bundle",
  description: "Pick one piece from every category and add your custom bundle to the cart in one click.",
};

export default async function BuildYourBundlePage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      products: {
        where: { isActive: true, stock: { gt: 0 } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  // Only categories that have something to pick from take part in the bundle.
  const data: BundleCategory[] = categories
    .filter((c) => c.products.length > 0)
    .map((c) => ({
      id: c.id,
      name: c.name,
      products: c.products.map((p) => ({
        productId: p.id,
        name: p.name,
        price: p.price,
        unit: p.unit,
        imageUrl: p.imageUrl,
        stock: p.stock,
        colors: p.colors,
      })),
    }));

  const minItems = bundleMinFor(data.reduce((sum, c) => sum + c.products.length, 0));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-8 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-text-secondary">Made by you</p>
        <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-text-primary">
          Build Your Own Bundle
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-text-secondary">
          Choose at least {minItems} pieces, as many as you like from any category, and save{" "}
          {BUNDLE_PERCENT}% on the whole set.
        </p>
        <p className="mx-auto mt-4 w-fit rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          {BUNDLE_PERCENT}% off any bundle of {minItems}+ pieces
        </p>
      </header>

      <BundleBuilder categories={data} />
    </div>
  );
}
