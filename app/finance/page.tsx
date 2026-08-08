"use client";

import { useT } from "@/lib/i18n/context";
import { useState, useEffect, useMemo } from "react";
import {
  ArrowDownUp,
  Building2,
  Users,
  ChevronDown,
  ChevronUp,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { generateStations } from "@/lib/data/mock";
import type { Station } from "@/lib/data/mock";
import { formatCurrency } from "@/lib/utils/carbon-math";
import Link from "next/link";

// ---------- Types ----------
interface Transaction {
  id: string;
  date: string;
  type: "charging" | "service_fee" | "parking" | "refund" | "settlement" | "topup";
  stationName: string;
  amount: number;
  description: string;
  orderId?: string;
  party?: string;
}

interface MonthlySummary {
  month: string;
  totalRevenue: number;
  electricityCost: number;
  serviceFees: number;
  parkingFees: number;
  netProfit: number;
  platformShare: number;
  resourceShare: number;
  propertyShare: number;
  operatorShare: number;
  investorShare: number;
}

const EQUITY_COLORS = {
  platform: "#F5A623",
  resource: "#2196F3",
  property: "#4CAF50",
  operator: "#9C27B0",
  investor: "#FF5722",
} as const;

const SETTLEMENT_I18N_KEYS: Record<string, string> = {
  platform: "finance.settlement.platform",
  resource: "finance.settlement.resource",
  property: "finance.settlement.property",
  operator: "finance.settlement.operator",
  investor: "finance.settlement.investor",
};

// ---------- Mock Data Generators ----------
function generateTransactions(stations: Station[]): Transaction[] {
  const txns: Transaction[] = [];
  const now = new Date(2026, 7, 8);
  const types = ["charging","service_fee","parking","refund","settlement","topup"] as const;

  let txId = 1;
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStrIso = d.toISOString().slice(0, 10);
    const dateStrDisplay = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    const count = i < 10 ? 2 : 1; // 10 recent days get 2 txns each, older days get 1
    for (let j = 0; j < count; j++) {
      if (txns.length >= 40) break;
      const type = types[Math.floor(Math.random() * types.length)];
      const station = stations[Math.floor(Math.random() * stations.length)];
      let amount: number;
      let desc: string;
      let party: string | undefined;
      let orderId: string | undefined;

      switch (type) {
        case "charging":
          amount = Math.round((15 + Math.random() * 85) * 100) / 100;
          desc = "Charging session - " + station.name;
          orderId = "ORD-" + String(Math.floor(Math.random() * 10000)).padStart(4, "0");
          break;
        case "service_fee":
          amount = Math.round((2 + Math.random() * 10) * 100) / 100;
          desc = "Service fee for " + station.name;
          break;
        case "parking":
          amount = Math.round((3 + Math.random() * 20) * 100) / 100;
          desc = "Parking fee at " + station.name;
          break;
        case "refund":
          amount = -Math.round((5 + Math.random() * 30) * 100) / 100;
          desc = "Refund - " + station.name;
          orderId = "ORD-" + String(Math.floor(Math.random() * 10000)).padStart(4, "0");
          break;
        case "settlement": {
          const parties = ["Platform","Resource Provider","Property Owner","Operator","Investor"];
          party = parties[Math.floor(Math.random() * parties.length)];
          amount = -Math.round((100 + Math.random() * 500) * 100) / 100;
          desc = "Settlement to " + party;
          break;
        }
        case "topup":
          amount = Math.round((50 + Math.random() * 200) * 100) / 100;
          desc = "Account top-up";
          break;
        default:
          amount = 0; desc = "";
      }

      txns.push({
        id: "TXN-" + dateStrIso.replace(/-/g, "") + "-" + String(txId).padStart(3, "0"),
        date: dateStrDisplay,
        type,
        stationName: station.name,
        amount,
        description: desc,
        orderId,
        party,
      });
      txId++;
    }
    if (txns.length >= 40) break;
  }
  txns.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  return txns;
}

function generateMonthlySummary(stations: Station[]): MonthlySummary {
  const month = "2026-08";
  let totalRevenue = 0, electricityCost = 0, serviceFees = 0, parkingFees = 0;
  stations.forEach((s) => {
    const mr = s.dailyRevenue * 31;
    totalRevenue += mr;
    electricityCost += Math.round(mr * 0.38);
    serviceFees += Math.round(mr * 0.25);
    parkingFees += Math.round(mr * 0.08);
  });
  const netProfit = totalRevenue - electricityCost;

  let platformShare = 0, resourceShare = 0, propertyShare = 0, operatorShare = 0, investorShare = 0, tw = 0;
  stations.forEach((s) => {
    const w = s.dailyRevenue;
    tw += w;
    const e = s.equity;
    platformShare += w * (e.platform / 100);
    resourceShare += w * (e.resource / 100);
    propertyShare += w * (e.property / 100);
    operatorShare += w * (e.operator / 100);
    investorShare += w * (e.investor / 100);
  });
  const ts = platformShare + resourceShare + propertyShare + operatorShare + investorShare;

  return {
    month,
    totalRevenue: Math.round(totalRevenue),
    electricityCost: Math.round(electricityCost),
    serviceFees: Math.round(serviceFees),
    parkingFees: Math.round(parkingFees),
    netProfit: Math.round(netProfit),
    platformShare: Math.round(netProfit * (platformShare / ts)),
    resourceShare: Math.round(netProfit * (resourceShare / ts)),
    propertyShare: Math.round(netProfit * (propertyShare / ts)),
    operatorShare: Math.round(netProfit * (operatorShare / ts)),
    investorShare: Math.round(netProfit * (investorShare / ts)),
  };
}

// ---------- Helpers ----------
function typeBadgeColor(type: Transaction["type"]): { bg: string; text: string } {
  switch (type) {
    case "charging": return { bg: "#2196F3", text: "#FFFFFF" };
    case "service_fee": return { bg: "#4CAF50", text: "#FFFFFF" };
    case "parking": return { bg: "#F5A623", text: "#1C1C1C" };
    case "refund": return { bg: "#EF4444", text: "#FFFFFF" };
    case "settlement": return { bg: "#9C27B0", text: "#FFFFFF" };
    case "topup": return { bg: "#0D9488", text: "#FFFFFF" };
  }
}

const PAGE_SIZE = 12;

// ---------- Page Component ----------
export default function FinancePage() {
  const { t } = useT();

  const [stations, setStations] = useState<Station[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<"date" | "amount">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(0);

  useEffect(() => {
    const s = generateStations();
    setStations(s);
    setTransactions(generateTransactions(s));
    setSummary(generateMonthlySummary(s));
  }, []);

  const totalKwh = useMemo(() => stations.reduce((sum, s) => sum + s.dailyKwh * 31, 0), [stations]);

  const pendingSettlements = useMemo(() => {
    if (!summary) return 0;
    return Math.round(summary.netProfit * 0.45);
  }, [summary]);

  const profitShares = useMemo(() => {
    if (!summary) return [];
    const s = summary;
    return [
      { key: "platform", amount: s.platformShare, color: EQUITY_COLORS.platform },
      { key: "resource", amount: s.resourceShare, color: EQUITY_COLORS.resource },
      { key: "property", amount: s.propertyShare, color: EQUITY_COLORS.property },
      { key: "operator", amount: s.operatorShare, color: EQUITY_COLORS.operator },
      { key: "investor", amount: s.investorShare, color: EQUITY_COLORS.investor },
    ];
  }, [summary]);

  const totalProfitForBar = summary ? summary.netProfit : 1;

  const filteredTxns = useMemo(() => {
    let list = [...transactions];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((t) =>
        t.stationName.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === "date") cmp = a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
      else cmp = a.amount - b.amount;
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [transactions, search, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredTxns.length / PAGE_SIZE));
  const pageTxns = filteredTxns.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  function toggleSort(field: "date" | "amount") {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("desc"); }
    setPage(0);
  }

  const sortIcon = (field: "date" | "amount") => {
    if (sortField !== field) return <ArrowDownUp className="h-3 w-3 text-[#BDBDBD] ml-1 inline" />;
    return sortDir === "asc"
      ? <ChevronUp className="h-3 w-3 text-[#4CAF50] ml-1 inline" />
      : <ChevronDown className="h-3 w-3 text-[#4CAF50] ml-1 inline" />;
  };

  if (!summary) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center"><p className="text-[#757575]">Loading...</p></div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* ---- Header ---- */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1C]">{t("finance.title")}</h1>
          <p className="text-sm text-[#757575] mt-1">{t("finance.settlement.monthlyTotal")}: {summary.month.replace("-", "/")}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#81C784]/10 px-3 py-1.5 text-xs font-medium text-[#4CAF50]">
          <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-pulse rounded-full bg-[#4CAF50] opacity-75" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#4CAF50]" /></span>
          {t("nav.finance")}
        </span>
      </div>

      {/* ================================================================ */}
      {/* SECTION 1: Revenue Overview + Monthly Summary                     */}
      {/* ================================================================ */}
      <div className="mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-sm font-semibold text-[#1C1C1C] mb-4">{t("finance.monthly.title")}: {summary.month.replace("-", "/")}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-5">
            <div className="bg-[#F5F5F5] rounded-lg p-3"><div className="text-xs text-[#757575] mb-1">{t("finance.overview.totalRevenue")}</div><div className="text-base font-bold text-[#1C1C1C] tabular-nums">{formatCurrency(summary.totalRevenue)}</div></div>
            <div className="bg-[#FFFDF5] rounded-lg p-3"><div className="text-xs text-[#757575] mb-1">{t("finance.monthly.cost")}</div><div className="text-base font-bold text-[#F5A623] tabular-nums">-{formatCurrency(summary.electricityCost)}</div></div>
            <div className="bg-[#4CAF50]/5 rounded-lg p-3"><div className="text-xs text-[#757575] mb-1">{t("finance.overview.netProfit")}</div><div className="text-base font-bold text-[#4CAF50] tabular-nums">{formatCurrency(summary.netProfit)}</div></div>
            <div className="bg-[#F5F5F5] rounded-lg p-3"><div className="text-xs text-[#757575] mb-1">{t("finance.overview.pendingSettlements")}</div><div className="text-base font-bold text-[#9C27B0] tabular-nums">{formatCurrency(pendingSettlements)}</div></div>
            <div className="bg-[#F5F5F5] rounded-lg p-3"><div className="text-xs text-[#757575] mb-1">{t("finance.overview.avgRevenue")}</div><div className="text-base font-bold text-[#2196F3] tabular-nums">{totalKwh > 0 ? "$" + (summary.totalRevenue / totalKwh).toFixed(2) : "$0.00"}</div></div>
          </div>
          <div className="pt-4 border-t border-[#81C784]/10">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-semibold text-[#757575]">{t("finance.monthly.distribution")}</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              {profitShares.map((s) => { const pct = Math.round((s.amount / (totalProfitForBar || 1)) * 100); return <div key={s.key} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full flex-shrink-0" style={{backgroundColor:s.color}} /><span className="text-xs text-[#757575]">{t(SETTLEMENT_I18N_KEYS[s.key])} ({pct}%)</span><span className="text-xs font-semibold text-[#1C1C1C] tabular-nums">{formatCurrency(s.amount)}</span></div>; })}
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* SECTION 2: Five-Party Settlement Dashboard                        */}
      {/* ================================================================ */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Users className="h-4 w-4 text-[#81C784]" />
          <h2 className="text-base font-semibold text-[#1C1C1C]">{t("finance.settlement.title")}</h2>
        </div>

        {/* -- Stacked Bar -- */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-[#81C784]/10 mb-5">
          <div className="mb-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-[#1C1C1C]">{t("finance.settlement.monthlyTotal")}: {formatCurrency(totalProfitForBar)}</span>
            </div>
            <div className="h-8 w-full rounded-full overflow-hidden flex">
              {profitShares.map((s) => {
                const pct = Math.max(1, Math.round((s.amount / totalProfitForBar) * 100));
                return <div key={s.key} className="h-full flex items-center justify-center text-[10px] font-bold text-white transition-all" style={{width: pct + "%", backgroundColor: s.color}} title={t(SETTLEMENT_I18N_KEYS[s.key]) + ": " + formatCurrency(s.amount) + " (" + pct + "%)"}>{pct > 7 ? pct + "%" : ""}</div>;
              })}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
              {profitShares.map((s) => (<div key={s.key} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{backgroundColor: s.color}} /><span className="text-xs text-[#757575]">{t(SETTLEMENT_I18N_KEYS[s.key])} ({Math.round((s.amount / totalProfitForBar) * 100)}%)</span></div>))}
            </div>
          </div>

        </div>

        {/* -- Note -- */}
        <p className="text-xs text-[#BDBDBD] text-center">
          {t("finance.settlement.note")}{" "}
          <Link href="/stations" className="text-[#81C784] hover:text-[#4CAF50] underline transition-colors">
            {t("station.equity.title")}
          </Link>
        </p>
      </div>

      {/* ================================================================ */}
      {/* SECTION 3: Transaction Ledger                                    */}
      {/* ================================================================ */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#81C784]" />
            <h2 className="text-base font-semibold text-[#1C1C1C]">{t("finance.ledger.title")}</h2>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#BDBDBD]" />
            <input type="text" placeholder={t("finance.ledger.search")} value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} className="pl-9 pr-4 py-2 rounded-xl border border-[#81C784]/20 bg-white text-sm text-[#1C1C1C] placeholder:text-[#BDBDBD] focus:outline-none focus:border-[#81C784] w-64" />
          </div>
        </div>

        {/* -- Table -- */}
        <div className="bg-white rounded-xl shadow-sm border border-[#81C784]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#81C784]/10 bg-[#FFFDF5]">
                  <th className="text-left px-5 py-3 font-medium text-[#757575] cursor-pointer select-none" onClick={() => toggleSort("date")}>{t("finance.ledger.date")}{sortIcon("date")}</th>
                  <th className="text-left px-5 py-3 font-medium text-[#757575]">{t("finance.ledger.station")}</th>
                  <th className="text-left px-5 py-3 font-medium text-[#757575]">{t("finance.ledger.description")}</th>
                  <th className="text-right px-5 py-3 font-medium text-[#757575] cursor-pointer select-none" onClick={() => toggleSort("amount")}>{t("finance.ledger.amount")}{sortIcon("amount")}</th>
                </tr>
              </thead>
              <tbody>
                {pageTxns.map((tx) => {
                  const badge = typeBadgeColor(tx.type);
                  return (
                    <tr key={tx.id} className="border-b border-[#81C784]/05 hover:bg-[#FFFDF5] transition-colors" style={{ borderLeft: `3px solid ${badge.bg}` }}>
                      <td className="px-5 py-3 text-[#757575] tabular-nums">{tx.date}</td>
                      <td className="px-5 py-3 font-medium text-[#1C1C1C] max-w-[180px] truncate">{tx.stationName}</td>
                      <td className="px-5 py-3 text-[#757575] max-w-[240px] truncate">{tx.description}</td>
                      <td className="px-5 py-3 text-right font-medium tabular-nums" style={{color: tx.amount >= 0 ? "#4CAF50" : "#EF4444"}}>{tx.amount >= 0 ? "+" : ""}{formatCurrency(Math.abs(tx.amount))}</td>
                    </tr>
                  );
                })}
                {pageTxns.length === 0 && (
                  <tr><td colSpan={4} className="px-5 py-12 text-center text-[#BDBDBD]">No transactions found</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* -- Pagination -- */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-[#81C784]/10">
              <span className="text-xs text-[#757575]">Showing {filteredTxns.length > 0 ? page * PAGE_SIZE + 1 : 0}-{Math.min((page + 1) * PAGE_SIZE, filteredTxns.length)} of {filteredTxns.length} transactions</span>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#81C784]/20 text-[#757575] hover:bg-[#F5F5F5] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"><ChevronLeft className="h-4 w-4" /></button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button key={i} onClick={() => setPage(i)} className={("flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors " + (i === page ? "bg-[#4CAF50] text-white" : "border border-[#81C784]/20 text-[#757575] hover:bg-[#F5F5F5]"))}>{i + 1}</button>
                ))}
                <button onClick={() => setPage(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1} className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#81C784]/20 text-[#757575] hover:bg-[#F5F5F5] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"><ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
