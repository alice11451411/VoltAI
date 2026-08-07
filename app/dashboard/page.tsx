"use client";

import { useT } from "@/lib/i18n/context";
import { useState, useEffect, useMemo } from "react";
import {
  Zap,
  Circle,
  Trophy,
  AlertTriangle,
  X,
  Sun,
  Moon,
  Sparkles,
  Clock,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  generateStations,
  generateLoadForecast,
  getStationDisplayName,
} from "@/lib/data/mock";
import type {
  Station,
  LoadForecast,
} from "@/lib/data/mock";
import { LiveStats } from "@/components/dashboard/live-stats";
import { formatCurrency, formatCO2, calcCarbonOffset } from "@/lib/utils/carbon-math";
import Link from "next/link";

// ── Types ────────────────────────────────────────────────────
interface ChargingSession {
  id: string;
  time: string;
  stationName: string;
  chargerId: string;
  kWh: number;
  duration: number;
  revenue: number;
}

function generateRecentSessions(stations: Station[]): ChargingSession[] {
  const sessions: ChargingSession[] = [];
  const now = new Date();
  for (let i = 0; i < 5; i++) {
    const station = stations[Math.floor(Math.random() * stations.length)];
    const minsAgo = i * 15 + Math.floor(Math.random() * 30);
    const time = new Date(now.getTime() - minsAgo * 60000);
    const kWh = Math.round((10 + Math.random() * 40) * 100) / 100;
    const duration = Math.round(15 + Math.random() * 45);
    sessions.push({
      id: `CS-${String(Date.now()).slice(-6)}-${i}`,
      time: `${String(time.getHours()).padStart(2, "0")}:${String(time.getMinutes()).padStart(2, "0")}`,
      stationName: station.name,
      chargerId: `CH-${String(Math.floor(Math.random() * 12) + 1).padStart(2, "0")}`,
      kWh,
      duration,
      revenue: Math.round(kWh * 0.35 * 100) / 100,
    });
  }
  return sessions;
}

export default function DashboardPage() {
  const { t, locale } = useT();
  const [stations, setStations] = useState<Station[]>([]);
  const [loadForecast, setLoadForecast] = useState<LoadForecast[]>([]);
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);

  useEffect(() => {
    setStations(generateStations());
    setLoadForecast(generateLoadForecast());
  }, []);

  const recentSessions = useMemo(() => {
    if (stations.length === 0) return [];
    return generateRecentSessions(stations);
  }, [stations]);

  const displayStations = stations.slice(0, 8);

  // ── Memoized subsections — avoid re-renders on unrelated state changes ──

  const pricingSection = useMemo(() => (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#F5A623]" />
          <h2 className="text-sm font-semibold text-[#1C1C1C]">
            {t("dashboard.pricing.title")}
          </h2>
        </div>
        <span className="inline-flex items-center rounded-full bg-[#4CAF50]/10 px-2.5 py-0.5 text-xs font-medium text-[#4CAF50]">
          {t("dashboard.pricing.autoOptimized")}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {/* Peak */}
        <div className="bg-white rounded-xl p-3 shadow-sm border border-[#81C784]/10">
          <div className="flex items-center gap-1.5 mb-1">
            <Zap className="h-4 w-4 text-[#EF4444]" />
            <span className="text-xs font-medium text-[#757575]">
              {t("dashboard.pricing.peak")}
            </span>
          </div>
          <div className="text-lg font-bold text-[#EF4444]">
            $0.42<span className="text-xs font-normal text-[#757575]">/kWh</span>
          </div>
          <div className="text-[10px] text-[#757575] mt-0.5">
            {t("dashboard.pricing.peakTime")} &middot;{" "}
            {t("dashboard.pricing.aboveBase", { pct: "8" })}
          </div>
        </div>
        {/* Mid */}
        <div className="bg-white rounded-xl p-3 shadow-sm border border-[#81C784]/10">
          <div className="flex items-center gap-1.5 mb-1">
            <Sun className="h-4 w-4 text-[#F5A623]" />
            <span className="text-xs font-medium text-[#757575]">
              {t("dashboard.pricing.mid")}
            </span>
          </div>
          <div className="text-lg font-bold text-[#F5A623]">
            $0.35<span className="text-xs font-normal text-[#757575]">/kWh</span>
          </div>
          <div className="text-[10px] text-[#757575] mt-0.5">
            {t("dashboard.pricing.midTime")} &middot;{" "}
            {t("dashboard.pricing.baseRate")}
          </div>
        </div>
        {/* Off-peak */}
        <div className="bg-white rounded-xl p-3 shadow-sm border border-[#81C784]/10">
          <div className="flex items-center gap-1.5 mb-1">
            <Moon className="h-4 w-4 text-[#4CAF50]" />
            <span className="text-xs font-medium text-[#757575]">
              {t("dashboard.pricing.offPeak")}
            </span>
          </div>
          <div className="text-lg font-bold text-[#4CAF50]">
            $0.28<span className="text-xs font-normal text-[#757575]">/kWh</span>
          </div>
          <div className="text-[10px] text-[#757575] mt-0.5">
            {t("dashboard.pricing.offPeakTime")} &middot;{" "}
            {t("dashboard.pricing.belowBase", { pct: "15" })}
          </div>
        </div>
      </div>
    </div>
  ), [t]);

  const rankingSection = useMemo(() => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
      {/* Top Performers */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#81C784]/10">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="h-4 w-4 text-[#F5A623]" />
          <h2 className="text-sm font-semibold text-[#1C1C1C]">
            {t("dashboard.ranking.top")}
          </h2>
        </div>
        <div className="space-y-0">
          {[...stations]
            .sort((a, b) => b.dailyRevenue - a.dailyRevenue)
            .slice(0, 3)
            .map((s, i) => (
              <div
                key={s.id}
                className="flex items-center justify-between py-2.5 border-b border-[#81C784]/05 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-[#1C1C1C] truncate">
                    {getStationDisplayName(s, locale)}
                  </div>
                  <div className="text-xs text-[#757575]">
                    {s.city}, {s.country}
                  </div>
                </div>
                <div className="flex items-center gap-4 ml-3 shrink-0">
                  <div className="text-right">
                    <div className="text-sm font-semibold text-[#4CAF50] tabular-nums">
                      {formatCurrency(s.dailyRevenue)}
                    </div>
                    <div className="text-xs text-[#757575]">
                      {s.utilization}% util.
                    </div>
                  </div>
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#4CAF50]/10 text-xs font-bold text-[#4CAF50]">
                    {i + 1}
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Needs Attention */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#81C784]/10">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="h-4 w-4 text-[#F5A623]" />
          <h2 className="text-sm font-semibold text-[#1C1C1C]">
            {t("dashboard.ranking.bottom")}
          </h2>
        </div>
        <div className="space-y-0">
          {[...stations]
            .sort((a, b) => a.utilization - b.utilization)
            .slice(0, 3)
            .map((s, i) => (
              <div
                key={s.id}
                className="flex items-center justify-between py-2.5 border-b border-[#81C784]/05 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-[#1C1C1C] truncate">
                    {getStationDisplayName(s, locale)}
                  </div>
                  <div className="text-xs text-[#757575]">
                    {s.city}, {s.country}
                  </div>
                </div>
                <div className="flex items-center gap-4 ml-3 shrink-0">
                  <div className="text-right">
                    <div className="text-sm font-semibold text-[#F5A623] tabular-nums">
                      {s.utilization}%
                    </div>
                    <div className="text-xs text-[#757575]">
                      {formatCurrency(s.dailyRevenue)}
                    </div>
                  </div>
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F5A623]/10 text-xs font-bold text-[#F5A623]">
                    {i + 1}
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  ), [stations, t, locale]);

  const chartsSection = useMemo(() => (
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

      {/* Revenue by Station */}
      <div className="lg:col-span-1 bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-[#81C784]/10">
        <h2 className="text-base font-semibold text-[#1C1C1C] mb-4">
          {t("dashboard.chart.revenueByStation")}
        </h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={(() => {
                const top6 = [...stations]
                  .sort((a, b) => b.dailyRevenue - a.dailyRevenue)
                  .slice(0, 6);
                return top6.map((s) => {
                  const displayName = getStationDisplayName(s, locale);
                  return {
                    name:
                      displayName.length > 16
                        ? displayName.slice(0, 14) + "..."
                        : displayName,
                    revenue: s.dailyRevenue,
                    fullName: displayName,
                  };
                });
              })()}
              layout="vertical"
              margin={{ top: 4, right: 12, left: 4, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E5E7EB"
                horizontal={false}
              />
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: "#757575" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                dataKey="name"
                type="category"
                tick={{ fontSize: 11, fill: "#757575" }}
                axisLine={false}
                tickLine={false}
                width={110}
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
                labelFormatter={(label, payload) => {
                  const d = payload?.[0]?.payload as
                    | { fullName?: string }
                    | undefined;
                  return d?.fullName ?? label;
                }}
              />
              <Bar dataKey="revenue" radius={[0, 4, 4, 0]} barSize={18}>
                {(() => {
                  const top6 = [...stations]
                    .sort((a, b) => b.dailyRevenue - a.dailyRevenue)
                    .slice(0, 6);
                  const maxRev = top6[0]?.dailyRevenue ?? 1;
                  return top6.map((s, i) => {
                    const ratio = s.dailyRevenue / (maxRev || 1);
                    const r = Math.round(
                      76 + (245 - 76) * ratio
                    );
                    const g = Math.round(
                      175 - (175 - 166) * (1 - ratio)
                    );
                    const b = Math.round(
                      80 - (80 - 35) * (1 - ratio)
                    );
                    return (
                      <Cell
                        key={s.id}
                        fill={`rgb(${r}, ${g}, ${b})`}
                      />
                    );
                  });
                })()}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  ), [loadForecast, stations, t, locale]);

  const tableSection = useMemo(() => (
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
                className="border-b border-[#81C784]/05 hover:bg-[#FFFDF5] transition-colors cursor-pointer"
                onClick={() => setSelectedStation(s)}
              >
                <td className="px-5 py-3.5 font-medium text-[#1C1C1C]">
                  {getStationDisplayName(s, locale)}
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
  ), [displayStations, t, locale]);

  const sessionsSection = useMemo(() => (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-[#81C784]/10 mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-[#81C784]" />
          <h2 className="text-base font-semibold text-[#1C1C1C]">
            {t("dashboard.sessions.title")}
          </h2>
        </div>
        <Link
          href="/analytics"
          className="text-xs font-medium text-[#81C784] hover:text-[#4CAF50] transition-colors"
        >
          {t("dashboard.sessions.viewAll")} &rarr;
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#81C784]/10">
              <th className="text-left py-2 pr-3 font-medium text-[#757575]">
                {t("dashboard.sessions.time")}
              </th>
              <th className="text-left py-2 pr-3 font-medium text-[#757575]">
                {t("dashboard.sessions.station")}
              </th>
              <th className="text-left py-2 pr-3 font-medium text-[#757575]">
                {t("dashboard.sessions.charger")}
              </th>
              <th className="text-right py-2 pr-3 font-medium text-[#757575]">
                {t("dashboard.sessions.kwh")}
              </th>
              <th className="text-right py-2 pr-3 font-medium text-[#757575]">
                {t("dashboard.sessions.duration")}
              </th>
              <th className="text-right py-2 font-medium text-[#757575]">
                {t("dashboard.sessions.revenue")}
              </th>
            </tr>
          </thead>
          <tbody>
            {recentSessions.map((s) => (
              <tr
                key={s.id}
                className="border-b border-[#81C784]/05 text-[#1C1C1C]"
              >
                <td className="py-2 pr-3 tabular-nums">{s.time}</td>
                <td className="py-2 pr-3 max-w-[140px] truncate">
                  {s.stationName}
                </td>
                <td className="py-2 pr-3 text-[#757575]">{s.chargerId}</td>
                <td className="py-2 pr-3 text-right tabular-nums">
                  {s.kWh.toFixed(1)}
                </td>
                <td className="py-2 pr-3 text-right tabular-nums text-[#757575]">
                  {s.duration}
                  {t("dashboard.sessions.min")}
                </td>
                <td className="py-2 text-right tabular-nums font-medium">
                  ${s.revenue.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  ), [recentSessions, t, locale]);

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
      <LiveStats />

      {/* ── AI Dynamic Pricing ────────────────────────────────────── */}
      {pricingSection}

      {/* ── Station Performance Ranking ─────────────────────────────── */}
      {rankingSection}

      {/* ── Charts ─────────────────────────────────────────────────── */}
      {chartsSection}

      {/* ── Station List ───────────────────────────────────────────── */}
      {tableSection}

      {/* ── Recent Charging Sessions ──────────────────────────────── */}
      {sessionsSection}

      {/* ── Station Detail Modal ───────────────────────────────────── */}
      {selectedStation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          onClick={() => setSelectedStation(null)}
        >
          <div
            className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full mx-auto overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 pt-6 pb-4 flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#1C1C1C]">
                  {getStationDisplayName(selectedStation, locale)}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-[#757575]">
                    {selectedStation.city}, {selectedStation.country}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium rounded-full px-2 py-0.5 ${
                      selectedStation.status === "online"
                        ? "bg-[#4CAF50]/10 text-[#4CAF50]"
                        : "bg-[#BDBDBD]/15 text-[#BDBDBD]"
                    }`}
                  >
                    <Circle
                      className={`h-1.5 w-1.5 fill-current ${
                        selectedStation.status === "online"
                          ? "text-[#4CAF50]"
                          : "text-[#BDBDBD]"
                      }`}
                    />
                    {selectedStation.status === "online"
                      ? t("dashboard.status.online")
                      : t("dashboard.status.offline")}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedStation(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                aria-label="Close"
              >
                <X className="h-4 w-4 text-[#757575]" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 pb-6">
              {/* Key Metrics Grid */}
              <div className="grid grid-cols-2 gap-4 mb-5">
                <div className="bg-[#F5F5F5] rounded-xl p-4">
                  <div className="text-xs text-[#757575] mb-1">
                    {t("dashboard.stats.chargers")}
                  </div>
                  <div className="text-xl font-bold text-[#1C1C1C] tabular-nums">
                    {selectedStation.activeChargers}
                    <span className="text-sm font-normal text-[#757575]">
                      /{selectedStation.totalChargers}
                    </span>
                  </div>
                </div>
                <div className="bg-[#F5F5F5] rounded-xl p-4">
                  <div className="text-xs text-[#757575] mb-1">
                    {t("dashboard.stats.revenue")}
                  </div>
                  <div className="text-xl font-bold text-[#1C1C1C] tabular-nums">
                    {formatCurrency(selectedStation.dailyRevenue)}
                  </div>
                </div>
                <div className="bg-[#F5F5F5] rounded-xl p-4">
                  <div className="text-xs text-[#757575] mb-1">
                    {t("dashboard.modal.dailyKwh")}
                  </div>
                  <div className="text-xl font-bold text-[#1C1C1C] tabular-nums">
                    {selectedStation.dailyKwh.toLocaleString()}
                    <span className="text-sm font-normal text-[#757575]">
                      {" "}kWh
                    </span>
                  </div>
                </div>
                <div className="bg-[#F5F5F5] rounded-xl p-4">
                  <div className="text-xs text-[#757575] mb-1">
                    {t("dashboard.modal.co2offset")}
                  </div>
                  <div className="text-xl font-bold text-[#1C1C1C] tabular-nums">
                    {formatCO2(
                      calcCarbonOffset(
                        selectedStation.dailyKwh,
                        selectedStation.country
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Utilization Bar */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-[#1C1C1C]">
                    {t("dashboard.table.utilization")}
                  </span>
                  <span className="text-sm font-semibold text-[#1C1C1C] tabular-nums">
                    {selectedStation.utilization}%
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${selectedStation.utilization}%`,
                      background: `linear-gradient(90deg, #EF4444, #F5A623, #4CAF50)`,
                    }}
                  />
                </div>
              </div>

              {/* View on Map Link */}
              <div className="flex gap-3">
                <Link
                  href={`/map?station=${selectedStation.id}`}
                  className="flex-1 text-center py-2.5 rounded-xl bg-[#4CAF50]/10 text-[#4CAF50] font-medium text-sm hover:bg-[#4CAF50]/15 transition-colors"
                >
                  {t("dashboard.modal.viewOnMap")}
                </Link>
                <Link
                  href={`/stations/${selectedStation.id}`}
                  className="flex-1 text-center py-2.5 rounded-xl bg-[#F5A623]/10 text-[#F5A623] font-medium text-sm hover:bg-[#F5A623]/15 transition-colors"
                >
                  Full Station Detail &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
