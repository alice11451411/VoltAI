import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { I18nWrapper } from "@/components/layout/i18n-wrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VoltAI (Qudra) — AI-Powered EV Charging Operations",
  description:
    "AI-driven EV charging station operations platform for the Middle East. Smart management, dynamic pricing, carbon credit monetization.",
  keywords: ["EV charging", "AI", "Middle East", "carbon credits", "SaaS"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      </head>
      <body className="min-h-screen flex flex-col bg-[#FFFDF5] text-[#1C1C1C]">
        <I18nWrapper>
          <Navbar />
          <main className="flex-1">{children}</main>
        </I18nWrapper>
      </body>
    </html>
  );
}
