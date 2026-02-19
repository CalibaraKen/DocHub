import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";
import { Sidebar } from "@/components/layout/sidebar";

export const metadata: Metadata = {
  title: "DocHub – Turn ideas into living docs",
  description:
    "Capture ideas, tag roles, generate AI drafts, and collaborate with change requests.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Providers>
          <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 bg-muted/10">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
