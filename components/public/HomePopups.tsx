"use client";

import { useState } from "react";

import { BundlePopup } from "@/components/public/BundlePopup";
import { NewArrivalsPopup, type NewArrival } from "@/components/public/NewArrivalsPopup";
import { SaleBannerPopup } from "@/components/public/SaleBannerPopup";

/** Popups shown one after another: sale banner, then the 12.12 bundle, then new arrivals. */
export function HomePopups({ newArrivals }: { newArrivals: NewArrival[] }) {
  const [saleDone, setSaleDone] = useState(false);
  const [bundleDone, setBundleDone] = useState(false);

  return (
    <>
      <SaleBannerPopup onDone={() => setSaleDone(true)} />
      {saleDone && <BundlePopup onDone={() => setBundleDone(true)} />}
      {bundleDone && <NewArrivalsPopup products={newArrivals} />}
    </>
  );
}
