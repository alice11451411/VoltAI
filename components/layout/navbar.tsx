"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bolt, BarChart3, MapPin, Leaf, MessageCircle, Languages, Zap, AlertTriangle, DollarSign, Type, Menu, X } from "lucide-react";
import { useT } from "@/lib/i18n/context";
import { NotificationBell } from "@/components/layout/notification-bell";

const links = [
  { href: "/dashboard", labelKey: "nav.dashboard" as const, icon: Bolt },
  { href: "/analytics", labelKey: "nav.analytics" as const, icon: BarChart3 },
  { href: "/map", labelKey: "nav.map" as const, icon: MapPin },
  { href: "/carbon", labelKey: "nav.carbon" as const, icon: Leaf },
  { href: "/assistant", labelKey: "nav.assistant" as const, icon: MessageCircle },
  { href: "/orders", labelKey: "nav.orders" as const, icon: Zap },
  { href: "/alerts", labelKey: "nav.alerts" as const, icon: AlertTriangle },
  { href: "/finance", labelKey: "nav.finance" as const, icon: DollarSign },
];

export function Navbar() {
  const pathname = usePathname();
  const { t, locale, setLocale } = useT();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleLocale = () => {
    setLocale(locale === "en" ? "zh" : "en");
  };

  const [fontScale, setFontScale] = useState<number | null>(null);

  useEffect(() => {
    const saved = parseFloat(localStorage.getItem("voltail-font-scale") || "1.0");
    setFontScale(saved);
    document.documentElement.style.fontSize = `${saved * 100}%`;
  }, []);

  useEffect(() => {
    if (fontScale === null) return;
    document.documentElement.style.fontSize = `${fontScale * 100}%`;
    localStorage.setItem("voltail-font-scale", String(fontScale));
  }, [fontScale]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileMenuOpen]);

  const toggleFontSize = () => {
    setFontScale((prev) => {
      const current = prev ?? 1.0;
      return current === 0.9 ? 1.0 : current === 1.0 ? 1.1 : 0.9;
    });
  };

  const fontLabel = fontScale === null ? "M" : fontScale === 0.9 ? "S" : fontScale === 1.0 ? "M" : "L";

  return (
    <header className="sticky top-0 z-50 border-b border-[#81C784]/20 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F5A623] text-white shadow-sm shadow-[#F5A623]/30 transition-transform group-hover:scale-105">
            <Bolt className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="text-lg font-bold text-[#1C1C1C]">VoltAI</span>
            <span className="ml-2 text-xs text-[#757575]">قدرة</span>
          </div>
        </Link>

        <nav className="hidden sm:flex items-center gap-1">
          {links.map((link) => {
            const isActive =
              pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2 sm:px-3.5 py-2 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-[#4CAF50]/10 text-[#4CAF50]"
                    : "text-[#757575] hover:bg-[#F5A623]/5 hover:text-[#1C1C1C]"
                }`}
              >
                <link.icon className="h-4 w-4" />
                <span className="hidden sm:inline">{t(link.labelKey)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleLocale}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#757575] hover:bg-[#F5A623]/10 hover:text-[#F5A623] transition-all border border-[#81C784]/20"
            title={t("lang.switchTo")}
          >
            <Languages className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("lang.en")} / {t("lang.zh")}</span>
          </button>
          <button
            onClick={toggleFontSize}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#757575] hover:bg-[#F5A623]/10 hover:text-[#F5A623] transition-all border border-[#81C784]/20"
            title={t("nav.fontSize")}
          >
            <Type className="h-3.5 w-3.5" />
            <span>{fontLabel}</span>
          </button>
          <NotificationBell />
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#4CAF50]/10 px-3 py-1 text-xs font-medium text-[#4CAF50]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4CAF50] animate-pulse" />
            {t("nav.systemOnline")}
          </span>
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="sm:hidden inline-flex items-center justify-center rounded-lg p-2 text-[#757575] hover:bg-[#F5A623]/10 hover:text-[#F5A623] transition-all"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile sidebar + overlay */}
      <div
        className={`fixed inset-0 z-40 sm:hidden transition-opacity duration-300 ${
          mobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Overlay */}
        <div
          className="absolute inset-0 bg-black/30"
          onClick={() => setMobileMenuOpen(false)}
        />

        {/* Sidebar panel */}
        <div
          className={`absolute top-0 left-0 h-screen w-64 bg-white shadow-xl flex flex-col transition-transform duration-300 ease-in-out ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Header with close button */}
          <div className="flex items-center justify-between p-4 border-b border-[#81C784]/20 shrink-0">
            <span className="text-sm font-semibold text-[#1C1C1C]">VoltAI Navigation</span>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg p-1.5 text-[#757575] hover:bg-[#F5A623]/10 hover:text-[#F5A623] transition-all"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation links + controls */}
          <nav className="flex-1 min-h-0 overflow-y-auto p-4 overscroll-contain" style={{ WebkitOverflowScrolling: "touch" }}>
            <ul className="space-y-1">
              {links.map((link) => {
                const isActive =
                  pathname === link.href || pathname.startsWith(link.href + "/");
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`inline-flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                        isActive
                          ? "bg-[#4CAF50]/10 text-[#4CAF50]"
                          : "text-[#757575] hover:bg-[#F5A623]/5 hover:text-[#1C1C1C]"
                      }`}
                    >
                      <link.icon className="h-4 w-4 flex-shrink-0" />
                      <span>{t(link.labelKey)}</span>
                    </Link>
                  </li>
                );
              })}
              <li className="pt-2 mt-2 border-t border-[#81C784]/20">
                <button
                  onClick={toggleLocale}
                  className="inline-flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#757575] hover:bg-[#F5A623]/5 hover:text-[#1C1C1C] transition-all"
                >
                  <Languages className="h-4 w-4 flex-shrink-0" />
                  <span>{t("lang.en")} / {t("lang.zh")}</span>
                </button>
              </li>
              <li>
                <button
                  onClick={toggleFontSize}
                  className="inline-flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#757575] hover:bg-[#F5A623]/5 hover:text-[#1C1C1C] transition-all"
                >
                  <Type className="h-4 w-4 flex-shrink-0" />
                  <span>{t("nav.fontSize")} · {fontLabel}</span>
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
