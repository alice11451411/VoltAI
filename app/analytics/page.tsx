"use client";

import { useT } from "@/lib/i18n/context";
import { Fragment, useState, useEffect, useMemo, useCallback } from "react";
import {
  BarChart3, Search, ArrowUpDown, TrendingUp,
  TrendingDown, Factory,
} from "lucide-react";
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { generateStations, getStationDisplayName } from "@/lib/data/mock";
import type { Station } from "@/lib/data/mock";
import { formatCurrency, formatNumber, calcCarbonOffset } from "@/lib/utils/carbon-math";
import Link from "next/link";

type TimeRange = "today" | "thisWeek" | "thisMonth" | "last30Days";
type SortField = "name" | "city" | "country" | "chargers" | "activeChargers" | "utilization" | "dailyRevenue" | "dailyKwh" | "co2Offset";
type SortDir = "asc" | "desc";

const TIME_RANGE_LABELS: { key: TimeRange; labelKey: string }[] = [
  { key: "today", labelKey: "analytics.filter.today" },
  { key: "thisWeek", labelKey: "analytics.filter.week" },
  { key: "thisMonth", labelKey: "analytics.filter.month" },
  { key: "last30Days", labelKey: "analytics.filter.month30" },
];

const UTIL_COLORS = ["#EF4444", "#F5A623", "#4CAF50", "#2E7D32"];

function generateHourlyUtilization(station: Station) {
  return Array.from({ length: 24 }, (_, hour) => {
    let base = station.utilization * 0.65;
    if (hour >= 7 && hour <= 9) base = station.utilization * 1.18;
    else if (hour >= 16 && hour <= 19) base = station.utilization * 1.25;
    else if (hour >= 10 && hour <= 14) base = station.utilization * 0.85;
    else if (hour >= 22 || hour <= 4) base = station.utilization * 0.35;
    const val = Math.min(100, Math.max(5, Math.round(base + (Math.random() - 0.5) * 15)));
    return { hour: `${hour}:00`, utilization: val };
  });
}

const PEAK_HOURS_MOCK = [
  { labelKey: "analytics.peakHours.morning", value: 78, stationCount: 9 },
  { labelKey: "analytics.peakHours.noon", value: 62, stationCount: 7 },
  { labelKey: "analytics.peakHours.afternoon", value: 55, stationCount: 5 },
  { labelKey: "analytics.peakHours.evening", value: 85, stationCount: 10 },
  { labelKey: "analytics.peakHours.night", value: 28, stationCount: 2 },
];

const BRANDS = ["ABB", "Tritium", "StarCharge", "Wallbox", "Siemens"];

const BRAND_COLORS: Record<string, string> = {
  ABB: "#E53935",
  Tritium: "#1E88E5",
  StarCharge: "#FB8C00",
  Wallbox: "#43A047",
  Siemens: "#00ACC1",
};

interface BrandStat {
  brand: string;
  total: number;
  avgUtil: number;
  totalRevenue: number;
  avgTemp: number;
  faultRate: number;
  stationsUsing: number;
}

interface BrandMatrix {
  [brand: string]: { [stationId: string]: number };
}

function generateBrandData(stations: Station[]): {
  brandStats: BrandStat[];
  matrix: BrandMatrix;
  totalChargers: number;
} {
  const brandStats: BrandStat[] = BRANDS.map((brand) => {
    const allBrandChargers = stations.flatMap((s) =>
      s.chargers.filter((c) => c.brand === brand)
    );
    const total = allBrandChargers.length;
    const avgUtil = total > 0
      ? Math.round(allBrandChargers.reduce((sum, c) => sum + c.utilization, 0) / total)
      : 0;
    const totalRevenue = Math.round(allBrandChargers.reduce((sum, c) => sum + c.revenueToday, 0));
    const avgTemp = total > 0
      ? Math.round(allBrandChargers.reduce((sum, c) => sum + c.temperature, 0) / total)
      : 0;
    const faultCount = allBrandChargers.filter((c) => c.status === "fault").length;
    const faultRate = total > 0 ? parseFloat(((faultCount / total) * 100).toFixed(1)) : 0;
    const stationSet = new Set(allBrandChargers.map((c) => {
      const station = stations.find((s) => s.chargers.some((u) => u.id === c.id));
      return station?.id ?? "";
    }));
    return { brand, total, avgUtil, totalRevenue, avgTemp, faultRate, stationsUsing: stationSet.size };
  });

  const matrix: BrandMatrix = {};
  BRANDS.forEach((brand) => {
    matrix[brand] = {};
  });
  stations.forEach((s) => {
    BRANDS.forEach((brand) => {
      const count = s.chargers.filter((c) => c.brand === brand).length;
      if (count > 0) {
        matrix[brand][s.id] = count;
      }
    });
  });

  const totalChargers = stations.reduce((sum, s) => sum + s.totalChargers, 0);
  return { brandStats, matrix, totalChargers };
}

interface ChargingSession {
  id: string;
  startTime: string;
  endTime: string;
  stationName: string;
  chargerId: string;
  kWh: number;
  duration: number;
  revenue: number;
  driverId: string;
  paymentMethod: string;
  status: "completed" | "in-progress" | "failed";
}

function generateAllSessions(stations: Station[]): ChargingSession[] {
  const sessions: ChargingSession[] = [];
  const now = new Date();
  for (let i = 0; i < 50; i++) {
    const station = stations[Math.floor(Math.random() * stations.length)];
    const minsAgo = Math.floor(Math.random() * 1440);
    const startTime = new Date(now.getTime() - minsAgo * 60000);
    const kWh = Math.round((5 + Math.random() * 50) * 100) / 100;
    const duration = Math.round(10 + Math.random() * 90);
    const endTime = new Date(startTime.getTime() + duration * 60000);
    const formatTime = (d: Date) => {
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const h = String(d.getHours()).padStart(2, '0');
      const m = String(d.getMinutes()).padStart(2, '0');
      return `2026-${month}-${day} ${h}:${m}`;
    };
    sessions.push({
      id: `CS-${String(Date.now()).slice(-6)}-${String(i).padStart(3, '0')}`,
      startTime: formatTime(startTime),
      endTime: formatTime(endTime),
      stationName: station.name,
      chargerId: `CH-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}`,
      kWh,
      duration,
      revenue: Math.round(kWh * 0.35 * 100) / 100,
      driverId: `DRV-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`,
      paymentMethod: ["RFID Card", "App", "Credit Card"][Math.floor(Math.random() * 3)],
      status: (["completed", "completed", "completed", "in-progress", "failed"] as const)[Math.floor(Math.random() * 5)],
    });
  }
  return sessions.sort((a, b) => b.startTime.localeCompare(a.startTime));
}

export default function AnalyticsPage() {
  const { t, locale } = useT();
  const [stations, setStations] = useState<Station[]>([]);
  const [timeRange, setTimeRange] = useState<TimeRange>("today");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>("dailyRevenue");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hourlyCache, setHourlyCache] = useState<Record<string, { hour: string; utilization: number }[]>>({});
  const [activeTab, setActiveTab] = useState<"overview" | "sessions" | "manufacturers">("overview");
  const [sessionSearch, setSessionSearch] = useState("");
  const [sessionStationFilter, setSessionStationFilter] = useState("");

  const timeRangeMultiplier: Record<TimeRange, number> = {
    today: 1,
    thisWeek: 7,
    thisMonth: 30,
    last30Days: 30,
  };

  useEffect(() => {
    const base = generateStations();
    const mult = timeRangeMultiplier[timeRange];
    const varied = base.map((s) => ({
      ...s,
      dailyRevenue: Math.round(s.dailyRevenue * mult * (0.85 + Math.random() * 0.3)),
      dailyKwh: Math.round(s.dailyKwh * mult * (0.85 + Math.random() * 0.3)),
      utilization: Math.min(100, Math.round(s.utilization * (0.9 + Math.random() * 0.2))),
    }));
    setStations(varied);
  }, [timeRange]);

  useEffect(() => {
    const cache: Record<string, { hour: string; utilization: number }[]> = {};
    stations.forEach((st) => { cache[st.id] = generateHourlyUtilization(st); });
    setHourlyCache(cache);
  }, [stations]);

  const filtered = useMemo(() => {
    let list = stations;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q));
    }
    return [...list].sort((a, b) => {
      let va: number | string, vb: number | string;
      switch (sortField) {
        case "name": va = a.name; vb = b.name; break;
        case "city": va = a.city; vb = b.city; break;
        case "country": va = a.country; vb = b.country; break;
        case "chargers": va = a.totalChargers; vb = b.totalChargers; break;
        case "activeChargers": va = a.activeChargers; vb = b.activeChargers; break;
        case "utilization": va = a.utilization; vb = b.utilization; break;
        case "dailyRevenue": va = a.dailyRevenue; vb = b.dailyRevenue; break;
        case "dailyKwh": va = a.dailyKwh; vb = b.dailyKwh; break;
        case "co2Offset": {
          va = calcCarbonOffset(a.dailyKwh, a.country);
          vb = calcCarbonOffset(b.dailyKwh, b.country);
          break;
        }
        default: va = 0; vb = 0;
      }
      if (typeof va === "string" && typeof vb === "string") {
        return sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
      }
      return sortDir === "asc" ? (va as number) - (vb as number) : (vb as number) - (va as number);
    });
  }, [stations, searchQuery, sortField, sortDir]);

  const utilDist = useMemo(() => {
    if (activeTab !== "overview") return [];
    const brackets = [
      { name: t("analytics.utilization.bracket1"), min: 0, max: 30, count: 0, color: UTIL_COLORS[0] },
      { name: t("analytics.utilization.bracket2"), min: 31, max: 60, count: 0, color: UTIL_COLORS[1] },
      { name: t("analytics.utilization.bracket3"), min: 61, max: 85, count: 0, color: UTIL_COLORS[2] },
      { name: t("analytics.utilization.bracket4"), min: 86, max: 100, count: 0, color: UTIL_COLORS[3] },
    ];
    stations.forEach((s) => {
      for (const b of brackets) {
        if (s.utilization >= b.min && s.utilization <= b.max) { b.count++; break; }
      }
    });
    return brackets.filter((b) => b.count > 0);
  }, [stations, t, activeTab]);

  const revenueSorted = useMemo(() => {
    if (activeTab !== "overview") return [];
    return [...stations].sort((a, b) => b.dailyRevenue - a.dailyRevenue);
  }, [stations, activeTab]);

  const allSessions = useMemo(() => {
    if (activeTab !== "sessions" || stations.length === 0) return [];
    return generateAllSessions(stations);
  }, [stations, activeTab]);

  const brandData = useMemo(() => {
    if (activeTab !== "manufacturers" || stations.length === 0) return { brandStats: [] as BrandStat[], matrix: {} as BrandMatrix, totalChargers: 0 };
    return generateBrandData(stations);
  }, [stations, activeTab]);

  const sessionStationNames = useMemo(() => {
    const names = new Set(allSessions.map((s) => s.stationName));
    return Array.from(names).sort();
  }, [allSessions]);

  const filteredSessions = useMemo(() => {
    let list = allSessions;
    if (sessionSearch.trim()) {
      const q = sessionSearch.toLowerCase();
      list = list.filter(
        (s) =>
          s.driverId.toLowerCase().includes(q) ||
          s.stationName.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q)
      );
    }
    if (sessionStationFilter) {
      list = list.filter((s) => s.stationName === sessionStationFilter);
    }
    return list;
  }, [allSessions, sessionSearch, sessionStationFilter]);

  const sessionStats = useMemo(() => {
    const totalSessions = filteredSessions.length;
    const totalKwh = Math.round(filteredSessions.reduce((sum, s) => sum + s.kWh, 0) * 100) / 100;
    const totalRevenue = Math.round(filteredSessions.reduce((sum, s) => sum + s.revenue, 0) * 100) / 100;
    return { totalSessions, totalKwh, totalRevenue };
  }, [filteredSessions]);

  const avgRevenue = stations.length > 0
    ? Math.round(stations.reduce((sum, s) => sum + s.dailyRevenue, 0) / stations.length)
    : 0;

  const highestRevenue = revenueSorted[0];
  const lowestRevenue = revenueSorted[revenueSorted.length - 1];

  const handleSort = useCallback((field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }, [sortField]);

  const utilColor = useCallback((v: number) => {
    if (v > 70) return "#4CAF50";
    if (v >= 40) return "#F5A623";
    return "#EF4444";
  }, []);

  const utilBarColor = useCallback((v: number) => {
    if (v > 70) return "bg-[#4CAF50]";
    if (v >= 40) return "bg-[#F5A623]";
    return "bg-red-400";
  }, []);

  const statusDot = useCallback((s: Station) => {
    if (s.status === "online") return "bg-[#4CAF50]";
    if (s.status === "maintenance") return "bg-[#F5A623]";
    return "bg-red-400";
  }, []);

  const healthBorder = useCallback((s: Station) => {
    if (s.utilization > 70) return "border-l-[#4CAF50]";
    if (s.utilization >= 40) return "border-l-[#F5A623]";
    return "border-l-[#EF4444]";
  }, []);

  const overviewContent = useMemo(() => (
    <>
      {/* Section 1: Station Comparison Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#81C784]/10 overflow-hidden mb-8">
        <div className="px-5 py-4 border-b border-[#81C784]/10">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-[#757575]" />
            <input
              type="text"
              placeholder={t("analytics.search")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-sm text-[#1C1C1C] placeholder-[#BDBDBD] outline-none"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#81C784]/10 bg-[#FFFDF5]">
                {([
                  { field: "name" as SortField, label: t("analytics.table.station") },
                  { field: "city" as SortField, label: t("analytics.table.city") },
                  { field: "country" as SortField, label: t("analytics.table.country") },
                  { field: "chargers" as SortField, label: t("analytics.table.chargers") },
                  { field: "activeChargers" as SortField, label: t("analytics.table.active") },
                  { field: "utilization" as SortField, label: t("analytics.table.utilization") },
                  { field: "dailyRevenue" as SortField, label: t("analytics.table.revenue") },
                  { field: "dailyKwh" as SortField, label: t("analytics.table.kwh") },
                  { field: "co2Offset" as SortField, label: t("analytics.table.co2") },
                ] as const).map((col) => (
                  <th
                    key={col.field}
                    className={"text-left px-4 py-3 font-medium text-[#757575] cursor-pointer hover:text-[#1C1C1C] transition-colors select-none"}
                    onClick={() => handleSort(col.field)}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {sortField === col.field && (
                        <ArrowUpDown className="h-3 w-3" />
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-[#BDBDBD]">
                    No stations match your search.
                  </td>
                </tr>
              )}
              {filtered.map((s) => (
                <Fragment key={s.id}>
                  <tr
                    className={
                      "border-b border-[#81C784]/05 hover:bg-[#FFFDF5] transition-colors cursor-pointer " +
                      (expandedId === s.id ? "bg-[#FFFDF5]" : "")
                    }
                    onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
                  >
                    <td className="px-4 py-3 font-medium text-[#1C1C1C]">
                      <Link href={`/stations/${s.id}`} className="hover:text-[#4CAF50] transition-colors">
                        {getStationDisplayName(s, locale)}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-[#757575]">{s.city}</td>
                    <td className="px-4 py-3 text-[#757575]">{s.country}</td>
                    <td className="px-4 py-3 text-[#757575] tabular-nums">{s.totalChargers}</td>
                    <td className="px-4 py-3 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <span className={"h-2 w-2 rounded-full " + statusDot(s)} />
                        <span className="text-[#757575]">{s.activeChargers}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className={"h-full rounded-full " + utilBarColor(s.utilization)}
                            style={{ width: s.utilization + "%" }}
                          />
                        </div>
                        <span className="text-xs text-[#757575] tabular-nums">{s.utilization}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#1C1C1C] tabular-nums">
                      {formatCurrency(s.dailyRevenue)}
                    </td>
                    <td className="px-4 py-3 text-[#757575] tabular-nums">
                      {formatNumber(s.dailyKwh)}
                    </td>
                    <td className="px-4 py-3 text-[#4CAF50] tabular-nums">
                      {calcCarbonOffset(s.dailyKwh, s.country).toFixed(2)} t
                    </td>
                  </tr>
                  {/* Expanded Detail Row */}
                  {expandedId === s.id && (
                    <tr key={s.id + "-exp"}>
                      <td colSpan={9} className="px-4 py-4 bg-[#FFFDF5] border-b border-[#81C784]/10">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="bg-white rounded-xl p-4 border border-[#81C784]/10">
                            <div className="text-xs text-[#757575] mb-2">{t("analytics.detail.hourlyUtil")}</div>
                            <div className="flex items-end gap-0.5 h-16">
                              {(hourlyCache[s.id] || []).map((h, i) => (
                                <div
                                  key={i}
                                  className="flex-1 rounded-t-sm"
                                  style={{
                                    height: (h.utilization / 100 * 100) + "%",
                                    backgroundColor: h.utilization > 70 ? "#4CAF50" : h.utilization > 40 ? "#F5A623" : "#EF4444",
                                    opacity: 0.8,
                                  }}
                                  title={h.hour + ": " + h.utilization + "%"}
                                />
                              ))}
                            </div>
                            <div className="flex justify-between text-[9px] text-[#BDBDBD] mt-1">
                              <span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>23h</span>
                            </div>
                          </div>
                          <div className="bg-white rounded-xl p-4 border border-[#81C784]/10">
                            <div className="text-xs text-[#757575] mb-2">{t("analytics.detail.keyMetrics")}</div>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-[#757575]">{t("analytics.detail.status")}</span>
                                <span className="font-medium capitalize text-[#1C1C1C]">{s.status}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#757575]">{t("analytics.detail.chargers")}</span>
                                <span className="font-medium text-[#1C1C1C]">{s.activeChargers}/{s.totalChargers} {t("analytics.detail.active")}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#757575]">{t("analytics.detail.revenuePerKwh")}</span>
                                <span className="font-medium text-[#1C1C1C]">
                                  {(s.dailyKwh > 0 ? formatCurrency(s.dailyRevenue / s.dailyKwh) : "-")}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="bg-white rounded-xl p-4 border border-[#81C784]/10">
                            <div className="text-xs text-[#757575] mb-2">{t("analytics.detail.co2Impact")}</div>
                            <div className="text-2xl font-bold text-[#4CAF50]">
                              {calcCarbonOffset(s.dailyKwh, s.country).toFixed(2)}
                              <span className="text-sm font-normal text-[#757575]"> t</span>
                            </div>
                            <div className="text-xs text-[#81C784] mt-1">
                              {t("carbon.calculator.trees", { trees: (calcCarbonOffset(s.dailyKwh, s.country) * 50).toFixed(0) })}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 2: Utilization Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
        {/* Donut Chart */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#81C784]/10">
          <h2 className="text-base font-semibold text-[#1C1C1C] mb-4">
            {t("analytics.utilization.title")}
          </h2>
          {utilDist.length > 0 ? (
            <div className="flex items-center justify-center">
              <PieChart width={280} height={280}>
                <Pie
                  data={utilDist}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={110}
                  dataKey="count"
                  nameKey="name"
                  stroke="none"
                >
                  {utilDist.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "0.75rem",
                    border: "1px solid rgba(129, 199, 132, 0.2)",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                    fontSize: 13,
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  iconSize={8}
                  formatter={(value: string) => (
                    <span style={{ color: "#757575", fontSize: 12 }}>{value}</span>
                  )}
                />
              </PieChart>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-[#BDBDBD] text-sm">
              Loading...
            </div>
          )}
        </div>
        {/* Peak Hours */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#81C784]/10">
          <h2 className="text-base font-semibold text-[#1C1C1C] mb-4">
            {t("analytics.peakHours.title")}
          </h2>
          <div className="space-y-3">
            {PEAK_HOURS_MOCK.map((peak) => (
              <div key={peak.labelKey}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-[#1C1C1C]">{t(peak.labelKey)}</span>
                  <span className="text-sm font-semibold text-[#1C1C1C] tabular-nums">
                    {peak.value}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: peak.value + "%",
                      background: "linear-gradient(90deg, #4CAF50, #81C784)",
                    }}
                  />
                </div>
                <div className="text-xs text-[#757575] mt-0.5">
                  {peak.stationCount} of {stations.length} stations
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 3: Revenue Analysis */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#81C784]/10 mb-8">
        <h2 className="text-base font-semibold text-[#1C1C1C] mb-4">
          {t("analytics.revenue.title")}
        </h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={revenueSorted.map((s) => {
                const displayName = getStationDisplayName(s, locale);
                return {
                  name: displayName.length > 18 ? displayName.slice(0, 16) + "..." : displayName,
                  revenue: s.dailyRevenue,
                  fullName: displayName,
                };
              })}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 4, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" horizontal={false} />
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
                width={130}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "0.75rem",
                  border: "1px solid rgba(129, 199, 132, 0.2)",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                }}
                formatter={(value) => [formatCurrency(Number(value)), "Revenue"]}
                labelFormatter={(label, payload) => {
                  const d = payload?.[0]?.payload;
                  return d?.fullName ?? label;
                }}
              />
              <Bar dataKey="revenue" radius={[0, 4, 4, 0]} barSize={20}>
                {revenueSorted.map((s) => {
                  const maxRev = revenueSorted[0]?.dailyRevenue ?? 1;
                  const ratio = s.dailyRevenue / maxRev;
                  const r = Math.round(76 + (245 - 76) * ratio);
                  const g = Math.round(175 - (175 - 166) * (1 - ratio));
                  const b = Math.round(80 - (80 - 35) * (1 - ratio));
                  return <Cell key={s.id} fill={"rgb(" + r + "," + g + "," + b + ")"} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        {/* Revenue Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-[#81C784]/10">
          <div className="bg-[#F5F5F5] rounded-xl p-4">
            <div className="text-xs text-[#757575] mb-1">{t("analytics.revenue.average")}</div>
            <div className="text-xl font-bold text-[#1C1C1C]">
              {formatCurrency(avgRevenue)}
            </div>
          </div>
          <div className="bg-[#F5F5F5] rounded-xl p-4">
            <div className="flex items-center gap-1.5 mb-1">
              <TrendingUp className="h-3.5 w-3.5 text-[#4CAF50]" />
              <span className="text-xs text-[#757575]">{t("analytics.revenue.highest")}</span>
            </div>
            <div className="text-xl font-bold text-[#1C1C1C]">
              {highestRevenue ? formatCurrency(highestRevenue.dailyRevenue) : "-"}
            </div>
            {highestRevenue && (
              <div className="text-xs text-[#757575] mt-0.5">{getStationDisplayName(highestRevenue, locale)}</div>
            )}
          </div>
          <div className="bg-[#F5F5F5] rounded-xl p-4">
            <div className="flex items-center gap-1.5 mb-1">
              <TrendingDown className="h-3.5 w-3.5 text-[#EF4444]" />
              <span className="text-xs text-[#757575]">{t("analytics.revenue.lowest")}</span>
            </div>
            <div className="text-xl font-bold text-[#1C1C1C]">
              {lowestRevenue ? formatCurrency(lowestRevenue.dailyRevenue) : "-"}
            </div>
            {lowestRevenue && (
              <div className="text-xs text-[#757575] mt-0.5">{getStationDisplayName(lowestRevenue, locale)}</div>
            )}
          </div>
        </div>
      </div>

      {/* Section 4: Station Health Grid */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#81C784]/10">
        <h2 className="text-base font-semibold text-[#1C1C1C] mb-4">
          {t("analytics.health.title")}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {stations.map((s) => (
            <div
              key={s.id}
              className={
                "bg-white rounded-xl p-3 border border-[#81C784]/10 border-l-4 transition-shadow hover:shadow-md " +
                healthBorder(s)
              }
            >
              <div className="flex items-center gap-1.5 mb-2">
                <span className={"h-2 w-2 rounded-full " + statusDot(s)} />
                <span className="text-xs font-medium text-[#1C1C1C] truncate">
                  {s.id}
                </span>
              </div>
              <div className="text-[11px] text-[#757575] truncate mb-2" title={getStationDisplayName(s, locale)}>
                {getStationDisplayName(s, locale)}
              </div>
              <div className="space-y-1.5">
                <div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-[#BDBDBD]">Util.</span>
                    <span className="font-medium tabular-nums" style={{ color: utilColor(s.utilization) }}>
                      {s.utilization}%
                    </span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-gray-100 overflow-hidden mt-0.5">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: s.utilization + "%",
                        backgroundColor: utilColor(s.utilization),
                      }}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-[#BDBDBD]">Revenue</span>
                  <span className="font-medium text-[#1C1C1C] tabular-nums">
                    {formatCurrency(s.dailyRevenue)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  ), [filtered, utilDist, revenueSorted, avgRevenue, highestRevenue, lowestRevenue, t, locale, searchQuery, setSearchQuery, sortField, sortDir, expandedId, setExpandedId, hourlyCache, stations, handleSort, utilColor, utilBarColor, statusDot, healthBorder]);

  const sessionsContent = useMemo(() => (
    <>
      {/* Session Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#81C784]/10">
          <div className="text-xs text-[#757575] mb-1">{t("analytics.sessions.totalSessions")}</div>
          <div className="text-2xl font-bold text-[#1C1C1C] tabular-nums">{sessionStats.totalSessions}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#81C784]/10">
          <div className="text-xs text-[#757575] mb-1">{t("analytics.sessions.totalKwh")}</div>
          <div className="text-2xl font-bold text-[#1C1C1C] tabular-nums">{formatNumber(sessionStats.totalKwh)}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#81C784]/10">
          <div className="text-xs text-[#757575] mb-1">{t("analytics.sessions.totalRevenue")}</div>
          <div className="text-2xl font-bold text-[#4CAF50] tabular-nums">{formatCurrency(sessionStats.totalRevenue)}</div>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#BDBDBD]" />
          <input
            type="text"
            placeholder={t("analytics.sessions.search")}
            value={sessionSearch}
            onChange={(e) => setSessionSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white rounded-xl border border-[#81C784]/10 text-sm text-[#1C1C1C] placeholder-[#BDBDBD] outline-none focus:border-[#81C784]/30 transition-colors"
          />
        </div>
        <select
          value={sessionStationFilter}
          onChange={(e) => setSessionStationFilter(e.target.value)}
          className="px-4 py-2.5 bg-white rounded-xl border border-[#81C784]/10 text-sm text-[#1C1C1C] outline-none focus:border-[#81C784]/30 transition-colors cursor-pointer"
        >
          <option value="">{t("analytics.sessions.allStations")}</option>
          {sessionStationNames.map((name) => (
            <option key={name} value={name}>
              {getStationDisplayName({ name, city: "", country: "" }, locale)}
            </option>
          ))}
        </select>
      </div>

      {/* Sessions Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#81C784]/10 overflow-hidden">
        <div className="max-h-[600px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-[#81C784]/10 bg-[#FFFDF5]">
                <th className="text-left px-4 py-3 font-medium text-[#757575]">{t("analytics.sessions.id")}</th>
                <th className="text-left px-4 py-3 font-medium text-[#757575]">{t("analytics.sessions.startTime")}</th>
                <th className="text-left px-4 py-3 font-medium text-[#757575]">{t("analytics.table.station")}</th>
                <th className="text-left px-4 py-3 font-medium text-[#757575]">{t("analytics.sessions.charger")}</th>
                <th className="text-right px-4 py-3 font-medium text-[#757575]">{t("analytics.table.kwh")}</th>
                <th className="text-right px-4 py-3 font-medium text-[#757575]">{t("analytics.sessions.duration")}</th>
                <th className="text-right px-4 py-3 font-medium text-[#757575]">{t("analytics.table.revenue")}</th>
                <th className="text-center px-4 py-3 font-medium text-[#757575]">{t("analytics.sessions.status")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredSessions.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-[#BDBDBD]">
                    {t("analytics.sessions.noResults")}
                  </td>
                </tr>
              )}
              {filteredSessions.map((s) => (
                <tr
                  key={s.id}
                  className="border-b border-[#81C784]/05 hover:bg-[#FFFDF5] transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-xs text-[#757575]">{s.id}</td>
                  <td className="px-4 py-3 text-[#1C1C1C] tabular-nums">{s.startTime}</td>
                  <td className="px-4 py-3 text-[#1C1C1C]">
                    {getStationDisplayName({ name: s.stationName, city: "", country: "" }, locale)}
                  </td>
                  <td className="px-4 py-3 text-[#757575] tabular-nums">{s.chargerId}</td>
                  <td className="px-4 py-3 text-right text-[#1C1C1C] tabular-nums">{formatNumber(s.kWh)}</td>
                  <td className="px-4 py-3 text-right text-[#757575] tabular-nums">{s.duration} min</td>
                  <td className="px-4 py-3 text-right font-medium text-[#4CAF50] tabular-nums">
                    {formatCurrency(s.revenue)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {s.status === "completed" && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#4CAF50]/10 text-[#4CAF50]">
                        {t("analytics.sessions.statusCompleted")}
                      </span>
                    )}
                    {s.status === "in-progress" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F5A623]/10 text-[#F5A623]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#F5A623] animate-pulse" />
                        {t("analytics.sessions.statusInProgress")}
                      </span>
                    )}
                    {s.status === "failed" && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EF4444]/10 text-[#EF4444]">
                        {t("analytics.sessions.statusFailed")}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-[#81C784]/10 flex items-center justify-between">
          <span className="text-sm text-[#757575]">
            {t("analytics.sessions.showing", { count: String(filteredSessions.length), total: String(allSessions.length) })}
          </span>
          <button
            onClick={() => setSessionSearch("")}
            className="px-4 py-1.5 text-sm font-medium text-[#1C1C1C] bg-[#F5F5F5] rounded-lg hover:bg-[#E0E0E0] transition-colors"
          >
            Load More
          </button>
        </div>
      </div>
    </>
  ), [filteredSessions, sessionSearch, sessionStationFilter, sessionStationNames, sessionStats, allSessions, t, locale, setSessionSearch, setSessionStationFilter]);

  const manufacturersContent = useMemo(() => (
    <>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#00ACC1]/10">
          <Factory className="h-5 w-5 text-[#00ACC1]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-[#1C1C1C]">
            {t("analytics.manufacturers.title")}
          </h2>
          <p className="text-sm text-[#757575]">{t("analytics.subtitle")}</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#81C784]/10">
          <div className="text-xs text-[#757575] mb-1">{t("analytics.manufacturers.totalBrands")}</div>
          <div className="text-2xl font-bold text-[#1C1C1C] tabular-nums">{BRANDS.length}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#81C784]/10">
          <div className="text-xs text-[#757575] mb-1">{t("analytics.manufacturers.totalChargers")}</div>
          <div className="text-2xl font-bold text-[#1C1C1C] tabular-nums">{brandData.totalChargers}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#81C784]/10">
          <div className="text-xs text-[#757575] mb-1">{t("analytics.manufacturers.topBrand")}</div>
          <div className="text-2xl font-bold text-[#1C1C1C]">
            {brandData.brandStats.length > 0
              ? [...brandData.brandStats].sort((a, b) => b.total - a.total)[0].brand
              : "-"}
          </div>
        </div>
      </div>

      {/* Section 1: Brand Distribution Pie Chart */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#81C784]/10 mb-6">
        <h2 className="text-base font-semibold text-[#1C1C1C] mb-4">
          {t("analytics.manufacturers.distribution")}
        </h2>
        {brandData.brandStats.filter((b) => b.total > 0).length > 0 ? (
          <div className="flex flex-col lg:flex-row items-center justify-center gap-6">
            <PieChart width={280} height={280}>
              <Pie
                data={brandData.brandStats.filter((b) => b.total > 0)}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={110}
                dataKey="total"
                nameKey="brand"
                stroke="none"
              >
                {brandData.brandStats
                  .filter((b) => b.total > 0)
                  .map((entry, index) => (
                    <Cell key={index} fill={BRAND_COLORS[entry.brand] ?? "#BDBDBD"} />
                  ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: "0.75rem",
                  border: "1px solid rgba(129, 199, 132, 0.2)",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                  fontSize: 13,
                }}
                formatter={(
                  value: unknown,
                  _name: unknown,
                  _props: unknown
                ) => {
                  const total = brandData.totalChargers;
                  const v = Number(value);
                  const pct = total > 0 ? ((v / total) * 100).toFixed(1) : "0";
                  const payload = (_props as { payload?: { brand?: string } })?.payload;
                  return [`${v} (${pct}%)`, payload?.brand ?? ""];
                }}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={8}
                formatter={(value: string) => (
                  <span style={{ color: "#757575", fontSize: 12 }}>{value}</span>
                )}
              />
            </PieChart>
            {/* Legend with count + percentage */}
            <div className="space-y-2">
              {brandData.brandStats
                .filter((b) => b.total > 0)
                .sort((a, b) => b.total - a.total)
                .map((b) => {
                  const pct = brandData.totalChargers > 0
                    ? ((b.total / brandData.totalChargers) * 100).toFixed(1)
                    : "0";
                  return (
                    <div key={b.brand} className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: BRAND_COLORS[b.brand] ?? "#BDBDBD" }}
                      />
                      <span className="text-sm text-[#1C1C1C] font-medium">{b.brand}</span>
                      <span className="text-sm text-[#757575] tabular-nums">
                        {b.total} ({pct}%)
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-64 text-[#BDBDBD] text-sm">
            Loading...
          </div>
        )}
      </div>

      {/* Section 2: Brand Performance Comparison Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#81C784]/10 overflow-hidden mb-6">
        <div className="px-5 py-4 border-b border-[#81C784]/10">
          <h2 className="text-base font-semibold text-[#1C1C1C]">
            {t("analytics.manufacturers.performance")}
          </h2>
        </div>
        {(() => {
          const sorted = [...brandData.brandStats].sort((a, b) => b.total - a.total);
          const metrics: { key: keyof BrandStat; higherIsBetter: boolean }[] = [
            { key: "total", higherIsBetter: true },
            { key: "avgUtil", higherIsBetter: true },
            { key: "totalRevenue", higherIsBetter: true },
            { key: "avgTemp", higherIsBetter: false },
            { key: "faultRate", higherIsBetter: false },
          ];
          const bestWorst: Record<string, { best: number; worst: number }> = {};
          metrics.forEach((m) => {
            const vals = sorted.map((s) => s[m.key] as number).filter((v) => v !== undefined);
            if (vals.length === 0) return;
            if (m.higherIsBetter) {
              bestWorst[m.key] = { best: Math.max(...vals), worst: Math.min(...vals) };
            } else {
              bestWorst[m.key] = { best: Math.min(...vals), worst: Math.max(...vals) };
            }
          });
          return (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#81C784]/10 bg-[#FFFDF5]">
                    <th className="text-left px-4 py-3 font-medium text-[#757575]">
                      {t("analytics.manufacturers.brand")}
                    </th>
                    <th className="text-right px-4 py-3 font-medium text-[#757575]">
                      {t("analytics.manufacturers.deployed")}
                    </th>
                    <th className="text-right px-4 py-3 font-medium text-[#757575]">
                      {t("analytics.manufacturers.avgUtil")}
                    </th>
                    <th className="text-right px-4 py-3 font-medium text-[#757575]">
                      {t("analytics.manufacturers.totalRevenue")}
                    </th>
                    <th className="text-right px-4 py-3 font-medium text-[#757575]">
                      {t("analytics.manufacturers.avgTemp")}
                    </th>
                    <th className="text-right px-4 py-3 font-medium text-[#757575]">
                      {t("analytics.manufacturers.faultRate")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-[#BDBDBD]">
                        No data available.
                      </td>
                    </tr>
                  )}
                  {sorted.map((b) => {
                    const bw = bestWorst;
                    const getCellStyle = (key: string, val: number) => {
                      const entry = bw[key];
                      if (!entry) return {};
                      if (val === entry.best) return { color: "#43A047", fontWeight: "600" as const };
                      if (val === entry.worst && entry.best !== entry.worst) return { color: "#E53935", fontWeight: "600" as const };
                      return {};
                    };
                    return (
                      <tr
                        key={b.brand}
                        className="border-b border-[#81C784]/05 hover:bg-[#FFFDF5] transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                              style={{ backgroundColor: BRAND_COLORS[b.brand] ?? "#BDBDBD" }}
                            />
                            <span className="font-medium text-[#1C1C1C]">{b.brand}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums" style={getCellStyle("total", b.total)}>
                          {b.total}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums" style={getCellStyle("avgUtil", b.avgUtil)}>
                          {b.avgUtil}%
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums" style={getCellStyle("totalRevenue", b.totalRevenue)}>
                          {formatCurrency(b.totalRevenue)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums" style={getCellStyle("avgTemp", b.avgTemp)}>
                          {b.avgTemp}°C
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums" style={getCellStyle("faultRate", b.faultRate)}>
                          {b.faultRate}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        })()}
      </div>

      {/* Section 3: Brand x Station Matrix */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#81C784]/10">
        <h2 className="text-base font-semibold text-[#1C1C1C] mb-4">
          {t("analytics.manufacturers.matrix")}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#81C784]/10 bg-[#FFFDF5]">
                <th className="text-left px-3 py-2 font-medium text-[#757575] text-xs">
                  {t("analytics.table.station")}
                </th>
                {BRANDS.map((brand) => (
                  <th key={brand} className="text-center px-3 py-2 font-medium text-[#757575] text-xs">
                    {brand}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stations.map((s) => (
                <tr
                  key={s.id}
                  className="border-b border-[#81C784]/05 hover:bg-[#FFFDF5] transition-colors"
                >
                  <td className="px-3 py-2.5 text-[#1C1C1C] text-xs whitespace-nowrap">
                    {getStationDisplayName(s, locale)}
                  </td>
                  {BRANDS.map((brand) => {
                    const count = brandData.matrix[brand]?.[s.id] ?? 0;
                    return (
                      <td key={brand} className="px-3 py-2.5 text-center">
                        {count > 0 ? (
                          <span
                            className="inline-flex items-center justify-center h-7 w-7 rounded-full text-xs font-semibold tabular-nums"
                            style={{
                              backgroundColor: (BRAND_COLORS[brand] ?? "#BDBDBD") + "20",
                              color: BRAND_COLORS[brand] ?? "#BDBDBD",
                            }}
                          >
                            {count}
                          </span>
                        ) : (
                          <span className="inline-block h-2 w-2 rounded-full bg-[#E0E0E0]" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-4 mt-4 pt-3 border-t border-[#81C784]/10">
          {brandData.brandStats.map((b) => (
            <div key={b.brand} className="flex items-center gap-1.5 text-xs text-[#757575]">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: BRAND_COLORS[b.brand] ?? "#BDBDBD" }}
              />
              <span>{b.brand}</span>
              <span className="text-[#BDBDBD]">
                ({t("analytics.manufacturers.stationsUsing", { n: String(b.stationsUsing) })})
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  ), [brandData, stations, t, locale]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
      {/* Header + Time Range */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5A623]/10">
              <BarChart3 className="h-5 w-5 text-[#F5A623]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1C]">
                {t("analytics.title")}
              </h1>
              <p className="text-sm text-[#757575]">{t("analytics.subtitle")}</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1 bg-[#F5F5F5] rounded-xl p-1">
          {TIME_RANGE_LABELS.map((tr) => (
            <button
              key={tr.key}
              onClick={() => setTimeRange(tr.key)}
              className={
                "px-4 py-2 text-sm font-medium rounded-lg transition-all " +
                (timeRange === tr.key
                  ? "bg-white text-[#1C1C1C] shadow-sm"
                  : "text-[#757575] hover:text-[#1C1C1C]")
              }
            >
              {t(tr.labelKey)}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap items-center gap-1 bg-[#F5F5F5] rounded-xl p-1 mb-8">
        <button
          onClick={() => setActiveTab("overview")}
          className={
            "px-4 py-2 text-sm font-medium rounded-lg transition-all " +
            (activeTab === "overview"
              ? "bg-white text-[#1C1C1C] shadow-sm"
              : "text-[#757575] hover:text-[#1C1C1C]")
          }
        >
          {t("analytics.tabs.overview")}
        </button>
        <button
          onClick={() => setActiveTab("sessions")}
          className={
            "px-4 py-2 text-sm font-medium rounded-lg transition-all " +
            (activeTab === "sessions"
              ? "bg-white text-[#1C1C1C] shadow-sm"
              : "text-[#757575] hover:text-[#1C1C1C]")
          }
        >
          {t("analytics.tabs.sessions")}
        </button>
        <button
          onClick={() => setActiveTab("manufacturers")}
          className={
            "px-4 py-2 text-sm font-medium rounded-lg transition-all " +
            (activeTab === "manufacturers"
              ? "bg-white text-[#1C1C1C] shadow-sm"
              : "text-[#757575] hover:text-[#1C1C1C]")
          }
        >
          {t("analytics.tabs.manufacturers")}
        </button>
      </div>

      {activeTab === "overview" && overviewContent}
      {activeTab === "sessions" && sessionsContent}
      {activeTab === "manufacturers" && manufacturersContent}
    </div>
  );
}
