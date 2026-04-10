import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Laboratory Report Studio",
  description: "Prototype studio for designing blood test reports and exporting branded PDFs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased bg-white">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
