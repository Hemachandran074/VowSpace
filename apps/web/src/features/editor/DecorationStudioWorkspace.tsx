"use client";

import { useEffect } from "react";
import { NavigationRail } from "@/features/editor/NavigationRail";
import { LeftInspectorPanel } from "@/features/editor/LeftInspectorPanel";
import { CenterViewport } from "@/features/editor/CenterViewport";
import { RightAssetDrawer } from "@/features/editor/RightAssetDrawer";
import { StudioDialogs } from "@/features/editor/StudioDialogs";
import { MobileTopBar } from "@/features/editor/MobileTopBar";
import { MobileBottomBar } from "@/features/editor/MobileBottomBar";
import { useStudioStore } from "@/stores/studio-store";
import { cn } from "@/lib/utils";

export function DecorationStudioWorkspace() {
  const hydrateWorkspace = useStudioStore((s) => s.hydrateWorkspace);
  const mobilePane = useStudioStore((s) => s.mobilePane);
  const mobileRailOpen = useStudioStore((s) => s.mobileRailOpen);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    void hydrateWorkspace(params.get("designId"));
  }, [hydrateWorkspace]);

  return (
    <div className="h-dvh w-full overflow-hidden bg-studio-canvas p-2 lg:h-screen">
      <div className="flex h-full w-full flex-col gap-2 bg-studio-canvas lg:grid lg:grid-cols-[52px_252px_1fr_276px] xl:grid-cols-[52px_276px_1fr_316px]">
        <MobileTopBar />

        {/* Toolkit group on mobile/tablet (Rail + Left Inspector), first two columns on desktop */}
        <div
          className={cn(
            "min-h-0 flex-1 gap-2 lg:contents",
            mobilePane === "toolkit" ? "flex" : "hidden lg:contents",
          )}
        >
          <div
            className={cn(
              "h-full shrink-0 lg:block",
              mobileRailOpen ? "block" : "hidden lg:block",
            )}
          >
            <NavigationRail />
          </div>
          <div className="h-full min-w-0 flex-1 lg:w-full">
            <LeftInspectorPanel />
          </div>
        </div>

        {/* Center 3D Viewport (single WebGL Canvas instance across all breakpoints) */}
        <div
          className={cn(
            "min-h-0 min-w-0 flex-1 lg:block lg:h-full",
            mobilePane === "viewer" ? "block" : "hidden lg:block",
          )}
        >
          <CenterViewport />
        </div>

        {/* Right Asset Library Drawer */}
        <div
          className={cn(
            "min-h-0 min-w-0 flex-1 lg:block lg:h-full",
            mobilePane === "assets" ? "block" : "hidden lg:block",
          )}
        >
          <RightAssetDrawer />
        </div>

        <MobileBottomBar />
      </div>
      <StudioDialogs />
    </div>
  );
}
