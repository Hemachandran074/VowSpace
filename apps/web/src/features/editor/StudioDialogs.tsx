"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, ExternalLink, Lock, Trash2, X } from "lucide-react";
import { useStudioStore } from "@/stores/studio-store";
import { VENUE_INFO } from "@/features/editor/data";

export function StudioDialogs() {
  const [copied, setCopied] = useState(false);
  const [pinEnabled, setPinEnabled] = useState(true);
  const [pinCode, setPinCode] = useState("4829");
  const [issuing, setIssuing] = useState(false);

  const shareOpen = useStudioStore((s) => s.shareModalOpen);
  const setShareOpen = useStudioStore((s) => s.setShareModalOpen);
  const quoteOpen = useStudioStore((s) => s.quoteModalOpen);
  const setQuoteOpen = useStudioStore((s) => s.setQuoteModalOpen);
  const allowColorSwap = useStudioStore((s) => s.allowClientColorSwap);
  const variants = useStudioStore((s) => s.variants);
  const activeVariantId = useStudioStore((s) => s.activeVariantId);
  const shareLinks = useStudioStore((s) => s.shareLinks);
  const latestShareUrl = useStudioStore((s) => s.latestShareUrl);
  const issueShareLink = useStudioStore((s) => s.issueShareLink);
  const revokeShareLinkById = useStudioStore((s) => s.revokeShareLinkById);

  const activeVariant =
    variants.find((v) => v.id === activeVariantId) ?? variants[0];

  const shareUrl = latestShareUrl || "/portal/demo";

  const handleGenerateAndCopy = async () => {
    setIssuing(true);
    const issued = await issueShareLink(
      pinEnabled ? pinCode : null,
      allowColorSwap,
    );
    setIssuing(false);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(issued);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      {shareOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-studio-canvas/90 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-studio-outline-variant bg-studio-surface-container p-5">
            <div className="flex items-center justify-between gap-2 border-b border-studio-outline-variant pb-3">
              <div>
                <h2
                  id="share-dialog-title"
                  className="font-display text-base text-studio-on-surface"
                >
                  Share with Client
                </h2>
                <p className="text-xs text-studio-on-surface-variant">
                  {VENUE_INFO.projectTitle} · {activeVariant.optionLabel}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close share dialog"
                onClick={() => setShareOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-studio-outline-variant bg-studio-surface-high text-studio-on-surface-variant hover:text-studio-on-surface"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest px-3 py-2">
                <span className="truncate font-mono text-[11px] text-studio-on-surface">
                  {shareUrl}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Link
                    href={shareUrl.startsWith("http") ? new URL(shareUrl).pathname : shareUrl}
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-studio-outline-variant bg-studio-surface-high px-2 text-[10px] font-semibold text-studio-on-surface hover:border-studio-primary"
                  >
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    Open
                  </Link>
                  <button
                    type="button"
                    disabled={issuing}
                    onClick={() => void handleGenerateAndCopy()}
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md bg-studio-primary px-2.5 text-[10px] font-semibold text-studio-on-primary hover:bg-studio-primary-container disabled:opacity-50"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        {issuing ? "Creating…" : "Issue & Copy"}
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-studio-outline-variant bg-studio-surface-low px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <Lock
                    className="h-3.5 w-3.5 text-studio-primary"
                    aria-hidden="true"
                  />
                  <span className="text-xs text-studio-on-surface">
                    Require 4–6 digit PIN
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setPinEnabled((v) => !v)}
                  className="cursor-pointer rounded-md border border-studio-outline-variant bg-studio-surface-high px-2 py-0.5 text-[10px] font-semibold text-studio-primary"
                >
                  {pinEnabled ? "Enabled" : "Disabled"}
                </button>
              </div>

              {pinEnabled && (
                <label className="flex items-center justify-between rounded-lg border border-studio-outline-variant bg-studio-surface-low px-3 py-2">
                  <span className="text-xs text-studio-on-surface-variant">
                    Client Access PIN
                  </span>
                  <input
                    type="text"
                    maxLength={6}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="w-24 rounded-md border border-studio-outline-variant bg-studio-surface-lowest px-2 py-1 text-right font-mono text-xs tabular-nums text-studio-on-surface focus:border-studio-primary focus:outline-none"
                  />
                </label>
              )}

              {shareLinks.length > 0 && (
                <div className="flex flex-col gap-1.5 border-t border-studio-outline-variant pt-2.5">
                  <span className="text-[11px] font-semibold text-studio-on-surface-variant">
                    Issued Share Links ({shareLinks.length})
                  </span>
                  {shareLinks.slice(0, 3).map((link) => (
                    <div
                      key={link.id}
                      className="flex items-center justify-between rounded-md border border-studio-outline-variant bg-studio-surface-lowest px-2.5 py-1.5 text-[10px]"
                    >
                      <span className="font-mono text-studio-on-surface-variant">
                        {link.is_revoked ? "Revoked" : "Active"} ·{" "}
                        {link.has_pin ? "PIN" : "Open"}
                      </span>
                      {!link.is_revoked && (
                        <button
                          type="button"
                          onClick={() => void revokeShareLinkById(link.id)}
                          className="inline-flex cursor-pointer items-center gap-1 text-studio-error hover:underline"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <p className="text-[11px] text-studio-on-surface-variant">
                Client color swap:{" "}
                <span className="font-semibold text-studio-on-surface">
                  {allowColorSwap ? "Permitted" : "Locked"}
                </span>
                . Structural elements remain locked.
              </p>
            </div>
          </div>
        </div>
      )}

      {quoteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-studio-canvas/90 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-studio-outline-variant bg-studio-surface-container p-5">
            <div className="flex items-center justify-between gap-2 border-b border-studio-outline-variant pb-3">
              <div>
                <h2
                  id="quote-dialog-title"
                  className="font-display text-base text-studio-on-surface"
                >
                  Quotation Summary
                </h2>
                <p className="text-xs text-studio-on-surface-variant">
                  {VENUE_INFO.name} · {activeVariant.optionLabel}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close quotation dialog"
                onClick={() => setQuoteOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-studio-outline-variant bg-studio-surface-high text-studio-on-surface-variant hover:text-studio-on-surface"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-2 font-mono text-xs tabular-nums">
              {[
                ["Lotus Mandap · Floral Canopy", 3400],
                ["Fluted Brass Stage Backdrop", 2200],
                ["Marigold Entrance & Aisle Pillars", 2510],
                ["Crystal Tier Chandeliers (×2)", 1780],
                ["Banquet Round Seating (12 Clusters)", 4960],
              ].map(([item, price]) => (
                <div
                  key={item}
                  className="flex items-center justify-between border-b border-studio-outline-variant py-1.5"
                >
                  <span className="font-sans text-studio-on-surface-variant">
                    {item}
                  </span>
                  <span className="text-studio-on-surface">
                    ${Number(price).toLocaleString("en-US")}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between pt-2 text-sm font-semibold">
                <span className="font-sans text-studio-on-surface">
                  Estimated Total ({activeVariant.optionLabel})
                </span>
                <span className="text-studio-primary">
                  ${activeVariant.quoteUsd.toLocaleString("en-US")}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
