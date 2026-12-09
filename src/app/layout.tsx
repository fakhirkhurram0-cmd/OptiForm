
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OptiForm",
  description: "Smart Optical Business Management System"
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
