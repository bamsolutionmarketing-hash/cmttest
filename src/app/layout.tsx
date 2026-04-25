import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VFPilot CMT",
  description: "CMT Level I Training & Testing System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className="min-h-full flex flex-col font-sans bg-grid-tech text-foreground antialiased selection:bg-blue-500/10">
        {children}
      </body>
    </html>
  );
}
