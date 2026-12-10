import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";
import { SALE } from "@/lib/sale";
import { BUNDLE_PERCENT, calculateDiscount, completeBundleSubtotal, type BundleLineInfo } from "@/lib/bundle";

interface CartSummaryProps {
  subtotal: number;
  // Cart lines, used to detect complete bundles for the bundle discount.
  lines?: BundleLineInfo[];
  // null while the shipping rules have not loaded yet.
  shipping: number | null;
  freeShippingThreshold?: number | null;
  children?: React.ReactNode;
}

export function CartSummary({ subtotal, lines = [], shipping, freeShippingThreshold, children }: CartSummaryProps) {
  // Preview only: the server applies the discount again when the order is placed.
  const breakdown = calculateDiscount(subtotal, completeBundleSubtotal(lines));
  const total = subtotal - breakdown.total + (shipping ?? 0);
  const remainingForFree =
    freeShippingThreshold != null && shipping !== null && shipping > 0
      ? freeShippingThreshold - subtotal
      : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 pt-0 text-sm">
        <div className="flex justify-between text-text-secondary">
          <span>Subtotal</span>
          <span className="text-text-primary">{formatPrice(subtotal)}</span>
        </div>
        {breakdown.bundle > 0 && (
          <div className="flex justify-between text-text-secondary">
            <span>Bundle discount ({BUNDLE_PERCENT}% off)</span>
            <span className="text-success">−{formatPrice(breakdown.bundle)}</span>
          </div>
        )}
        {breakdown.sale > 0 && (
          <div className="flex justify-between text-text-secondary">
            <span>
              {SALE.name} ({SALE.percent}% off)
            </span>
            <span className="text-success">−{formatPrice(breakdown.sale)}</span>
          </div>
        )}
        <div className="flex justify-between text-text-secondary">
          <span>Delivery</span>
          <span className="text-text-primary">
            {shipping === null ? "Calculating..." : shipping === 0 ? "Free" : formatPrice(shipping)}
          </span>
        </div>
        {remainingForFree > 0 && (
          <p className="text-xs text-text-secondary">
            Add {formatPrice(remainingForFree)} more for free delivery.
          </p>
        )}
        <div className="flex justify-between border-t border-border pt-3 text-base font-semibold text-text-primary">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>
        <p className="text-xs text-text-secondary">Payment: Cash on Delivery</p>
        {children}
      </CardContent>
    </Card>
  );
}
