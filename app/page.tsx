"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Bolt, Leaf, Globe } from "lucide-react";
import { useT } from "@/lib/i18n/context";
import { generateStations, generateStats } from "@/lib/data/mock";
import { formatCO2 } from "@/lib/utils/carbon-math";

const features = [
  {
    icon: Bolt,
    titleKey: "landing.features.ops.title",
    descKey: "landing.features.ops.desc",
    color: "bg-[#F5A623]/10 text-[#F5A623]",
  },
  {
    icon: Leaf,
    titleKey: "landing.features.carbon.title",
    descKey: "landing.features.carbon.desc",
    color: "bg-[#4CAF50]/10 text-[#4CAF50]",
  },
  {
    icon: Globe,
    titleKey: "landing.features.cross.title",
    descKey: "landing.features.cross.desc",
    color: "bg-[#2196F3]/10 text-[#2196F3]",
  },
];

export default function Page() {
  const { t } = useT();
  const [stats, setStats] = useState<ReturnType<typeof generateStats> | null>(null);

  useEffect(() => {
    const stations = generateStations();
    setStats(generateStats(stations));
  }, []);

  const statsItems = stats
    ? [
        { value: `${stats.totalStations}+`, labelKey: "landing.stats.stations" as const, color: "text-[#F5A623]" },
        { value: `${stats.activeChargers}+`, labelKey: "landing.stats.chargers" as const, color: "text-[#4CAF50]" },
        { value: formatCO2(stats.co2Offset), labelKey: "landing.stats.co2" as const, color: "text-[#F5A623]" },
      ]
    : [
        { value: "---", labelKey: "landing.stats.stations" as const, color: "text-[#F5A623]" },
        { value: "---", labelKey: "landing.stats.chargers" as const, color: "text-[#4CAF50]" },
        { value: "---", labelKey: "landing.stats.co2" as const, color: "text-[#F5A623]" },
      ];

  return (
    <main>
      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#FFFDF5] via-[#FFF8E7] to-[#F0F7E8]">
        {/* Sun glow decorative element */}
        <div
          aria-hidden="true"
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(245,166,35,0.3) 0%, rgba(245,166,35,0.05) 50%, transparent 70%)",
          }}
        />
        {/* Secondary green glow */}
        <div
          aria-hidden="true"
          className="absolute top-1/3 left-1/4 w-[300px] h-[300px] rounded-full opacity-15 blur-2xl pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(76,175,80,0.25) 0%, rgba(76,175,80,0.05) 50%, transparent 70%)",
          }}
        />

        <div className="relative z-10 text-center px-4 sm:px-6 max-w-3xl mx-auto animate-fade-in">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight tracking-tight">
            <span className="text-[#757575]">
              {t("landing.hero.line1")}
            </span>
            <br />
            <span className="text-[#F5A623]">{t("landing.hero.line2")}</span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-[#757575] max-w-2xl mx-auto leading-relaxed">
            {t("landing.hero.subtitle")}
          </p>

          <div className="mt-10">
            <Link
              href="/dashboard"
              className="inline-block bg-[#F5A623] hover:bg-[#E09510] text-white px-8 py-3 rounded-xl font-semibold shadow-lg shadow-[#F5A623]/20 transition-all hover:scale-105"
            >
              {t("landing.hero.cta")}
            </Link>
          </div>

          <p className="mt-6 text-sm text-[#757575]">
            {t("landing.hero.trust")}
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 sm:px-6 bg-[#FFFDF5]">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 stagger">
            {features.map(({ icon: Icon, titleKey, descKey, color }) => (
              <div
                key={titleKey}
                className="bg-white rounded-2xl p-8 shadow-sm border border-[#81C784]/10 hover:shadow-md transition-shadow"
              >
                <div
                  className={`inline-flex items-center justify-center w-12 h-12 rounded-full ${color}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-[#1C1C1C]">
                  {t(titleKey)}
                </h3>
                <p className="mt-3 text-[#757575] leading-relaxed">
                  {t(descKey)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 sm:px-6 bg-white">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-12 sm:gap-16">
          {statsItems.map(({ value, labelKey, color }) => (
            <div key={labelKey} className="text-center">
              <p className={`text-4xl font-bold ${color}`}>{value}</p>
              <p className="mt-1 text-[#757575] text-sm font-medium">
                {t(labelKey)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 bg-[#FFFDF5] border-t border-[#81C784]/10">
        <p className="text-center text-sm text-[#757575]">
          {t("landing.footer")}
        </p>
      </footer>
    </main>
  );
}
