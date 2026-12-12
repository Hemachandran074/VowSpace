"use client";

import { Focus, LayoutGrid, Sparkles } from "lucide-react";
import { useStudioStore } from "@/stores/studio-store";
import type { MobilePane } from "@/features/editor/types";
import { cn } from "@/lib/utils";

const MOBILE_TABS: readonly {
  id: MobilePane;
  label: string;
  Icon: typeof Sparkles;
}[] = [
  { id: "toolkit", label: "Toolkit", Icon: Sparkles },
  { id: "viewer", label: "Viewer", Icon: Focus },
  { id: "assets", label: "Assets", Icon: LayoutGrid },
];

export function MobileBottomBar() {
  const mobilePane = useStudioStore((s) => s.mobilePane);
  const setMobilePane = useStudioStore((s) => s.setMobilePane);

  return (
    <nav
      aria-label="Mobile studio view switcher"
      className="grid h-14 shrink-0 grid-cols-3 gap-1.5 rounded-xl border border-studio-outline-variant bg-studio-surface-low p-1 lg:hidden"
    >
      {MOBILE_TABS.map(({ id, label, Icon }) => {
        const active = mobilePane === id;
        return (
          <button
            key={id}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => setMobilePane(id)}
            className={cn(
              "flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg transition-colors duration-100",
              active
                ? "bg-studio-surface-high text-studio-primary"
                : "text-studio-on-surface-variant hover:text-studio-on-surface",
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span className="text-[10px] font-semibold leading-none">
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
