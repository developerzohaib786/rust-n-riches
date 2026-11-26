"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { isSaleActive } from "@/lib/sale";

/**
 * Shows the sale banner on every homepage load while the sale is running.
 * Calls `onDone` when it is closed, or straight away if it will not be shown,
 * so another popup can follow it instead of stacking on top.
 */
export function SaleBannerPopup({ onDone }: { onDone: () => void }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isSaleActive()) {
      onDone();
      return;
    }
    const timer = setTimeout(() => setOpen(true), 600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      onDone();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-3xl gap-0 overflow-hidden border-none bg-transparent p-0 shadow-2xl [&>button]:rounded-full [&>button]:bg-white/80 [&>button]:p-1.5 [&>button]:text-[#4b1d6e] [&>button]:opacity-100">
        <DialogTitle className="sr-only">Blessed Friday Sale</DialogTitle>
        <DialogDescription className="sr-only">
          Flat 20% off on everything from 27th November till 30th November 2026. Discount will be
          automatically applied at checkout.
        </DialogDescription>
        <Link href="/products" onClick={() => handleOpenChange(false)} className="block">
          <Image
            src="/banners/blessed-friday-sale.png"
            alt="Aqsaura Blessed Friday Sale: flat 20% off on everything, 27th to 30th November 2026"
            width={1600}
            height={900}
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="h-auto w-full rounded-xl"
          />
        </Link>
      </DialogContent>
    </Dialog>
  );
}
