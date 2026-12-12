"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Lock, MessageSquare } from "lucide-react";
import { useStudioStore } from "@/stores/studio-store";
import { PALETTE_SWATCHES, VENUE_INFO } from "@/features/editor/data";
import {
  fetchPortalDesign,
  submitPortalApproval,
  type PortalDesignOut,
} from "@/lib/studio-api";
import type { CameraMode, FloralPaletteId } from "@/features/editor/types";
import { cn } from "@/lib/utils";

const StudioViewportCanvas = dynamic(
  () => import("@/three/StudioViewportCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-studio-surface-lowest text-xs text-studio-on-surface-variant">
        Loading 3D wedding preview…
      </div>
    ),
  },
);

export function ClientPortalView({ token }: { token: string }) {
  const [portalData, setPortalData] = useState<PortalDesignOut | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [clientName, setClientName] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState<string | null>(null);

  const activePaletteId = useStudioStore((s) => s.activePaletteId);
  const setPalette = useStudioStore((s) => s.setPalette);
  const cameraMode = useStudioStore((s) => s.cameraMode);
  const setCameraMode = useStudioStore((s) => s.setCameraMode);

  const applyPortalResponse = (
    data: PortalDesignOut | null,
    errMessage?: string,
  ) => {
    if (data) {
      setPortalData(data);
      if (data.scene_graph) {
        const p = data.scene_graph.palette_id;
        if (p === "marigold" || p === "blush" || p === "ivory" || p === "sky") {
          setPalette(p);
        }
      }
      setLoading(false);
      return;
    }

    if (token === "demo") {
      setPortalData({
        design_id: "demo",
        title: VENUE_INFO.projectTitle,
        status: "shared",
        allow_client_color_swap: true,
        pin_required: false,
        pin_verified: true,
        venue: null,
        scene_graph: null,
        asset_signed_urls: {},
      });
      setLoading(false);
      return;
    }

    setErrorMsg(errMessage || "Unable to load shared design.");
    setLoading(false);
  };

  const handleUnlock = async (pin?: string) => {
    setLoading(true);
    setErrorMsg(null);
    const res = await fetchPortalDesign(token, pin);
    applyPortalResponse(res.data ?? null, res.error?.message);
  };

  useEffect(() => {
    let active = true;
    void fetchPortalDesign(token).then((res) => {
      if (!active) return;
      applyPortalResponse(res.data ?? null, res.error?.message);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleSubmit = async (status: "approved" | "changes_requested") => {
    if (!clientName.trim()) {
      setErrorMsg("Please enter your full name before submitting.");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);

    if (token === "demo") {
      setApprovalStatus(status);
      setSubmitting(false);
      return;
    }

    const res = await submitPortalApproval(token, {
      client_name: clientName.trim(),
      status,
      pin: pinInput || null,
      notes: notes.trim() || null,
    });
    setSubmitting(false);
    if (res.error || !res.data) {
      setErrorMsg(res.error?.message || "Failed to submit response.");
      return;
    }
    setApprovalStatus(res.data.status);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-studio-canvas text-xs text-studio-on-surface-variant">
        Loading VowSpace Client Portal…
      </div>
    );
  }

  if (portalData?.pin_required && !portalData.pin_verified) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-studio-canvas p-4">
        <div className="w-full max-w-sm rounded-xl border border-studio-outline-variant bg-studio-surface-low p-6">
          <div className="flex items-center gap-2 text-studio-primary">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider">
              PIN Protected
            </span>
          </div>
          <h1 className="mt-2 font-display text-lg text-studio-on-surface">
            {portalData.title}
          </h1>
          <p className="mt-1 text-xs text-studio-on-surface-variant">
            Enter your 4–6 digit PIN to preview and approve this 3D design.
          </p>

          {errorMsg && (
            <p className="mt-3 rounded-md border border-studio-error bg-studio-surface-lowest px-3 py-2 text-xs text-studio-error">
              {errorMsg}
            </p>
          )}

          <div className="mt-4 flex flex-col gap-3">
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter PIN"
              className="h-11 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest px-3 font-mono text-sm tracking-widest text-studio-on-surface focus:border-studio-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void handleUnlock(pinInput)}
              className="h-11 cursor-pointer rounded-lg bg-studio-primary text-xs font-semibold text-studio-on-primary hover:bg-studio-primary-container"
            >
              Unlock Design
            </button>
          </div>
        </div>
      </main>
    );
  }

  const cameraModes: readonly { id: CameraMode; label: string }[] = [
    { id: "perspective", label: "Perspective" },
    { id: "top", label: "Top Plan" },
    { id: "walkthrough", label: "Walkthrough" },
  ];

  const isLockedApproved =
    portalData?.status === "approved" || approvalStatus === "approved";

  return (
    <div className="flex min-h-screen flex-col bg-studio-canvas p-2 md:p-3">
      <header className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-studio-outline-variant bg-studio-surface-low px-4 py-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-studio-outline-variant bg-studio-surface-container px-2.5 text-xs text-studio-on-surface hover:border-studio-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Studio</span>
          </Link>
          <div>
            <h1 className="font-display text-base text-studio-on-surface">
              {portalData?.title || VENUE_INFO.projectTitle}
            </h1>
            <p className="text-[11px] text-studio-on-surface-variant">
              Client Preview Portal · {VENUE_INFO.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-1">
          {cameraModes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setCameraMode(m.id)}
              className={cn(
                "min-h-[36px] cursor-pointer rounded-md px-2.5 text-[11px] font-semibold",
                cameraMode === m.id
                  ? "bg-studio-surface-high text-studio-primary"
                  : "text-studio-on-surface-variant hover:text-studio-on-surface",
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid flex-1 gap-2 lg:grid-cols-[1fr_320px]">
        <section className="relative min-h-[420px] overflow-hidden rounded-xl border border-studio-outline-variant bg-studio-surface-container">
          <StudioViewportCanvas />
        </section>

        <aside className="flex flex-col justify-between gap-4 rounded-xl border border-studio-outline-variant bg-studio-surface-low p-4">
          <div className="flex flex-col gap-4">
            {errorMsg && (
              <div className="rounded-lg border border-studio-error bg-studio-surface-lowest px-3 py-2 text-xs text-studio-error">
                {errorMsg}
              </div>
            )}

            {portalData?.allow_client_color_swap && !isLockedApproved && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-studio-on-surface">
                  Permitted Floral &amp; Drape Palette
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {PALETTE_SWATCHES.map((swatch) => {
                    const active = activePaletteId === swatch.id;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => setPalette(swatch.id as FloralPaletteId)}
                        className={cn(
                          "flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs",
                          active
                            ? "border-studio-primary bg-studio-surface-high text-studio-on-surface"
                            : "border-studio-outline-variant bg-studio-surface-container text-studio-on-surface-variant",
                        )}
                      >
                        <span
                          className={cn(
                            "h-3 w-3 shrink-0 rounded-full",
                            swatch.swatchClass,
                          )}
                        />
                        <span>{swatch.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {isLockedApproved ? (
              <div className="rounded-lg border border-studio-success bg-studio-surface-lowest p-4">
                <div className="flex items-center gap-2 text-studio-success">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span className="text-xs font-semibold">Design Approved</span>
                </div>
                <p className="mt-1 text-xs text-studio-on-surface-variant">
                  This design is now frozen and your approval audit record has
                  been logged.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-studio-on-surface-variant">
                    Your Full Name
                  </span>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g. Meera Sharma"
                    className="h-11 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest px-3 text-xs text-studio-on-surface focus:border-studio-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-studio-on-surface-variant">
                    Notes (optional)
                  </span>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add floral or lighting feedback…"
                    className="rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-3 text-xs text-studio-on-surface focus:border-studio-primary focus:outline-none"
                  />
                </label>
              </div>
            )}
          </div>

          {!isLockedApproved && (
            <div className="flex flex-col gap-2 border-t border-studio-outline-variant pt-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit("approved")}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-studio-primary text-xs font-semibold text-studio-on-primary hover:bg-studio-primary-container disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Approve Design</span>
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit("changes_requested")}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-studio-outline-variant bg-studio-surface-container text-xs font-semibold text-studio-on-surface hover:border-studio-primary disabled:opacity-50"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>Request Changes</span>
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
