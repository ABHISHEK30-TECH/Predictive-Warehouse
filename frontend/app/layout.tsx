import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "../components/AppShell";
import { SITE_URL } from "../lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Predictive Warehouse Stockout & Reordering Agent",
  description:
    "Warehouse inventory platform with demand forecasting, stockout risk prediction and purchase order approvals.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
