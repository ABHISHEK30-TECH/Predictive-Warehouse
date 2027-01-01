import type { Metadata } from "next";
import { Fraunces } from "next/font/google"; // CHANGED
import "./globals.css";
import { AppShell } from "../components/AppShell";
import { SITE_URL } from "../lib/seo";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display" }); // CHANGED

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Acme Stockline",
  description:
    "Warehouse inventory platform with demand forecasting, stockout risk prediction and purchase order approvals.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={display.variable}>
      {" "}
      {/* CHANGED */}
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
