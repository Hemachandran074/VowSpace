import type { Metadata } from "next";
import "@fontsource/alata/400.css";
import "@fontsource/instrument-sans/400.css";
import "@fontsource/instrument-sans/500.css";
import "@fontsource/instrument-sans/600.css";
import "@fontsource/instrument-sans/700.css";
import "@fontsource/spline-sans-mono/400.css";
import "@fontsource/spline-sans-mono/500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "VowSpace — 3D Decoration Studio",
  description:
    "Compose 3D wedding venue layouts, customize floral finishes, compare variants, and share interactive scenes with clients.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="studio" className="dark h-full antialiased">
      <body className="min-h-full bg-studio-surface font-sans text-studio-on-surface">
        {children}
      </body>
    </html>
  );
}
