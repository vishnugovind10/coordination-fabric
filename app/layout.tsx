import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coordination Fabric",
  description:
    "A deterministic infrastructure observatory for machine-native coordination under pressure.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
