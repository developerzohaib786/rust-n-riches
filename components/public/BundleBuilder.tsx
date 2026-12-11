"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Gem, ShoppingCart, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { BUNDLE_PERCENT, bundleMinFor } from "@/lib/bundle";
import { useCart, type CartProductInput } from "@/lib/cart";
import { cn, formatPrice } from "@/lib/utils";

export interface BundleProduct extends CartProductInput {
  colors: string[];
}

export interface BundleCategory {
  id: string;
  name: string;
  products: BundleProduct[];
}

interface Pick {
  product: BundleProduct;
  categoryName: string;
  color: string | null;
}

export function BundleBuilder({ categories }: { categories: BundleCategory[] }) {
  const { addItem } = useCart();
  const { toast } = useToast();
  // Any number of products, from any categories: productId -> pick (+ optional colour).
  const [picks, setPicks] = useState<Record<string, Pick>>({});
  const [added, setAdded] = useState(false);

  const productCount = categories.reduce((sum, c) => sum + c.products.length, 0);
  const chosen = Object.values(picks);
  const minItems = bundleMinFor(productCount);
  const complete = chosen.length >= minItems;
  const subtotal = useMemo(() => chosen.reduce((sum, pick) => sum + pick.product.price, 0), [chosen]);
  const discount = complete ? Math.round((subtotal * BUNDLE_PERCENT) / 100) : 0;
  const total = subtotal - discount;
  const needMore = Math.max(0, minItems - chosen.length);

  function toggle(category: BundleCategory, product: BundleProduct) {
    setAdded(false);
    setPicks((prev) => {
      // Clicking a selected product again removes it.
      if (prev[product.productId]) {
        const rest = { ...prev };
        delete rest[product.productId];
        return rest;
      }
      return { ...prev, [product.productId]: { product, categoryName: category.name, color: null } };
    });
  }

  function setColor(productId: string, color: string | null) {
    setPicks((prev) => (prev[productId] ? { ...prev, [productId]: { ...prev[productId], color } } : prev));
  }

  function removePick(productId: string) {
    setAdded(false);
    setPicks((prev) => {
      const rest = { ...prev };
      delete rest[productId];
      return rest;
    });
  }

  function addBundle() {
    let failed = 0;
    // Tags every piece so the cart and checkout can recognise the bundle.
    const bundleId = crypto.randomUUID();
    for (const pick of chosen) {
      const product: CartProductInput = {
        productId: pick.product.productId,
        name: pick.product.name,
        price: pick.product.price,
        unit: pick.product.unit,
        imageUrl: pick.product.imageUrl,
        stock: pick.product.stock,
        color: pick.color,
        bundleId,
        bundleMin: minItems,
      };
      const result = addItem(product, 1);
      if (result.added === 0) failed++;
    }

    if (failed > 0) {
      toast({
        variant: "destructive",
        title: "Some items couldn't be added",
        description: `${failed} item${failed === 1 ? "" : "s"} are already at their stock limit in your cart.`,
      });
      return;
    }
    setAdded(true);
    toast({ title: "Bundle added to cart", description: `${chosen.length} items, ${formatPrice(total)} after ${BUNDLE_PERCENT}% off` });
  }

  if (categories.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-surface p-10 text-center text-sm text-text-secondary">
        Nothing is available to bundle right now. Please check back soon.
      </p>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-10">
        {categories.map((category, index) => {
          const selectedHere = category.products.filter((p) => picks[p.productId]).length;
          return (
            <section key={category.id} aria-labelledby={`cat-${category.id}`}>
              <div className="mb-4 flex items-center gap-3">
                <span
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                    selectedHere > 0 ? "bg-primary text-white" : "border border-border text-text-secondary"
                  )}
                >
                  {selectedHere > 0 ? selectedHere : index + 1}
                </span>
                <h2 id={`cat-${category.id}`} className="font-serif text-2xl font-medium text-text-primary">
                  {category.name}
                </h2>
                <span className="text-xs text-text-secondary">Pick as many as you like</span>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {category.products.map((product) => {
                  const pick = picks[product.productId];
                  const active = Boolean(pick);
                  return (
                    <div key={product.productId} className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => toggle(category, product)}
                        aria-pressed={active}
                        className={cn(
                          "group relative overflow-hidden rounded-xl border bg-surface text-left transition",
                          active ? "border-primary ring-2 ring-primary" : "border-border hover:border-primary"
                        )}
                      >
                        <div className="flex aspect-square items-center justify-center bg-muted">
                          {product.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                          ) : (
                            <Gem className="h-8 w-8 text-text-secondary" />
                          )}
                        </div>
                        {active && (
                          <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">
                            <Check className="h-4 w-4" />
                          </span>
                        )}
                        <div className="p-3">
                          <p className="truncate text-sm font-medium text-text-primary">{product.name}</p>
                          <p className="mt-1 text-sm text-text-secondary">{formatPrice(product.price)}</p>
                        </div>
                      </button>

                      {active && product.colors.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Color">
                          {product.colors.map((name) => {
                            const on = pick?.color === name;
                            return (
                              <button
                                key={name}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                onClick={() => setColor(product.productId, on ? null : name)}
                                className={cn(
                                  "rounded-full border px-3 py-1 text-xs transition",
                                  on
                                    ? "border-primary bg-primary text-white"
                                    : "border-border bg-surface text-text-primary hover:border-primary"
                                )}
                              >
                                {name}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-xl border border-border bg-surface p-5">
          <h2 className="font-serif text-xl font-medium text-text-primary">Your bundle</h2>
          <p className="mt-1 text-xs text-text-secondary">
            {chosen.length} selected · choose at least {minItems}
          </p>

          {chosen.length > 0 ? (
            <ul className="mt-4 flex flex-col gap-3">
              {chosen.map((pick) => (
                <li key={pick.product.productId} className="flex items-center gap-3 text-sm">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                    {pick.product.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={pick.product.imageUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Gem className="h-4 w-4 text-text-secondary" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs uppercase tracking-wider text-text-secondary">{pick.categoryName}</p>
                    <p className="truncate text-text-primary">
                      {pick.product.name}
                      {pick.color ? ` · ${pick.color}` : ""}
                    </p>
                    <p className="text-text-secondary">{formatPrice(pick.product.price)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePick(pick.product.productId)}
                    aria-label={`Remove ${pick.product.name}`}
                    className="text-text-secondary hover:text-text-primary"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-text-secondary">Select a piece from each category to start your bundle.</p>
          )}

          {chosen.length > 0 && (
            <div className="mt-5 flex flex-col gap-1.5 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between text-text-secondary">
                <span>Subtotal</span>
                <span className="text-text-primary">{formatPrice(subtotal)}</span>
              </div>
              {complete ? (
                <div className="flex items-center justify-between text-text-secondary">
                  <span>Bundle discount ({BUNDLE_PERCENT}% off)</span>
                  <span className="text-success">−{formatPrice(discount)}</span>
                </div>
              ) : (
                <p className="text-xs text-text-secondary">
                  Add {needMore} more to unlock {BUNDLE_PERCENT}% off and checkout.
                
                </p>
              )}
              <div className="mt-1 flex items-center justify-between">
                <span className="text-text-secondary">Total</span>
                <span className="text-lg font-semibold text-text-primary">{formatPrice(total)}</span>
              </div>
            </div>
          )}

          {added ? (
            <Button asChild size="lg" className="mt-4 w-full">
              <Link href="/cart">View cart</Link>
            </Button>
          ) : (
            <Button size="lg" className="mt-4 w-full" disabled={!complete} onClick={addBundle}>
              <ShoppingCart />
              Add bundle to cart
            </Button>
          )}
          {!complete && (
            <p className="mt-2 text-center text-xs text-text-secondary">
              Select at least {minItems} items to continue.
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
