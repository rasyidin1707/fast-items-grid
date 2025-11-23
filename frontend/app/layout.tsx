import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";

import { Providers } from "./providers";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap"
});

export const metadata: Metadata = {
  title: "Fast Items Dashboard",
  description: "Virtualized data explorer for 100k+ items"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={spaceGrotesk.variable}>
      <body className="font-sans text-ink bg-transparent">
        <Providers>
          <div className="min-h-screen max-w-6xl mx-auto px-6 py-8 space-y-6">
            <header className="flex flex-col gap-2">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Operational</p>
              <h1 className="text-3xl font-semibold text-ink">High-Performance Items Grid</h1>
              <p className="text-slate-600">
                100k+ records with server-side filtering, caching, and virtualized rendering.
              </p>
            </header>
            <main className="glass rounded-xl shadow-card p-4 md:p-6">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
