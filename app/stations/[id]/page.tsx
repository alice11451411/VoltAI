"use client";

import { useT } from "@/lib/i18n/context";
import { useMemo, useState, useRef, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Zap,
  DollarSign,
  Leaf,
  BarChart3,
  Thermometer,
  Clock,
  Wrench,
  TrendingUp,
  Activity,
} from "lucide-react";
import {
  generateStations,
  getStationDisplayName,
  getCityName,
  getCountryName,
} from "@/lib/data/mock";
import type { Station, ChargerUnit, EquitySplit } from "@/lib/data/mock";
import {
  formatCurrency,
  formatNumber,
  calcCarbonOffset,
  formatCO2,
} from "@/lib/utils/carbon-math";

const EQUITY_COLORS = {
  platform: "#F5A623",
  resource: "#2196F3",
  property: "#4CAF50",
  operator: "#9C27B0",
  investor: "#FF5722",
} as const;

const EQUITY_LABELS = [
  { key: "station.equity.platform", field: "platform" as const },
  { key: "station.equity.resource", field: "resource" as const },
  { key: "station.equity.property", field: "property" as const },
  { key: "station.equity.operator", field: "operator" as const },
  { key: "station.equity.investor", field: "investor" as const },
];

function chargerStatusColor(status: ChargerUnit["status"]): string {
  switch (status) {
    case "online": return "#4CAF50";
    case "charging": return "#2196F3";
    case "offline": return "#BDBDBD";
    case "fault": return "#EF4444";
  }
}

function chargerBorderColor(status: ChargerUnit["status"]): string {
  switch (status) {
    case "online":
    case "charging":
      return "border-l-[#4CAF50]";
    case "offline":
      return "border-l-[#F5A623]";
    case "fault":
      return "border-l-[#EF4444]";
  }
}

export default function StationDetailPage() {
  const { t, locale } = useT();
  const params = useParams<{ id: string }>();

  const allStations = useMemo(() => generateStations(), []);
  const station = useMemo(
    () => allStations.find((s) => s.id === params?.id) ?? null,
    [allStations, params?.id],
  );

  // ── Equity Split State ──────────────────────────────────────
  const defaultEquity: EquitySplit = { platform: 0, resource: 0, property: 0, operator: 0, investor: 0 };
  const [equity, setEquity] = useState<EquitySplit>(() => {
    if (station) return { ...station.equity };
    return defaultEquity;
  });
  const [saved, setSaved] = useState(false);
  const prevStationId = useRef<string | undefined>(undefined);

  // Reset equity when navigating to a different station
  useEffect(() => {
    if (station && params?.id !== prevStationId.current) {
      prevStationId.current = params?.id;
      setEquity({ ...station.equity });
      setSaved(false);
    }
  }, [station, params?.id]);

  if (!station) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="text-6xl font-bold text-[#BDBDBD] mb-4">404</div>
        <p className="text-[#757575] mb-6">{t("station.notFound")}</p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4CAF50]/10 text-[#4CAF50] font-medium text-sm hover:bg-[#4CAF50]/15 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("station.back")}
        </Link>
      </div>
    );
  }

  const chargers = station.chargers;
  const avgTemp = Math.round(
    chargers.reduce((sum, c) => sum + c.temperature, 0) / chargers.length,
  );
  const totalSessionsToday = chargers.reduce(
    (sum, c) => sum + c.sessionsToday,
    0,
  );
  const lastMaintenance = chargers
    .map((c) => c.lastMaintenance)
    .sort()
    .reverse()[0];
  const avgSessionDuration = Math.round(25 + Math.random() * 35);
  const peakHour =
    station.city.includes("Dubai") || station.city.includes("Abu Dhabi")
      ? "17:00-19:00"
      : station.city.includes("Riyadh") || station.city.includes("Jeddah")
        ? "16:00-18:00"
        : "15:00-17:00";

  const co2Offset = calcCarbonOffset(station.dailyKwh, station.country);
  const revenuePerKwh =
    station.dailyKwh > 0
      ? formatCurrency(station.dailyRevenue / station.dailyKwh)
      : "-";

  // Revenue breakdown (mock allocation)
  const electricityRevenue = Math.round(station.dailyRevenue * 0.5);
  const serviceFees = Math.round(station.dailyRevenue * 0.35);
  const parkingFees = station.dailyRevenue - electricityRevenue - serviceFees;
  const maxRevenueCategory = Math.max(
    electricityRevenue,
    serviceFees,
    parkingFees,
  );

  // ── Equity change handler ───────────────────────────────────
  function handleEquityChange(field: keyof EquitySplit, newValue: number) {
    const oldValue = equity[field];
    const delta = newValue - oldValue;
    const others = (Object.keys(equity) as (keyof EquitySplit)[]).filter((k) => k !== field);
    const totalOthers = others.reduce((s, k) => s + equity[k], 0);

    const newEquity: EquitySplit = { ...equity, [field]: newValue };
    others.forEach((k) => {
      if (totalOthers === 0) {
        newEquity[k] = Math.round((100 - newValue) / others.length);
      } else {
        const share = equity[k] / totalOthers;
        newEquity[k] = Math.max(0, Math.round(equity[k] - delta * share));
      }
    });

    // Fix rounding to ensure sum = 100
    const sum = Object.values(newEquity).reduce((a: number, b: number) => a + b, 0);
    if (sum !== 100) {
      const diff = 100 - sum;
      const largest = others.reduce((a, b) => (newEquity[a] > newEquity[b] ? a : b));
      newEquity[largest] += diff;
    }

    setEquity(newEquity);
    setSaved(false);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Back Button + Header */}
      <div className="mb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-[#757575] hover:text-[#1C1C1C] transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("station.back")}
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#1C1C1C]">
              {getStationDisplayName(station, locale)}
            </h1>
            <p className="text-sm text-[#757575] mt-1">
              {getCityName(station.city, locale)},{" "}
              {getCountryName(station.country, locale)}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${
              station.status === "online"
                ? "bg-[#4CAF50]/10 text-[#4CAF50]"
                : "bg-[#BDBDBD]/15 text-[#BDBDBD]"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                station.status === "online" ? "bg-[#4CAF50]" : "bg-[#BDBDBD]"
              }`}
            />
            {station.status === "online"
              ? t("dashboard.status.online")
              : t("dashboard.status.offline")}
          </span>
        </div>
      </div>

      {/* Section 1: Key Metrics Grid */}
      <div className="mb-8">
        <h2 className="text-base font-semibold text-[#1C1C1C] mb-4">
          {t("station.metrics.title")}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {/* Total Chargers */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#81C784]/10">
            <div className="text-xs text-[#757575] mb-1">
              {t("station.metrics.chargers")}
            </div>
            <div className="text-xl font-bold text-[#1C1C1C] tabular-nums">
              {station.totalChargers}
            </div>
          </div>

          {/* Active Chargers */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#81C784]/10">
            <div className="text-xs text-[#757575] mb-1">
              {t("station.metrics.active")}
            </div>
            <div className="text-xl font-bold text-[#4CAF50] tabular-nums">
              {station.activeChargers}
            </div>
          </div>

          {/* Daily Revenue */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#81C784]/10">
            <div className="flex items-center gap-1.5 mb-1">
              <DollarSign className="h-3 w-3 text-[#81C784]" />
              <span className="text-xs text-[#757575]">
                {t("station.metrics.dailyRevenue")}
              </span>
            </div>
            <div className="text-xl font-bold text-[#1C1C1C] tabular-nums">
              {formatCurrency(station.dailyRevenue)}
            </div>
          </div>

          {/* Daily kWh */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#81C784]/10">
            <div className="flex items-center gap-1.5 mb-1">
              <Zap className="h-3 w-3 text-[#F5A623]" />
              <span className="text-xs text-[#757575]">
                {t("station.metrics.dailyKwh")}
              </span>
            </div>
            <div className="text-xl font-bold text-[#1C1C1C] tabular-nums">
              {formatNumber(station.dailyKwh)}
            </div>
          </div>

          {/* Utilization */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#81C784]/10">
            <div className="flex items-center gap-1.5 mb-1">
              <BarChart3 className="h-3 w-3 text-[#F5A623]" />
              <span className="text-xs text-[#757575]">
                {t("station.metrics.utilization")}
              </span>
            </div>
            <div className="flex items-end gap-1.5">
              <div className="text-xl font-bold text-[#1C1C1C] tabular-nums">
                {station.utilization}%
              </div>
              <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden mb-1.5">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${station.utilization}%`,
                    background: "linear-gradient(90deg, #4CAF50, #81C784)",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Avg Session Duration */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#81C784]/10">
            <div className="flex items-center gap-1.5 mb-1">
              <Clock className="h-3 w-3 text-[#2196F3]" />
              <span className="text-xs text-[#757575]">
                {t("station.metrics.avgSession")}
              </span>
            </div>
            <div className="text-xl font-bold text-[#1C1C1C] tabular-nums">
              {avgSessionDuration}{" "}
              <span className="text-sm font-normal text-[#757575]">
                {t("station.metrics.min")}
              </span>
            </div>
          </div>

          {/* Peak Hour */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#81C784]/10">
            <div className="flex items-center gap-1.5 mb-1">
              <TrendingUp className="h-3 w-3 text-[#F5A623]" />
              <span className="text-xs text-[#757575]">
                {t("station.metrics.peakHour")}
              </span>
            </div>
            <div className="text-xl font-bold text-[#1C1C1C] tabular-nums">
              {peakHour}
            </div>
          </div>

          {/* CO2 Offset */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#81C784]/10">
            <div className="flex items-center gap-1.5 mb-1">
              <Leaf className="h-3 w-3 text-[#4CAF50]" />
              <span className="text-xs text-[#757575]">
                {t("station.metrics.co2Offset")}
              </span>
            </div>
            <div className="text-xl font-bold text-[#4CAF50] tabular-nums">
              {formatCO2(co2Offset)}
            </div>
          </div>

          {/* Revenue/kWh */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#81C784]/10">
            <div className="flex items-center gap-1.5 mb-1">
              <Activity className="h-3 w-3 text-[#9C27B0]" />
              <span className="text-xs text-[#757575]">
                {t("station.metrics.revenuePerKwh")}
              </span>
            </div>
            <div className="text-xl font-bold text-[#1C1C1C] tabular-nums">
              {revenuePerKwh}
            </div>
          </div>

          {/* Avg Temperature */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#81C784]/10">
            <div className="flex items-center gap-1.5 mb-1">
              <Thermometer className="h-3 w-3 text-[#FF5722]" />
              <span className="text-xs text-[#757575]">
                {t("station.metrics.avgTemp")}
              </span>
            </div>
            <div className="text-xl font-bold text-[#1C1C1C] tabular-nums">
              {avgTemp}°C
            </div>
          </div>

          {/* Sessions Today */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#81C784]/10">
            <div className="flex items-center gap-1.5 mb-1">
              <Zap className="h-3 w-3 text-[#2196F3]" />
              <span className="text-xs text-[#757575]">
                {t("station.metrics.sessionsToday")}
              </span>
            </div>
            <div className="text-xl font-bold text-[#1C1C1C] tabular-nums">
              {totalSessionsToday}
            </div>
          </div>

          {/* Last Maintenance */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#81C784]/10">
            <div className="flex items-center gap-1.5 mb-1">
              <Wrench className="h-3 w-3 text-[#757575]" />
              <span className="text-xs text-[#757575]">
                {t("station.metrics.lastMaintenance")}
              </span>
            </div>
            <div className="text-sm font-semibold text-[#1C1C1C] tabular-nums">
              {new Date(lastMaintenance).toLocaleDateString(
                locale === "zh" ? "zh-CN" : "en-US",
                { month: "short", day: "numeric" },
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Charger Monitoring Grid */}
      <div className="mb-8">
        <h2 className="text-base font-semibold text-[#1C1C1C] mb-4">
          {t("station.chargers.title")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {chargers.map((c) => (
            <div
              key={c.id}
              className={`bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-[#81C784]/10 border-l-4 ${chargerBorderColor(c.status)}`}
            >
              {/* Header row: ID + Status dot */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-[#1C1C1C]">{c.id}</span>
                <span
                  className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: chargerStatusColor(c.status) }}
                  title={c.status}
                />
              </div>

              {/* Brand + Model + Power */}
              <div className="text-xs sm:text-sm text-[#757575] space-y-0.5 mb-3">
                <div className="flex justify-between">
                  <span>{t("station.chargers.brand")}</span>
                  <span className="text-[#1C1C1C] font-medium">
                    {c.brand} {c.model}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t("station.chargers.power")}</span>
                  <span className="text-[#1C1C1C] font-medium tabular-nums">
                    {c.power} kW
                  </span>
                </div>
              </div>

              {/* Utilization bar */}
              <div className="mb-3">
                <div className="flex items-center justify-between text-xs sm:text-sm mb-1">
                  <span className="text-[#BDBDBD]">
                    {t("station.metrics.utilization")}
                  </span>
                  <span className="font-semibold text-[#1C1C1C] tabular-nums">
                    {c.utilization}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${c.utilization}%`,
                      backgroundColor: chargerStatusColor(c.status),
                    }}
                  />
                </div>
              </div>

              {/* Stats row: Temp + Sessions + Revenue */}
              <div className="grid grid-cols-3 gap-2 text-xs sm:text-sm">
                <div>
                  <div className="text-[#BDBDBD] mb-0.5">
                    {t("station.chargers.temp")}
                  </div>
                  <div className="font-medium text-[#1C1C1C] tabular-nums">
                    {c.temperature}°C
                  </div>
                </div>
                <div>
                  <div className="text-[#BDBDBD] mb-0.5">
                    {t("station.chargers.sessions")}
                  </div>
                  <div className="font-medium text-[#1C1C1C] tabular-nums">
                    {c.sessionsToday}
                  </div>
                </div>
                <div>
                  <div className="text-[#BDBDBD] mb-0.5">
                    {t("station.chargers.revenue")}
                  </div>
                  <div className="font-medium text-[#4CAF50] tabular-nums">
                    {formatCurrency(c.revenueToday)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Five-Party Equity Split — Interactive */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-[#1C1C1C]">
            {t("station.equity.title")}
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setEquity({ ...station.equity });
                setSaved(false);
              }}
              className="text-xs px-3 py-1.5 rounded-lg border border-[#81C784]/20 text-[#757575] hover:bg-[#F5F5F5] transition-colors"
            >
              Reset to Default
            </button>
            <button
              onClick={() => setSaved(true)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                saved
                  ? "bg-[#4CAF50] text-white"
                  : "bg-[#4CAF50]/10 text-[#4CAF50] hover:bg-[#4CAF50]/20"
              }`}
            >
              {saved ? "Saved ✓" : "Save"}
            </button>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-[#81C784]/10">
          <div className="space-y-5">
            {EQUITY_LABELS.map(({ key, field }) => {
              const value = equity[field];
              return (
                <div key={field}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: EQUITY_COLORS[field] }}
                      />
                      <span className="text-sm font-medium text-[#1C1C1C]">
                        {t(key)}
                      </span>
                    </div>
                    <span
                      className="text-sm font-bold tabular-nums min-w-[3rem] text-right"
                      style={{ color: EQUITY_COLORS[field] }}
                    >
                      {value}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={value}
                    onChange={(e) =>
                      handleEquityChange(field, parseInt(e.target.value, 10))
                    }
                    className="w-full h-2 rounded-full appearance-none cursor-pointer"
                    style={{
                      background: `linear-gradient(to right, ${EQUITY_COLORS[field]} ${value}%, #E5E7EB ${value}%)`,
                      accentColor: EQUITY_COLORS[field],
                    }}
                  />
                </div>
              );
            })}
          </div>
          <p className="text-xs text-[#BDBDBD] mt-5 pt-4 border-t border-[#81C784]/10">
            {t("station.equity.note")}
          </p>
        </div>
      </div>

      {/* Section 4: Revenue Breakdown */}
      <div className="mb-8">
        <h2 className="text-base font-semibold text-[#1C1C1C] mb-4">
          {t("station.revenue.title")}
        </h2>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-[#81C784]/10">
          <div className="space-y-4">
            {/* Electricity Revenue */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-[#1C1C1C]">
                  {t("station.revenue.electricity")}
                </span>
                <span className="text-sm font-bold text-[#F5A623] tabular-nums">
                  {formatCurrency(electricityRevenue)}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${
                      maxRevenueCategory > 0
                        ? (electricityRevenue / maxRevenueCategory) * 100
                        : 0
                    }%`,
                    backgroundColor: "#F5A623",
                  }}
                />
              </div>
            </div>

            {/* Service Fees */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-[#1C1C1C]">
                  {t("station.revenue.service")}
                </span>
                <span className="text-sm font-bold text-[#2196F3] tabular-nums">
                  {formatCurrency(serviceFees)}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${
                      maxRevenueCategory > 0
                        ? (serviceFees / maxRevenueCategory) * 100
                        : 0
                    }%`,
                    backgroundColor: "#2196F3",
                  }}
                />
              </div>
            </div>

            {/* Parking & Occupancy Fees */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-[#1C1C1C]">
                  {t("station.revenue.parking")}
                </span>
                <span className="text-sm font-bold text-[#4CAF50] tabular-nums">
                  {formatCurrency(parkingFees)}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${
                      maxRevenueCategory > 0
                        ? (parkingFees / maxRevenueCategory) * 100
                        : 0
                    }%`,
                    backgroundColor: "#4CAF50",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
