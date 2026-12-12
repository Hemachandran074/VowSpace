"use client";

import { Bell, Menu, ReceiptText, Save } from "lucide-react";
import { useStudioStore } from "@/stores/studio-store";
import { cn } from "@/lib/utils";

export function MobileTopBar() {
  const toggleMobileRail = useStudioStore((s) => s.toggleMobileRail);
  const mobilePane = useStudioStore((s) => s.mobilePane);
  const setMobilePane = useStudioStore((s) => s.setMobilePane);
  const variants = useStudioStore((s) => s.variants);
  const activeVariantId = useStudioStore((s) => s.activeVariantId);
  const setQuoteModalOpen = useStudioStore((s) => s.setQuoteModalOpen);
  const saveSceneToBackend = useStudioStore((s) => s.saveSceneToBackend);
  const syncStatus = useStudioStore((s) => s.syncStatus);

  const activeVariant =
    variants.find((v) => v.id === activeVariantId) ?? variants[0];

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 px-1 lg:hidden">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Toggle studio tool rail"
          onClick={() => {
            if (mobilePane !== "toolkit") {
              setMobilePane("toolkit");
            } else {
              toggleMobileRail();
            }
          }}
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-studio-on-surface hover:bg-studio-surface-container"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-studio-primary text-studio-on-primary">
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden="true"
          >
            <path d="M12 3L4 9v11h16V9l-8-6z" />
            <path d="M9 20v-7a3 3 0 0 1 6 0v7" />
          </svg>
        </div>
      </div>

      {/* Center Quote / Variant Status Pill (matching mobile reference top bar) */}
      <button
        type="button"
        onClick={() => setQuoteModalOpen(true)}
        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-studio-outline-variant bg-studio-surface-container px-3 text-xs font-semibold text-studio-on-surface"
      >
        <ReceiptText
          className="h-3.5 w-3.5 text-studio-primary"
          aria-hidden="true"
        />
        <span className="font-mono tabular-nums">
          ${activeVariant.quoteUsd.toLocaleString("en-US")}
        </span>
        <span className="rounded-sm bg-studio-primary px-1.5 py-0.5 text-[10px] font-semibold text-studio-on-primary">
          {activeVariant.id}
        </span>
      </button>

      {/* Right Utilities */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Save scene"
          disabled={syncStatus === "syncing"}
          onClick={() => void saveSceneToBackend()}
          className={cn(
            "flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-studio-on-surface-variant hover:bg-studio-surface-container hover:text-studio-primary",
          )}
        >
          <Save className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-studio-on-surface-variant hover:bg-studio-surface-container"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-studio-success" />
        </button>

        <button
          type="button"
          aria-label="Decorator profile"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-studio-outline-variant bg-studio-surface-high text-[10px] font-semibold text-studio-on-surface"
        >
          RM
        </button>
      </div>
    </header>
  );
}
