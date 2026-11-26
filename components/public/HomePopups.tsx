"use client";

import { useState } from "react";

import { NewArrivalsPopup, type NewArrival } from "@/components/public/NewArrivalsPopup";
import { SaleBannerPopup } from "@/components/public/SaleBannerPopup";

/** Shows the sale banner first, then the new-arrivals popup once it is closed. */
export function HomePopups({ newArrivals }: { newArrivals: NewArrival[] }) {
  const [saleDone, setSaleDone] = useState(false);

  return (
    <>
      <SaleBannerPopup onDone={() => setSaleDone(true)} />
      {saleDone && <NewArrivalsPopup products={newArrivals} />}
    </>
  );
}
