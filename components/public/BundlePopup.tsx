"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { BUNDLE_MIN_ITEMS, BUNDLE_PERCENT, DOUBLE_TWELVE, isDoubleTwelveActive } from "@/lib/bundle";

const pad = (n: number) => String(n).padStart(2, "0");

function useCountdown(end: Date, running: boolean) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!running) return;
    const tick = () => setLeft(Math.max(0, end.getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [end, running]);
  if (left === null) return null;
  const s = Math.floor(left / 1000);
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

// Hard-edged corner brackets, like a viewfinder.
function Corners() {
  const base = "pointer-events-none absolute h-3 w-3 border-[#a87a0a]";
  return (
    <>
      <span className={`${base} left-2 top-2 border-l border-t`} />
      <span className={`${base} right-2 top-2 border-r border-t`} />
      <span className={`${base} bottom-2 left-2 border-b border-l`} />
      <span className={`${base} bottom-2 right-2 border-b border-r`} />
    </>
  );
}

/**
 * 12.12 bundle offer. Shown on the homepage while the event runs; calls `onDone` when it is
 * closed (or straight away if it will not be shown) so the next popup can follow.
 */
export function BundlePopup({ onDone }: { onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const left = useCountdown(DOUBLE_TWELVE.end, open);

  useEffect(() => {
    if (!isDoubleTwelveActive()) {
      onDone();
      return;
    }
    const timer = setTimeout(() => setOpen(true), 600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) onDone();
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-md gap-0 rounded-none border border-[#111] bg-white p-0 text-[#111] shadow-[4px_4px_0_#111] sm:shadow-[6px_6px_0_#111] [&>button]:right-3 [&>button]:top-3 [&>button]:rounded-none [&>button]:text-[#111] [&>button]:opacity-60">
        <DialogTitle className="sr-only">12.12 Bundle Offer</DialogTitle>
        <DialogDescription className="sr-only">
          Pick any {BUNDLE_MIN_ITEMS} or more pieces and get {BUNDLE_PERCENT}% off the whole bundle.
          Ends 12 December 2026.
        </DialogDescription>

        <div className="relative overflow-hidden px-4 pb-5 pt-7 font-mono sm:px-6 sm:pb-6 sm:pt-8">
          {/* faint measurement grid */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(#111 1px, transparent 1px), linear-gradient(90deg, #111 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          <Corners />

          <div className="relative">
            <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.2em] text-[#77736a] sm:text-[10px] sm:tracking-[0.25em]">
              <span>Aqsaura / Event 12.12</span>
              <span className="mr-6">Ref. B-{BUNDLE_MIN_ITEMS}+</span>
            </div>

            <h2 className="mt-5 flex items-end gap-2 leading-none sm:mt-6 sm:gap-3">
              <span
                className="text-[4.25rem] font-bold tracking-tighter text-transparent sm:text-[5.5rem]"
                style={{ WebkitTextStroke: "1.5px #a87a0a" }}
              >
                12
              </span>
              <span className="mb-1.5 text-3xl text-[#a87a0a] sm:mb-2 sm:text-4xl">.</span>
              <span className="text-[4.25rem] font-bold tracking-tighter text-[#a87a0a] sm:text-[5.5rem]">12</span>
            </h2>
            <p className="mt-3 text-base uppercase tracking-[0.14em] sm:text-lg sm:tracking-[0.18em]">Build your bundle</p>

            {/* countdown, one box per unit */}
            <p className="mt-6 text-[10px] uppercase tracking-[0.25em] text-[#77736a]">Ends in</p>
            <div className="mt-2 flex items-stretch gap-1 text-center sm:gap-1.5" aria-live="off">
              {[
                ["Days", left?.d],
                ["Hrs", left?.h],
                ["Min", left?.m],
                ["Sec", left?.s],
              ].map(([label, value], i) => (
                <div
                  key={label as string}
                  className={`flex flex-1 flex-col items-center border px-1 py-2.5 sm:px-2 sm:py-3 ${
                    i === 3 ? "border-[#111] bg-[#111] text-white" : "border-[#111]/25 text-[#111]"
                  }`}
                >
                  <span className="text-2xl font-bold tabular-nums leading-none sm:text-3xl">
                    {value === undefined ? "--" : pad(value as number)}
                  </span>
                  <span
                    className={`mt-2 text-[9px] uppercase tracking-wider sm:text-[10px] sm:tracking-widest ${
                      i === 3 ? "text-white/70" : "text-[#77736a]"
                    }`}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>

            <dl className="mt-5 divide-y divide-[#111]/10 border-y border-[#111]/10 text-[11px] uppercase tracking-wider sm:text-xs">
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#77736a]">Pick</dt>
                <dd className="text-right">Any {BUNDLE_MIN_ITEMS}+ pieces, any category</dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#77736a]">Limit</dt>
                <dd>None</dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#77736a]">Save</dt>
                <dd className="text-right font-bold text-[#a87a0a]">{BUNDLE_PERCENT}% off the bundle</dd>
              </div>
            </dl>

            <Link
              href="/build-your-bundle"
              onClick={() => handleOpenChange(false)}
              className={cn(buttonVariants({ size: "lg" }), "group mt-5 w-full justify-between text-white sm:mt-6")}
            >
              Start building
              <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <button
              type="button"
              onClick={() => handleOpenChange(false)}
              className="mt-3 w-full text-center text-[10px] uppercase tracking-[0.25em] text-[#77736a] hover:text-[#111]"
            >
              Not now
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
