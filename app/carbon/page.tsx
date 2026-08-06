"use client";

import { useState, useMemo, Fragment } from "react";
import Link from "next/link";
import {
  Leaf,
  Calculator,
  TrendingUp,
  Globe,
  DollarSign,
  ChevronDown,
  Info,
  ArrowRight,
  Zap,
  Car,
  Home,
  Sparkles,
  BarChart3,
  ShieldCheck,
} from "lucide-react";
import { useT } from "@/lib/i18n/context";
import {
  calcCarbonOffset,
  calcRevenue,
  CARBON_STANDARDS,
  EMISSION_FACTORS,
  formatCurrency,
  formatNumber,
} from "@/lib/utils/carbon-math";

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const COUNTRIES = Object.keys(EMISSION_FACTORS);

const STATS = [
  { icon: Leaf, value: "12.6 t", labelKey: "carbon.stats.offset" as const },
  {
    icon: DollarSign,
    value: "$847",
    labelKey: "carbon.stats.revenue" as const,
  },
  { icon: Globe, value: "4", labelKey: "carbon.stats.standards" as const },
];

const QA_ITEMS = [
  {
    questionKey: "carbon.advisor.q1" as const,
    answerKey: "carbon.advisor.q1a" as const,
    choiceKey: "carbon.advisor.q1Choice" as const,
  },
  {
    questionKey: "carbon.advisor.q2" as const,
    answerKey: "carbon.advisor.q2a" as const,
    choiceKey: "carbon.advisor.q2Choice" as const,
  },
  {
    questionKey: "carbon.advisor.q3" as const,
    answerKey: "carbon.advisor.q3a" as const,
    choiceKey: "carbon.advisor.q3Choice" as const,
  },
];

const FLOW_STEPS = [
  {
    icon: Zap,
    titleKey: "carbon.flow.step1.title" as const,
    descKey: "carbon.flow.step1.desc" as const,
    bg: "bg-[#F5A623]/10",
    iconColor: "text-[#F5A623]",
  },
  {
    icon: BarChart3,
    titleKey: "carbon.flow.step2.title" as const,
    descKey: "carbon.flow.step2.desc" as const,
    bg: "bg-[#2196F3]/10",
    iconColor: "text-[#2196F3]",
  },
  {
    icon: Calculator,
    titleKey: "carbon.flow.step3.title" as const,
    descKey: "carbon.flow.step3.desc" as const,
    bg: "bg-[#4CAF50]/10",
    iconColor: "text-[#4CAF50]",
  },
  {
    icon: ShieldCheck,
    titleKey: "carbon.flow.step4.title" as const,
    descKey: "carbon.flow.step4.desc" as const,
    bg: "bg-[#4CAF50]/10",
    iconColor: "text-[#4CAF50]",
  },
  {
    icon: DollarSign,
    titleKey: "carbon.flow.step5.title" as const,
    descKey: "carbon.flow.step5.desc" as const,
    bg: "bg-[#4CAF50]/10",
    iconColor: "text-[#4CAF50]",
  },
];

// ---------------------------------------------------------------------------
// Page component
// ---------------------------------------------------------------------------

export default function CarbonPage() {
  const { t } = useT();
  const [kWh, setKWh] = useState(15000);
  const [country, setCountry] = useState("Saudi Arabia");
  const [showMarketCompare, setShowMarketCompare] = useState(false);
  const [expandedQA, setExpandedQA] = useState<number | null>(null);

  /* ---- derived values ------------------------------------------------ */

  const co2Offset = useMemo(
    () => calcCarbonOffset(kWh, country),
    [kWh, country]
  );

  const treesEquivalent = useMemo(
    () => Math.round(co2Offset * 50),
    [co2Offset]
  );

  const carKm = useMemo(
    () => Math.round(co2Offset * 4000),
    [co2Offset]
  );

  const households = useMemo(
    () => Math.round(co2Offset * 0.8),
    [co2Offset]
  );

  const revenueEstimates = useMemo(
    () =>
      CARBON_STANDARDS.map((s) => ({
        ...s,
        revenue: calcRevenue(co2Offset, s.pricePerTon),
      })),
    [co2Offset]
  );

  const maxEligibleRevenue = useMemo(() => {
    const eligible = revenueEstimates.filter((s) => s.eligible);
    if (eligible.length === 0) return 0;
    return Math.max(...eligible.map((s) => s.revenue));
  }, [revenueEstimates]);

  const marketComparisons = useMemo(
    () =>
      Object.entries(EMISSION_FACTORS)
        .map(([name, factor]) => {
          const offset = calcCarbonOffset(10000, name);
          const vcsRevenue = calcRevenue(offset, 8.2);
          return { name, factor, offset, vcsRevenue };
        })
        .sort((a, b) => b.factor - a.factor),
    []
  );

  /* ---- handlers ------------------------------------------------------ */

  const toggleQA = (index: number) => {
    setExpandedQA((prev) => (prev === index ? null : index));
  };

  /* ---- helpers ------------------------------------------------------- */

  const sliderPercent = ((kWh - 1000) / (50000 - 1000)) * 100;

  /* ---- render -------------------------------------------------------- */

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* ============================================================= */}
      {/* Header                                                         */}
      {/* ============================================================= */}
      <header className="text-center mb-12 animate-fade-in">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#4CAF50]/10 text-[#4CAF50] mb-5">
          <Leaf className="w-7 h-7" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1C1C] tracking-tight">
          {t("carbon.title")}
        </h1>
        <p className="mt-3 max-w-2xl mx-auto text-[#757575] leading-relaxed">
          {t("carbon.subtitle")}
        </p>
      </header>

      {/* ============================================================= */}
      {/* Stats Banner                                                   */}
      {/* ============================================================= */}
      <section className="mb-10 stagger">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {STATS.map(({ icon: Icon, value, labelKey }) => (
            <div
              key={labelKey}
              className="flex items-center gap-4 bg-white rounded-xl px-6 py-5 shadow-sm border border-[#81C784]/10"
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-[#4CAF50]/10 flex items-center justify-center text-[#4CAF50]">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#1C1C1C]">{value}</p>
                <p className="text-sm text-[#757575]">{t(labelKey)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================= */}
      {/* Carbon Calculator                                              */}
      {/* ============================================================= */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#81C784]/10 mb-10 stagger">
        {/* Section header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[#F5A623]/10 flex items-center justify-center text-[#F5A623]">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#1C1C1C]">
              {t("carbon.calculator.title")}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* --- Left column: inputs + CO2 display --- */}
          <div>
            {/* kWh slider */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <label
                  htmlFor="kwh-slider"
                  className="text-sm font-medium text-[#1C1C1C]"
                >
                  {t("carbon.calculator.kwh")}
                </label>
                <span className="text-lg font-bold text-[#4CAF50]">
                  {formatNumber(kWh)} kWh
                </span>
              </div>
              <div className="py-2">
                <input
                  id="kwh-slider"
                  type="range"
                  min={1000}
                  max={50000}
                  step={500}
                  value={kWh}
                  onChange={(e) => setKWh(Number(e.target.value))}
                  className="w-full h-2 bg-[#E8F5E9] rounded-lg appearance-none cursor-pointer accent-[#4CAF50]"
                  style={{
                    background: `linear-gradient(to right, #4CAF50 0%, #4CAF50 ${sliderPercent}%, #E8F5E9 ${sliderPercent}%, #E8F5E9 100%)`,
                  }}
                />
              </div>
              <div className="flex justify-between text-xs text-[#757575] mt-2">
                <span>1,000</span>
                <span>25,000</span>
                <span>50,000</span>
              </div>
            </div>

            {/* Country dropdown */}
            <div className="mb-8">
              <label
                htmlFor="country-select"
                className="text-sm font-medium text-[#1C1C1C] mb-2 block"
              >
                {t("carbon.calculator.country")}
              </label>
              <div className="relative">
                <select
                  id="country-select"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-4 py-3 bg-[#FFFDF5] border border-[#81C784]/20 rounded-xl text-[#1C1C1C] text-sm focus:outline-none focus:ring-2 focus:ring-[#4CAF50]/30 focus:border-[#4CAF50]/40 appearance-none cursor-pointer pr-10"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#757575] pointer-events-none" />
              </div>
            </div>

            {/* CO₂ offset display */}
            <div className="bg-[#F1F8E9] rounded-2xl p-6 text-center">
              <p className="text-sm text-[#757575] mb-1 font-medium">
                {t("carbon.calculator.offset")}
              </p>
              <p className="text-5xl font-bold text-[#4CAF50] tracking-tight">
                {co2Offset.toFixed(1)} t
              </p>
              <p className="mt-3 text-sm text-[#757575]">
                <span className="inline-flex items-center gap-1">
                  <Leaf className="w-3.5 h-3.5 text-[#81C784]" />
                  {t("carbon.calculator.trees", { trees: treesEquivalent })}
                </span>
              </p>
              <div className="mt-2 flex flex-col items-center gap-1 text-xs text-[#757575]">
                <span className="inline-flex items-center gap-1">
                  <Car className="w-3.5 h-3.5 text-[#81C784]" />
                  {t("carbon.equivalent.car", { km: formatNumber(carKm) })}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Home className="w-3.5 h-3.5 text-[#81C784]" />
                  {t("carbon.equivalent.home", { households })}
                </span>
              </div>
            </div>
          </div>

          {/* --- Right column: revenue grid --- */}
          <div>
            <p className="text-sm font-medium text-[#1C1C1C] mb-4">
              {t("carbon.calculator.revenue")}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {revenueEstimates.map((s) => {
                const isBest =
                  s.eligible && s.revenue === maxEligibleRevenue;
                return (
                  <div
                    key={s.name}
                    className={`relative rounded-xl p-4 border transition-shadow hover:shadow-md ${
                      isBest
                        ? "border-[#4CAF50] bg-[#F1F8E9]/50 shadow-sm"
                        : "border-[#81C784]/10 bg-white"
                    }`}
                  >
                    {isBest && (
                      <span className="absolute -top-2 right-3 bg-[#4CAF50] text-white text-[10px] font-semibold px-2 py-0.5 rounded-full leading-tight">
                        {t("carbon.calculator.bestValue")}
                      </span>
                    )}
                    <h4 className="text-sm font-semibold text-[#1C1C1C]">
                      {s.name}
                    </h4>
                    <p className="text-[11px] text-[#757575] mt-0.5">
                      {s.region}
                    </p>
                    <p className="text-xs text-[#757575] mt-2">
                      {formatCurrency(s.pricePerTon)}/ton
                    </p>
                    <p className="text-lg font-bold text-[#1C1C1C] mt-1">
                      {formatCurrency(s.revenue)}
                    </p>
                    <span
                      className={`inline-block mt-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        s.eligible
                          ? "bg-[#4CAF50]/10 text-[#4CAF50]"
                          : "bg-gray-100 text-[#757575]"
                      }`}
                    >
                      {s.eligible ? t("carbon.calculator.eligible") : t("carbon.calculator.notEligible")}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Info hint */}
            <div className="mt-4 flex items-start gap-2 text-xs text-[#757575] bg-[#FFF8E7] rounded-lg px-3 py-2.5 border border-[#F5A623]/15">
              <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-[#F5A623]" />
              <span>
                {t("carbon.infoHint")}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================= */}
      {/* Market Simulator                                              */}
      {/* ============================================================= */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#81C784]/10 mb-10 stagger">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F5A623]/10 flex items-center justify-center text-[#F5A623]">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#1C1C1C]">
                {t("carbon.whatif.title")}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowMarketCompare((prev) => !prev)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors border"
            style={{
              backgroundColor: showMarketCompare ? "#4CAF50" : "#FFFFFF",
              color: showMarketCompare ? "#FFFFFF" : "#4CAF50",
              borderColor: showMarketCompare ? "#4CAF50" : "#81C784",
            }}
          >
            {showMarketCompare ? t("carbon.whatif.close") : t("carbon.whatif.toggle")}
            <ArrowRight
              className={`w-4 h-4 transition-transform duration-200 ${
                showMarketCompare ? "rotate-90" : ""
              }`}
            />
          </button>
        </div>

        {/* Comparison table */}
        {showMarketCompare && (
          <div className="mt-6 overflow-x-auto animate-fade-in">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#81C784]/20 text-left">
                  <th className="pb-3 font-semibold text-[#1C1C1C]">
                    {t("carbon.whatif.country")}
                  </th>
                  <th className="pb-3 font-semibold text-[#1C1C1C]">
                    {t("carbon.whatif.factor")}
                  </th>
                  <th className="pb-3 font-semibold text-[#1C1C1C]">
                    {t("carbon.whatif.co2")}
                  </th>
                  <th className="pb-3 font-semibold text-[#1C1C1C]">
                    {t("carbon.whatif.revenue")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {marketComparisons.map((m) => {
                  const isSA = m.name === "Saudi Arabia";
                  return (
                    <tr
                      key={m.name}
                      className={`border-b border-[#81C784]/5 ${
                        isSA ? "bg-[#FFF8E7]/60" : ""
                      }`}
                    >
                      <td className="py-3 pr-4">
                        <span
                          className={`font-medium ${
                            isSA ? "text-[#F5A623]" : "text-[#1C1C1C]"
                          }`}
                        >
                          {m.name}
                        </span>
                        {isSA && (
                          <span className="ml-2 inline-block text-[10px] font-semibold bg-[#F5A623]/15 text-[#F5A623] px-1.5 py-0.5 rounded">
                            {t("carbon.whatif.highest")}
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-[#1C1C1C] font-mono">
                        {m.factor.toFixed(2)}
                      </td>
                      <td className="py-3 pr-4 text-[#1C1C1C] font-mono">
                        {m.offset.toFixed(2)} t
                      </td>
                      <td className="py-3 text-[#4CAF50] font-semibold">
                        {formatCurrency(m.vcsRevenue)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-4 text-xs text-[#757575]">
              {t("carbon.disclaimer")}
            </p>
          </div>
        )}
      </section>

      {/* ============================================================= */}
      {/* Your Path to Carbon Revenue                                    */}
      {/* ============================================================= */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#81C784]/10 mb-10 stagger">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[#4CAF50]/10 flex items-center justify-center text-[#4CAF50]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#1C1C1C]">
              {t("carbon.flow.title")}
            </h2>
            <p className="text-sm text-[#757575] mt-0.5">
              {t("carbon.flow.subtitle")}
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-3 md:gap-1">
          {FLOW_STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <Fragment key={step.titleKey}>
                {/* Node */}
                <div className="flex flex-col items-center text-center gap-2 flex-shrink-0">
                  <div
                    className={`w-12 h-12 rounded-full ${step.bg} flex items-center justify-center transition-shadow ${
                      i === FLOW_STEPS.length - 1 ? "animate-pulse shadow-sm shadow-[#4CAF50]/20" : ""
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${step.iconColor}`} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1C1C1C]">
                      {t(step.titleKey)}
                    </p>
                    <p className="text-xs text-[#757575] max-w-[140px] leading-relaxed">
                      {t(step.descKey)}
                    </p>
                  </div>
                </div>
                {/* Arrow (between nodes, not after last) */}
                {i < FLOW_STEPS.length - 1 && (
                  <ArrowRight className="w-5 h-5 text-[#81C784] flex-shrink-0 rotate-90 md:rotate-0" />
                )}
              </Fragment>
            );
          })}
        </div>

        <p className="mt-8 text-center text-xs text-[#757575]">
          {t("carbon.flow.footer")}
        </p>
      </section>

      {/* ============================================================= */}
      {/* AI Carbon Advisor                                             */}
      {/* ============================================================= */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#81C784]/10 mb-10 stagger">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#4CAF50]/10 flex items-center justify-center text-[#4CAF50]">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#1C1C1C]">
              {t("carbon.advisor.title")}
            </h2>
          </div>
        </div>

        <div className="space-y-3">
          {QA_ITEMS.map((item, index) => {
            const isOpen = expandedQA === index;
            return (
              <div
                key={index}
                className={`rounded-xl border transition-colors ${
                  isOpen
                    ? "border-[#81C784]/30 border-l-[3px] border-l-[#4CAF50]"
                    : "border-[#81C784]/10 border-l-[3px] border-l-transparent"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleQA(index)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-[#F1F8E9]/30 transition-colors rounded-xl"
                >
                  <span className="text-sm font-semibold text-[#1C1C1C] pr-4">
                    {t(item.questionKey)}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#757575] flex-shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 animate-fade-in">
                    <div className="pt-1 text-sm text-[#757575] leading-relaxed whitespace-pre-line">
                      {t(item.answerKey)}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ============================================================= */}
      {/* CTA strip                                                      */}
      {/* ============================================================= */}
      <div className="text-center mt-6 stagger">
        <p className="text-sm text-[#757575] mb-2">
          {t("carbon.cta")}
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#F5A623] hover:text-[#E09510] transition-colors"
        >
          {t("carbon.goToDashboard")}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
