"use client";

import {
  Bell,
  Box,
  HelpCircle,
  ImagePlus,
  Package,
  ReceiptText,
  Sun,
  Users,
} from "lucide-react";
import { useStudioStore } from "@/stores/studio-store";
import type { RailDestination } from "@/features/editor/types";
import { cn } from "@/lib/utils";

const NAV_ITEMS: readonly {
  id: RailDestination;
  label: string;
  Icon: typeof Box;
}[] = [
  { id: "studio", label: "Studio", Icon: Box },
  { id: "photo3d", label: "Photo 3D", Icon: ImagePlus },
  { id: "library", label: "Assets", Icon: Package },
  { id: "lighting", label: "Lighting", Icon: Sun },
  { id: "portal", label: "Portal", Icon: Users },
  { id: "quote", label: "Quote", Icon: ReceiptText },
];

export function NavigationRail() {
  const activeRail = useStudioStore((s) => s.activeRail);
  const setActiveRail = useStudioStore((s) => s.setActiveRail);

  return (
    <aside
      aria-label="Primary studio navigation"
      className="flex h-full w-[52px] flex-col items-center justify-between py-1.5"
    >
      <div className="flex w-full flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => setActiveRail("studio")}
          aria-label="VowSpace Home"
          className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-studio-primary text-studio-on-primary transition-colors duration-100 hover:bg-studio-primary-container lg:flex"
        >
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
        </button>

        <nav
          className="flex w-full flex-col items-center gap-1.5"
          aria-label="Workspace tools"
        >
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeRail === id;
            return (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setActiveRail(id)}
                className={cn(
                  "flex min-h-[44px] w-11 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 transition-colors duration-100 lg:min-h-0",
                  isActive
                    ? "bg-studio-surface-high text-studio-primary"
                    : "text-studio-on-surface-variant hover:bg-studio-surface-container hover:text-studio-on-surface",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="text-[9px] font-medium leading-none">
                  {label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="hidden w-full flex-col items-center gap-2 lg:flex">
        <button
          type="button"
          aria-label="Notifications"
          title="Notifications"
          className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-studio-on-surface-variant transition-colors duration-100 hover:bg-studio-surface-container hover:text-studio-on-surface"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-studio-success" />
        </button>

        <button
          type="button"
          aria-label="Shortcuts and help"
          title="Keyboard shortcuts"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-studio-on-surface-variant transition-colors duration-100 hover:bg-studio-surface-container hover:text-studio-on-surface"
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-label="Decorator profile"
          title="Riya Mehta · Lead Decorator"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-studio-outline-variant bg-studio-surface-high text-studio-on-surface"
        >
          <span className="text-[10px] font-semibold">RM</span>
        </button>
      </div>
    </aside>
  );
}
