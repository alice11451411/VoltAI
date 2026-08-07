"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bolt, BarChart3, MapPin, Leaf, MessageCircle, Languages } from "lucide-react";
import { useT } from "@/lib/i18n/context";
import { NotificationBell } from "@/components/layout/notification-bell";

const links = [
  { href: "/dashboard", labelKey: "nav.dashboard" as const, icon: Bolt },
  { href: "/analytics", labelKey: "nav.analytics" as const, icon: BarChart3 },
  { href: "/map", labelKey: "nav.map" as const, icon: MapPin },
  { href: "/carbon", labelKey: "nav.carbon" as const, icon: Leaf },
  { href: "/assistant", labelKey: "nav.assistant" as const, icon: MessageCircle },
];

export function Navbar() {
  const pathname = usePathname();
  const { t, locale, setLocale } = useT();

  const toggleLocale = () => {
    setLocale(locale === "en" ? "zh" : "en");
  };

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

        <nav className="flex items-center gap-1">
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
          <NotificationBell />
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#4CAF50]/10 px-3 py-1 text-xs font-medium text-[#4CAF50]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4CAF50] animate-pulse" />
            {t("nav.systemOnline")}
          </span>
        </div>
      </div>
    </header>
  );
}
