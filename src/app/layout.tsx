import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import GlobalChrome from "@/components/chrome/GlobalChrome";

const plusJakartaSans = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-display", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "EquiTask · AI Workload Balancer & Focus Coach", template: "%s · EquiTask" },
  description: "AI turns a spoken project brief into capacity-weighted tasks, spots overload before deadlines slip, and rebalances team workloads in one click.",
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon.ico" }], apple: "/logo.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#070A16" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${plusJakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="antialiased">
        <GlobalChrome />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
