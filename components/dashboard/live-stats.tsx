"use client";

import { useState, useEffect, useRef } from "react";
import { Bolt, Zap, DollarSign, Leaf, TrendingUp, TrendingDown } from "lucide-react";
import { useT } from "@/lib/i18n/context";
import { generateStations, generateStats } from "@/lib/data/mock";
import type { DashboardStats } from "@/lib/data/mock";
import { formatCurrency, formatCO2 } from "@/lib/utils/carbon-math";

export function LiveStats() {
  const { t } = useT();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const hasInitialized = useRef(false);

  // Initial load — runs once
  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;
    const stations = generateStations();
    setStats(generateStats(stations));
  }, []);

  // Live ticking — starts after initial load, stable interval
  useEffect(() => {
    if (!stats) return;
    const interval = setInterval(() => {
      setStats((prev) => {
        if (!prev) return prev;
        const addedKwh = Math.round(Math.random() * 12 + 3);
        const newKwh = prev.dailyKwh + addedKwh;
        const newRevenue = prev.dailyRevenue + Math.round(Math.random() * 6 + 2);
        const newCo2 = +(newKwh * 0.5 / 1000).toFixed(2);
        const chargerChange = Math.random() > 0.9 ? (Math.random() > 0.5 ? 1 : -1) : 0;
        const newChargers = Math.min(
          prev.totalStations * 8,
          Math.max(0, prev.activeChargers + chargerChange),
        );
        return {
          ...prev,
          dailyKwh: newKwh,
          dailyRevenue: newRevenue,
          co2Offset: newCo2,
          activeChargers: newChargers,
        };
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [stats !== null]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8 stagger">
      {/* Total Stations */}
      <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-[#81C784]/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5A623]/10">
            <Bolt className="h-5 w-5 text-[#F5A623]" />
          </div>
          <span className="text-sm font-medium text-[#757575]">
            {t("dashboard.stats.stations")}
          </span>
        </div>
        <div className="text-2xl font-bold text-[#1C1C1C]">
          {stats?.totalStations ?? "—"}
        </div>
        <div className="mt-1 text-sm text-[#4CAF50]">
          {stats?.onlineRate ?? 0}% {t("dashboard.stats.online")}
        </div>
      </div>

      {/* Active Chargers */}
      <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-[#81C784]/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4CAF50]/10">
            <Zap className="h-5 w-5 text-[#4CAF50]" />
          </div>
          <span className="text-sm font-medium text-[#757575]">
            {t("dashboard.stats.chargers")}
          </span>
        </div>
        <div className="text-2xl font-bold text-[#1C1C1C]">
          {stats?.activeChargers ?? "—"}
        </div>
        <div className="mt-1 flex items-center gap-1 text-sm">
          {(stats?.utilizationTrend ?? 0) >= 0 ? (
            <>
              <TrendingUp className="h-3.5 w-3.5 text-[#4CAF50]" />
              <span className="text-[#4CAF50]">
                +{stats?.utilizationTrend}% util.
              </span>
            </>
          ) : (
            <>
              <TrendingDown className="h-3.5 w-3.5 text-red-400" />
              <span className="text-red-400">
                {stats?.utilizationTrend}% util.
              </span>
            </>
          )}
        </div>
      </div>

      {/* Daily Revenue */}
      <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-[#81C784]/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#81C784]/10">
            <DollarSign className="h-5 w-5 text-[#81C784]" />
          </div>
          <span className="text-sm font-medium text-[#757575]">
            {t("dashboard.stats.revenue")}
          </span>
        </div>
        <div className="text-2xl font-bold text-[#1C1C1C]">
          {stats ? formatCurrency(stats.dailyRevenue) : "—"}
        </div>
        <div className="mt-1 flex items-center gap-1 text-sm">
          {(stats?.revenueTrend ?? 0) >= 0 ? (
            <>
              <TrendingUp className="h-3.5 w-3.5 text-[#4CAF50]" />
              <span className="text-[#4CAF50]">
                +{stats?.revenueTrend}%
              </span>
            </>
          ) : (
            <>
              <TrendingDown className="h-3.5 w-3.5 text-red-400" />
              <span className="text-red-400">
                {stats?.revenueTrend}%
              </span>
            </>
          )}
        </div>
      </div>

      {/* CO2 Offset */}
      <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-[#81C784]/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4CAF50]/10">
            <Leaf className="h-5 w-5 text-[#4CAF50]" />
          </div>
          <span className="text-sm font-medium text-[#757575]">
            {t("dashboard.stats.co2")}
          </span>
        </div>
        <div className="text-2xl font-bold text-[#1C1C1C]">
          {stats ? formatCO2(stats.co2Offset) : "—"}
        </div>
        <div className="mt-1 text-sm text-[#757575]">{t("dashboard.stats.today")}</div>
        {stats && (
          <div className="mt-0.5 text-xs text-[#81C784]">
            {t("dashboard.co2.equivalent", { trees: Math.round(stats.co2Offset * 50) })}
          </div>
        )}
      </div>
    </div>
  );
}
