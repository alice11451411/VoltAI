"use client";

import { useT } from "@/lib/i18n/context";
import { useState, useMemo } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { generateStations } from "@/lib/data/mock";
import { formatCurrency } from "@/lib/utils/carbon-math";

type OrderStatus = "charging" | "completed" | "failed" | "refunded";
type PaymentMethod = "Credit Card" | "Apple Pay" | "STC Pay" | "Cash" | "Samsung Pay";

interface ChargingOrder {
  id: string;
  stationName: string;
  chargerId: string;
  startTime: string;
  endTime: string;
  duration: number;
  kwh: number;
  amount: number;
  driverId: string;
  driverName: string;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  carModel: string;
}

const DRIVER_NAMES = [
  "Ahmed Al-Rashid",
  "Fatima Abbas",
  "Omar Al-Mansour",
  "Layla Al-Qasimi",
  "Mohammed Al-Farsi",
  "Noor Al-Hashimi",
  "Yusuf Al-Sayed",
  "Aisha Al-Khalifa",
  "Khalid Al-Mutawa",
  "Zainab Al-Jaberi",
  "Hassan Al-Haddad",
  "Mona Al-Sharif",
  "Tariq Al-Naimi",
  "Sara Al-Maktoum",
  "Rashid Al-Bloushi",
  "Huda Al-Hamad",
  "Bilal Al-Attar",
  "Reem Al-Suwaidi",
  "Adnan Al-Kuwari",
  "Nadia Al-Marzooqi",
  "Hamza Al-Ghamdi",
  "Leila Al-Otaibi",
  "Mustafa Al-Harbi",
  "Yasmin Al-Dosari",
  "Ibrahim Al-Zahrani",
];

const CAR_MODELS = [
  "Tesla Model 3",
  "BYD Atto 3",
  "Lucid Air",
  "Porsche Taycan",
  "Hyundai Ioniq 5",
  "Mercedes EQS",
];

const PAYMENT_METHODS: PaymentMethod[] = [
  "Credit Card",
  "Apple Pay",
  "STC Pay",
  "Cash",
  "Samsung Pay",
];

function seedRandom(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function generateOrders(): ChargingOrder[] {
  const stations = generateStations();
  const orders: ChargingOrder[] = [];
  const now = new Date();

  const statusDistribution: OrderStatus[] = [
    ...Array(5).fill("charging" as OrderStatus),
    ...Array(38).fill("completed" as OrderStatus),
    ...Array(5).fill("failed" as OrderStatus),
    ...Array(2).fill("refunded" as OrderStatus),
  ];

  for (let i = 0; i < 50; i++) {
    const rng = seedRandom(i * 1337 + 42);
    const status = statusDistribution[i];
    const station = stations[i % stations.length];
    const chargerIdx = Math.floor(rng() * station.totalChargers);
    const charger = station.chargers[chargerIdx] ?? station.chargers[0];
    const chargerId = charger ? charger.id : ("CH-" + String(Math.floor(rng() * 12) + 1).padStart(2, "0"));
    const driverI = Math.floor(rng() * DRIVER_NAMES.length);
    const carI = Math.floor(rng() * CAR_MODELS.length);
    const paymentI = Math.floor(rng() * PAYMENT_METHODS.length);

    const offset = i * 117 + 13;
    const startH = 6 + Math.floor(rng() * 18);
    const startM = Math.floor(rng() * 60);
    const startDate = new Date(now);
    startDate.setHours(startH, startM, 0, 0);
    startDate.setDate(startDate.getDate() - offset);

    const duration = Math.round(15 + rng() * 105);
    const endDate = new Date(startDate.getTime() + duration * 60000);
    const kwh = Math.round((duration * (0.6 + rng() * 0.3)) * 100) / 100;

    let amount: number;
    let endTime: string;
    if (status === "charging") {
      amount = Math.round(kwh * 0.35 * 100) / 100;
      endTime = "--";
    } else if (status === "failed") {
      amount = 0;
      endTime = endDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    } else if (status === "refunded") {
      amount = -(Math.round(kwh * 0.35 * 100) / 100);
      endTime = endDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    } else {
      amount = Math.round(kwh * 0.35 * 100) / 100;
      endTime = endDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    }

    orders.push({
      id: "ORD-" + String(i + 1).padStart(5, "0"),
      stationName: station.name,
      chargerId,
      startTime: startDate.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      endTime,
      duration,
      kwh,
      amount,
      driverId: "DRV-" + String(driverI + 100).padStart(3, "0"),
      driverName: DRIVER_NAMES[driverI],
      paymentMethod: PAYMENT_METHODS[paymentI],
      status,
      carModel: CAR_MODELS[carI],
    });
  }

  return orders;
}

type SortField = "id" | "station" | "charger" | "startTime" | "duration" | "kwh" | "amount" | "driver" | "payment" | "status";
type SortDir = "asc" | "desc";

export default function OrdersPage() {
  const { t } = useT();

  const orders = useMemo(() => generateOrders(), []);
  const [activeTab, setActiveTab] = useState<OrderStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("startTime");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [exceptionOpen, setExceptionOpen] = useState(false);

  const tabs: { key: OrderStatus | "all"; label: string }[] = [
    { key: "all", label: t("orders.tabs.all") },
    { key: "charging", label: t("orders.tabs.charging") },
    { key: "completed", label: t("orders.tabs.completed") },
    { key: "failed", label: t("orders.tabs.failed") },
    { key: "refunded", label: t("orders.tabs.refunded") },
  ];

  const stats = useMemo(() => {
    const charging = orders.filter((o) => o.status === "charging");
    const completed = orders.filter((o) => o.status === "completed");
    const totalRevenue = completed.reduce((s, o) => s + o.amount, 0);
    const totalKwh = orders.reduce((s, o) => s + o.kwh, 0);
    return {
      total: orders.length,
      active: charging.length,
      revenue: totalRevenue,
      kwh: Math.round(totalKwh),
    };
  }, [orders]);

  const filtered = useMemo(() => {
    let list = orders;
    if (activeTab !== "all") {
      list = list.filter((o) => o.status === activeTab);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.stationName.toLowerCase().includes(q) ||
          o.driverName.toLowerCase().includes(q)
      );
    }
    list = [...list].sort((a, b) => {
      let va: string | number, vb: string | number;
      switch (sortField) {
        case "id": va = a.id; vb = b.id; break;
        case "station": va = a.stationName; vb = b.stationName; break;
        case "charger": va = a.chargerId; vb = b.chargerId; break;
        case "startTime": va = new Date(a.startTime).getTime(); vb = new Date(b.startTime).getTime(); break;
        case "duration": va = a.duration; vb = b.duration; break;
        case "kwh": va = a.kwh; vb = b.kwh; break;
        case "amount": va = a.amount; vb = b.amount; break;
        case "driver": va = a.driverName; vb = b.driverName; break;
        case "payment": va = a.paymentMethod; vb = b.paymentMethod; break;
        case "status": va = a.status; vb = b.status; break;
        default: va = 0; vb = 0;
      }
      if (va < vb) return sortDir === "asc" ? -1 : 1;
      if (va > vb) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [orders, activeTab, search, sortField, sortDir]);

  const exceptionOrders = useMemo(
    () => orders.filter((o) => o.status === "failed" || o.status === "refunded"),
    [orders]
  );

  const ITEMS_PER_PAGE = 15;
  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * ITEMS_PER_PAGE;
  const pageOrders = filtered.slice(pageStart, pageStart + ITEMS_PER_PAGE);

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  function handleFix(orderId: string) {
    setToastMsg(t("orders.exception.fixed"));
    setTimeout(() => setToastMsg(null), 2500);
  }

  function statusBadge(status: OrderStatus) {
    const colors: Record<OrderStatus, string> = {
      charging: "bg-[#4CAF50]/10 text-[#4CAF50] border-[#4CAF50]/30",
      completed: "bg-[#2196F3]/10 text-[#2196F3] border-[#2196F3]/30",
      failed: "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30",
      refunded: "bg-[#9E9E9E]/10 text-[#9E9E9E] border-[#9E9E9E]/30",
    };
    const labels: Record<OrderStatus, string> = {
      charging: t("orders.status.charging"),
      completed: t("orders.status.completed"),
      failed: t("orders.status.failed"),
      refunded: t("orders.status.refunded"),
    };
    return (
      <span
        className={"inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium " + colors[status]}
      >
        {status === "charging" && (
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4CAF50] opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4CAF50]" />
          </span>
        )}
        {labels[status]}
      </span>
    );
  }

  function exceptionReason(order: ChargingOrder): string {
    if (order.status === "failed") return "Charger fault: ground leakage detected mid-session";
    return "Customer requested refund within 15min of charging";
  }

  const expandOrder = expandedId ? orders.find((o) => o.id === expandedId) : null;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
      {/* Title */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1C]">{t("orders.title")}</h1>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-medium text-[#757575] mb-3">{t("orders.stats.total")}</div>
          <div className="text-2xl font-bold text-[#1C1C1C] tabular-nums">{stats.total}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-medium text-[#757575] mb-3">{t("orders.stats.revenue")}</div>
          <div className="text-2xl font-bold text-[#1C1C1C] tabular-nums">{formatCurrency(stats.revenue)}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-medium text-[#757575] mb-3">{t("orders.stats.active")}</div>
          <div className="text-2xl font-bold text-[#1C1C1C] tabular-nums">{stats.active}</div>
        </div>
      </div>

      {/* Tabs + Search Row */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex flex-wrap gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setPage(1); }}
              className={
                "shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors " +
                (activeTab === tab.key
                  ? "bg-[#4CAF50] text-white"
                  : "text-[#757575] hover:bg-[#81C784]/05 hover:text-[#1C1C1C]")
              }
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex-1 max-w-xs ml-auto">
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder={t("orders.search")}
            className="w-full rounded-xl border border-[#81C784]/20 bg-white px-4 py-2 text-sm text-[#1C1C1C] placeholder-[#BDBDBD] outline-none focus:border-[#81C784]/50 focus:ring-1 focus:ring-[#81C784]/30 transition"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#81C784]/10 overflow-hidden mb-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead>
              <tr className="border-b border-[#81C784]/10 bg-[#FFFDF5]">
                {([
                  ["id", t("orders.table.id")],
                  ["station", t("orders.table.station")],
                  ["startTime", t("orders.table.startTime")],
                  ["duration", t("orders.table.duration")],
                  ["kwh", t("orders.table.kwh")],
                  ["amount", t("orders.table.amount")],
                  ["driver", t("orders.table.driver")],
                  ["payment", t("orders.table.payment")],
                  ["status", t("orders.table.status")],
                ] as [SortField, string][]).map(([field, label]) => (
                  <th
                    key={field}
                    onClick={() => handleSort(field)}
                    className="text-left px-4 py-3 font-medium text-[#757575] cursor-pointer hover:text-[#1C1C1C] transition-colors select-none"
                  >
                    <span className="inline-flex items-center gap-1">
                      {label}
                      {sortField === field && (
                        <ChevronDown
                          className={
                            "h-3 w-3 transition-transform " +
                            (sortDir === "asc" ? "rotate-180" : "")
                          }
                        />
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageOrders.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-[#BDBDBD] text-sm">
                    {search.trim() ? "No orders match your search" : "No orders in this category"}
                  </td>
                </tr>
              )}
              {pageOrders.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                  className="border-b border-[#81C784]/05 hover:bg-[#FFFDF5] transition-colors cursor-pointer"
                >
                  <td className="px-4 py-3 font-mono text-xs text-[#1C1C1C]">{order.id}</td>
                  <td className="px-4 py-3 text-[#1C1C1C] max-w-[150px] truncate">{order.stationName}</td>
                  <td className="px-4 py-3 text-[#757575] text-xs whitespace-nowrap">{order.startTime}</td>
                  <td className="px-4 py-3 text-[#1C1C1C] tabular-nums">{order.duration}{t("orders.min")}</td>
                  <td className="px-4 py-3 text-[#1C1C1C] tabular-nums">{order.kwh.toFixed(1)}</td>
                  <td className="px-4 py-3 font-medium tabular-nums whitespace-nowrap"
                    style={{ color: order.amount < 0 ? "#EF4444" : order.amount === 0 ? "#757575" : "#1C1C1C" }}
                  >
                    {order.amount < 0 ? "-" : ""}{formatCurrency(Math.abs(order.amount))}
                  </td>
                  <td className="px-4 py-3 text-[#1C1C1C] max-w-[140px] truncate">{order.driverName}</td>
                  <td className="px-4 py-3 text-[#757575] text-xs">{order.paymentMethod}</td>
                  <td className="px-4 py-3">{statusBadge(order.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Expanded Detail */}
        {expandOrder && (
          <div className="border-t border-[#81C784]/10 bg-[#FFFDF5]/50 px-4 py-4">
            <h4 className="text-sm font-semibold text-[#1C1C1C] mb-3">{t("orders.detail.title")}</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-xs text-[#757575] block mb-0.5">{t("orders.detail.carModel")}</span>
                <span className="font-medium text-[#1C1C1C]">{expandOrder.carModel}</span>
              </div>
              <div>
                <span className="text-xs text-[#757575] block mb-0.5">{t("orders.detail.driverName")}</span>
                <span className="font-medium text-[#1C1C1C]">{expandOrder.driverName}</span>
              </div>
              <div>
                <span className="text-xs text-[#757575] block mb-0.5">{t("orders.detail.station")}</span>
                <span className="font-medium text-[#1C1C1C]">{expandOrder.stationName}</span>
              </div>
              <div>
                <span className="text-xs text-[#757575] block mb-0.5">{t("orders.detail.timeRange")}</span>
                <span className="font-medium text-[#1C1C1C]">{expandOrder.startTime} - {expandOrder.endTime}</span>
              </div>
            </div>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-[#81C784]/10">
          <span className="text-xs text-[#757575]">
            {t("orders.page")} {safePage} {t("orders.page.of")} {totalPages} &middot; {filtered.length} {t("orders.perPage")}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#81C784]/20 bg-white text-[#757575] hover:bg-[#FFFDF5] disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
              .map((p, idx, arr) => (
                <div key={p} className="flex items-center gap-2">
                  {idx > 0 && arr[idx - 1] !== p - 1 && (
                    <span className="text-[#BDBDBD] text-xs">...</span>
                  )}
                  <button
                    onClick={() => setPage(p)}
                    className={
                      "flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium transition " +
                      (p === safePage
                        ? "bg-[#4CAF50] text-white"
                        : "bg-white border border-[#81C784]/20 text-[#757575] hover:bg-[#FFFDF5]")
                    }
                  >
                    {p}
                  </button>
                </div>
              ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#81C784]/20 bg-white text-[#757575] hover:bg-[#FFFDF5] disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Exception Orders Panel */}
      {exceptionOrders.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-[#EF4444]/10 overflow-hidden mb-6">
          <button
            onClick={() => setExceptionOpen(!exceptionOpen)}
            className="w-full px-5 py-3 border-b border-[#EF4444]/10 bg-[#FEF2F2] flex items-center gap-2"
          >
            <AlertTriangle className="h-4 w-4 text-[#EF4444]" />
            <h3 className="text-sm font-semibold text-[#1C1C1C]">{t("orders.exception.title")}</h3>
            <span className="text-xs text-[#757575]">({exceptionOrders.length} orders)</span>
            <ChevronDown className={`h-4 w-4 text-[#757575] ml-auto transition-transform ${exceptionOpen ? "rotate-180" : ""}`} />
          </button>
          {exceptionOpen && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#81C784]/10 bg-[#FFFDF5]">
                  <th className="text-left px-4 py-2.5 font-medium text-[#757575] text-xs">{t("orders.table.id")}</th>
                  <th className="text-left px-4 py-2.5 font-medium text-[#757575] text-xs">{t("orders.table.station")}</th>
                  <th className="text-left px-4 py-2.5 font-medium text-[#757575] text-xs">{t("orders.exception.reason")}</th>
                  <th className="text-left px-4 py-2.5 font-medium text-[#757575] text-xs">{t("orders.table.amount")}</th>
                  <th className="text-center px-4 py-2.5 font-medium text-[#757575] text-xs">{t("orders.table.action")}</th>
                </tr>
              </thead>
              <tbody>
                {exceptionOrders.map((order) => (
                  <tr key={order.id} className="border-b border-[#81C784]/05">
                    <td className="px-4 py-2.5 font-mono text-xs text-[#1C1C1C]">{order.id}</td>
                    <td className="px-4 py-2.5 text-[#1C1C1C] max-w-[150px] truncate text-xs">{order.stationName}</td>
                    <td className="px-4 py-2.5 text-[#757575] text-xs">{exceptionReason(order)}</td>
                    <td className="px-4 py-2.5 font-medium tabular-nums text-xs"
                      style={{ color: order.amount < 0 ? "#EF4444" : "#757575" }}
                    >
                      {order.amount < 0 ? "-" : ""}{formatCurrency(Math.abs(order.amount))}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleFix(order.id); }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#4CAF50] px-3 py-1 text-xs font-medium text-white hover:bg-[#43A047] transition-colors"
                      >
                        {t("orders.exception.fix")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 rounded-xl bg-[#1C1C1C] px-4 py-3 text-sm text-white shadow-lg">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
