import { Suspense } from "react";
import { ClientPortalView } from "@/features/portal/ClientPortalView";

async function PortalTokenLoader({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <ClientPortalView token={token} />;
}

export default function PortalPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-studio-canvas text-xs text-studio-on-surface-variant">
          Loading VowSpace Client Portal…
        </div>
      }
    >
      <PortalTokenLoader params={params} />
    </Suspense>
  );
}
