"use client";

import { useT } from "@/lib/i18n/context";
import { useState, useEffect } from "react";
import {
  Bolt,
  Zap,
  DollarSign,
  Leaf,
  TrendingUp,
  TrendingDown,
  Circle,
} from "lucide-react";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  generateStations,
  generateLoadForecast,
  generateRevenueData,
  generateStats,
} from "@/lib/data/mock";
import type {
  Station,
  LoadForecast,
  RevenuePoint,
  DashboardStats,
} from "@/lib/data/mock";
import { formatCurrency, formatCO2 } from "@/lib/utils/carbon-math";

export default function DashboardPage() {
  const { t } = useT();
  const [stations, setStations] = useState<Station[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loadForecast, setLoadForecast] = useState<LoadForecast[]>([]);
  const [revenueData, setRevenueData] = useState<RevenuePoint[]>([]);

  useEffect(() => {
    const s = generateStations();
    setStations(s);
    setStats(generateStats(s));
    setLoadForecast(generateLoadForecast());
    setRevenueData(generateRevenueData());
  }, []);

  // ── Live data ticking ────────────────────────────────────────────
  useEffect(() => {
    if (!stats) return;
    const interval = setInterval(() => {
      setStats(prev => {
        if (!prev) return prev;
        const addedKwh = Math.round(Math.random() * 12 + 3);
        const newKwh = prev.dailyKwh + addedKwh;
        const newRevenue = prev.dailyRevenue + Math.round(Math.random() * 6 + 2);
        const newCo2 = (newKwh * 0.5) / 1000;
        const chargerChange = Math.random() > 0.9 ? (Math.random() > 0.5 ? 1 : -1) : 0;
        const newChargers = Math.min(
          prev.totalStations * 8,
          Math.max(0, prev.activeChargers + chargerChange),
        );
        return {
          ...prev,
          dailyKwh: newKwh,
          dailyRevenue: newRevenue,
          co2Offset: +newCo2.toFixed(2),
          activeChargers: newChargers,
        };
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [stats]);

  const displayStations = stations.slice(0, 8);

  function utilizationBarColor(v: number) {
    if (v > 60) return "bg-[#4CAF50]";
    if (v >= 30) return "bg-[#F5A623]";
    return "bg-red-400";
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1C]">
          {t("dashboard.title")}
        </h1>
        <div className="inline-flex items-center gap-2 rounded-full bg-[#81C784]/15 px-4 py-1.5 text-sm font-medium text-[#4CAF50]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-pulse rounded-full bg-[#4CAF50] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4CAF50]" />
          </span>
          Live
        </div>
      </div>

      {/* ── Stats Cards ────────────────────────────────────────────── */}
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

      {/* ── Charts ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
        {/* AI Load Prediction */}
        <div className="lg:col-span-2 bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-[#81C784]/10">
          <h2 className="text-base font-semibold text-[#1C1C1C] mb-4">
            {t("dashboard.chart.load")}
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={loadForecast}
                margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="predictedGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#F5A623" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#F5A623" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 12, fill: "#757575" }}
                  axisLine={{ stroke: "#E5E7EB" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#757575" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "0.75rem",
                    border: "1px solid #81C78430",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="predicted"
                  stroke="#F5A623"
                  strokeWidth={2}
                  fill="url(#predictedGradient)"
                  name={t("dashboard.chart.predicted")}
                />
                <Area
                  type="monotone"
                  dataKey="actual"
                  stroke="#4CAF50"
                  strokeWidth={2}
                  fill="none"
                  name={t("dashboard.chart.actual")}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Trend */}
        <div className="lg:col-span-1 bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-[#81C784]/10">
          <h2 className="text-base font-semibold text-[#1C1C1C] mb-4">
            {t("dashboard.chart.revenue")}
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={revenueData}
                margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#757575" }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#757575" }}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "0.75rem",
                    border: "1px solid #81C78430",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                  }}
                  formatter={(value) => [
                    formatCurrency(Number(value)),
                    t("dashboard.chart.revenueLabel"),
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#4CAF50"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: "#4CAF50" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── Station List ───────────────────────────────────────────── */}
      <div className="bg-white rounded-xl shadow-sm border border-[#81C784]/10 overflow-hidden">
        <div className="px-5 py-4 border-b border-[#81C784]/10">
          <h2 className="text-base font-semibold text-[#1C1C1C]">
            {t("dashboard.table.title")}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#81C784]/10 bg-[#FFFDF5]">
                <th className="text-left px-5 py-3 font-medium text-[#757575]">
                  {t("dashboard.table.station")}
                </th>
                <th className="text-left px-5 py-3 font-medium text-[#757575]">
                  {t("dashboard.table.location")}
                </th>
                <th className="text-left px-5 py-3 font-medium text-[#757575]">
                  {t("dashboard.table.status")}
                </th>
                <th className="text-left px-5 py-3 font-medium text-[#757575]">
                  {t("dashboard.table.utilization")}
                </th>
                <th className="text-right px-5 py-3 font-medium text-[#757575]">
                  {t("dashboard.table.revenue")}
                </th>
              </tr>
            </thead>
            <tbody>
              {displayStations.map((s) => (
                <tr
                  key={s.id}
                  className="border-b border-[#81C784]/05 hover:bg-[#FFFDF5] transition-colors"
                >
                  <td className="px-5 py-3.5 font-medium text-[#1C1C1C]">
                    {s.name}
                  </td>
                  <td className="px-5 py-3.5 text-[#757575]">
                    {s.city}, {s.country}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Circle
                        className={`h-2 w-2 fill-current ${
                          s.status === "online"
                            ? "text-[#4CAF50]"
                            : "text-[#BDBDBD]"
                        }`}
                      />
                      <span
                        className={
                          s.status === "online"
                            ? "text-[#4CAF50]"
                            : "text-[#BDBDBD]"
                        }
                      >
                        {s.status === "online" ? t("dashboard.status.online") : t("dashboard.status.offline")}
                      </span>
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 rounded-full bg-gray-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${utilizationBarColor(s.utilization)}`}
                          style={{ width: `${s.utilization}%` }}
                        />
                      </div>
                      <span className="text-xs text-[#757575] tabular-nums">
                        {s.utilization}%
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right font-medium text-[#1C1C1C] tabular-nums">
                    {formatCurrency(s.dailyRevenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
