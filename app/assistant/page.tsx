"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Send,
  Bot,
  User,
  Sparkles,
  Car,
  Building2,
  TrendingUp,
  Settings,
} from "lucide-react";
import { useT } from "@/lib/i18n/context";

type Persona = "driver" | "operator" | "investor";
type Language = "en" | "zh";
type Message = { role: "user" | "assistant"; content: string };

const personaConfig: Record<
  Persona,
  { icon: typeof Car; description: string }
> = {
  driver: {
    icon: Car,
    description: "find stations, check prices, plan routes",
  },
  operator: {
    icon: Building2,
    description: "pricing advice, maintenance alerts, utilization",
  },
  investor: {
    icon: TrendingUp,
    description: "ROI analysis, carbon markets, expansion",
  },
};

function getWelcomeMessage(persona: Persona, locale: "en" | "zh"): string {
  if (locale === "zh") {
    switch (persona) {
      case "driver":
        return "您好！我是 Qudra AI。我可以帮您查找附近的充电站、比较价格并规划路线。今天有什么可以帮您的？";
      case "operator":
        return "欢迎，运营商！我可以为您的充电网络提供动态定价建议、预测性维护警报和实时利用率分析。您想查看什么？";
      case "investor":
        return "欢迎！我是 Qudra AI。我可以帮您进行投资回报分析、碳积分变现策略以及中东市场对比。您想了解什么？";
    }
  }
  switch (persona) {
    case "driver":
      return "Hello! I'm Qudra AI. I can help you find nearby charging stations, compare pricing, and plan your routes. How can I assist you today?";
    case "operator":
      return "Welcome, operator! I can provide dynamic pricing recommendations, predictive maintenance alerts, and real-time utilization insights for your charging network. What would you like to check?";
    case "investor":
      return "Welcome! I'm Qudra AI. I can help with ROI analysis, carbon credit monetization strategies, and market comparison across the Middle East. What would you like to explore?";
  }
}

const languageLabels: Record<Language, string> = {
  en: "EN",
  zh: "中文",
};

function getDemoConversation(persona: Persona, locale: "en" | "zh"): Message[] {
  const isZh = locale === "zh";
  switch (persona) {
    case "driver":
      return [
        {
          role: "user",
          content: isZh
            ? "在迪拜商业园附近找充电站"
            : "Find a charging station near Dubai Business Park",
        },
        {
          role: "assistant",
          content: isZh
            ? "根据实时数据，最近的可用充电站：\n\n1. **迪拜商业园** — 2/4 个充电桩可用，$0.38/kWh\n2. **迪拜购物中心** — 5/8 个充电桩可用，$0.36/kWh\n3. **朱美拉海滩** — 4/6 个充电桩可用，$0.40/kWh\n\n需要我为您导航到其中一个吗？"
            : "Based on real-time data, the nearest available charging stations are:\n\n1. **Dubai Business Park** — 2/4 chargers available, $0.38/kWh\n2. **Dubai Mall** — 5/8 chargers available, $0.36/kWh\n3. **Jumeirah Beach** — 4/6 chargers available, $0.40/kWh\n\nWould you like me to navigate you to one of these?",
        },
      ];
    case "operator":
      return [
        {
          role: "user",
          content: isZh
            ? "显示今日定价建议"
            : "Show me today's pricing recommendations",
        },
        {
          role: "assistant",
          content: isZh
            ? "**动态定价建议（今日）：**\n\n基于 AI 对电网需求、竞品定价和天气模式的分析：\n- 高峰时段 (14:00-20:00)：**$0.42/kWh**（较昨日 +8%）\n- 低谷时段 (00:00-06:00)：**$0.28/kWh**（较昨日 -5%）\n\n建议：在 10:00-14:00 提供 15% 折扣以平滑高峰前需求曲线。预计营收影响：+$340/天。"
            : "**Dynamic Pricing Recommendation (Today):**\n\nBased on AI analysis of grid demand, competitor pricing, and weather patterns:\n- Peak hours (14:00-20:00): **$0.42/kWh** (+8% vs yesterday)\n- Off-peak (00:00-06:00): **$0.28/kWh** (-5% vs yesterday)\n\nRecommendation: Offer a 15% discount during 10:00-14:00 to smooth the pre-peak demand curve. Estimated revenue impact: +$340/day.",
        },
        {
          role: "user",
          content: isZh
            ? "给我一份充电网络的表现总结"
            : "Give me a performance summary of my network",
        },
        {
          role: "assistant",
          content: isZh
            ? "**VoltAI 充电网络汇总报告**\n\n**整体表现：**\n- 12 个充电站覆盖 4 个国家，48 个活跃充电桩\n- 网络利用率：72.4%（较上周 ↑ 3.2%）\n- 今日营收：$4,280（较昨日 +12%）\n\n**最佳表现站：**\n1. 迪拜商务园站 — 87% 利用率，$520 营收\n2. 利雅得机场站 — 84% 利用率，$495 营收\n3. 阿布扎比购物中心站 — 81% 利用率，$460 营收\n\n**碳积分：** 月减排量 12.6 吨 CO₂，潜在收益 $189（Saudi GEM）\n\n**AI 建议：** 迪拜站高峰定价上调 5%，多哈站提供低谷折扣以提升利用率。"
            : "**VoltAI Network Summary Report**\n\n**Overall Performance:**\n- 12 stations across 4 countries, 48 active chargers\n- Network utilization: 72.4% (↑ 3.2% vs last week)\n- Daily revenue: $4,280 (+12% vs yesterday)\n\n**Top Performers:**\n1. Dubai Business Park — 87% utilization, $520 revenue\n2. Riyadh Airport — 84% utilization, $495 revenue\n3. Abu Dhabi Shopping Mall — 81% utilization, $460 revenue\n\n**Carbon Credits:** Monthly CO₂ offset 12.6 tons, potential revenue $189 (Saudi GEM)\n\n**AI Recommendations:** Raise peak pricing at Dubai by 5%, offer off-peak discount at Doha to boost utilization.",
        },
      ];
    case "investor":
      return [
        {
          role: "user",
          content: isZh
            ? "分析碳积分机会"
            : "Analyze carbon credit opportunities",
        },
        {
          role: "assistant",
          content: isZh
            ? "**碳积分分析：**\n\n您的充电网络本月已减排 **12.6 吨** CO₂。按当前市场价格：\n\n| 标准 | 价格/吨 | 您的收益 |\n|----------|-----------|-------------|\n| EU-ETS | $78.00 | $982.80 |\n| VCS | $8.20 | $103.32 |\n| Gold Standard | $12.50 | $157.50 |\n| Saudi GEM | $15.00 | $189.00 |\n\n**建议：** 注册沙特 GEM 获取即时国内收益，同时准备 VCS 文件进入全球自愿碳市场。"
            : "**Carbon Credit Analysis:**\n\nYour network has offset **12.6 metric tons** of CO₂ this month. At current market rates:\n\n| Standard | Price/Ton | Your Revenue |\n|----------|-----------|-------------|\n| EU-ETS | $78.00 | $982.80 |\n| VCS | $8.20 | $103.32 |\n| Gold Standard | $12.50 | $157.50 |\n| Saudi GEM | $15.00 | $189.00 |\n\n**Recommendation:** Register under Saudi GEM for immediate domestic benefits, and prepare documentation for VCS to access global voluntary markets.",
        },
        {
          role: "user",
          content: isZh
            ? "我这个月的碳收益潜力是多少？"
            : "What's my carbon revenue potential this month?",
        },
        {
          role: "assistant",
          content: isZh
            ? "**本月碳收益潜力分析**\n\n基于您当前 12.6 吨月减排量：\n\n| 碳标准 | 月收益 | 年化收益 | 状态 |\n|--------|--------|----------|------|\n| Saudi GEM | $189.00 | $2,268.00 | 推荐优先注册 |\n| Gold Standard | $157.50 | $1,890.00 | 需提交 SDG 报告 |\n| VCS | $103.32 | $1,239.84 | 全球通用 |\n\n**战略建议：** 立即注册沙特 GEM 以获取最高国内收益（与沙特 Vision 2030 对齐），同时准备 VCS 文件以进入全球市场。预计到 2027 年碳价上涨 30-50% 后，年收益可增至 $3,500+。"
            : "**Monthly Carbon Revenue Potential Analysis**\n\nBased on your current 12.6-ton monthly offset:\n\n| Carbon Standard | Monthly | Annualized | Status |\n|----------------|---------|------------|--------|\n| Saudi GEM | $189.00 | $2,268.00 | Register first |\n| Gold Standard | $157.50 | $1,890.00 | Requires SDG report |\n| VCS | $103.32 | $1,239.84 | Globally accepted |\n\n**Strategic Guidance:** Register under Saudi GEM immediately for the highest domestic return (aligned with Vision 2030), while preparing VCS documentation for global market access. With projected 30-50% carbon price increase by 2027, annual revenue could exceed $3,500.",
        },
      ];
  }
}

function getFallbackResponse(userMessage: string, locale: "en" | "zh"): string {
  const msg = userMessage.toLowerCase();
  const isZh = locale === "zh";
  if (
    msg.includes("station") ||
    msg.includes("charge") ||
    msg.includes("محطة") ||
    msg.includes("充电")
  ) {
    return isZh
      ? "根据实时数据，最近的可用充电站：\n\n1. **利雅得中央区** — 4/6 个充电桩可用，$0.35/kWh\n2. **迪拜商业园** — 2/4 个充电桩可用，$0.38/kWh\n3. **阿布扎比机场** — 5/8 个充电桩可用，$0.33/kWh\n\n需要我为您导航到其中一个吗？"
      : "Based on real-time data, the nearest available charging stations are:\n\n1. **Riyadh Central District** — 4/6 chargers available, $0.35/kWh\n2. **Dubai Business Park** — 2/4 chargers available, $0.38/kWh\n3. **Abu Dhabi Airport** — 5/8 chargers available, $0.33/kWh\n\nWould you like me to navigate you to one of these?";
  }
  if (
    msg.includes("price") ||
    msg.includes("pricing") ||
    msg.includes("سعر") ||
    msg.includes("价格")
  ) {
    return isZh
      ? "**动态定价建议（今日）：**\n\n基于 AI 对电网需求、竞品定价和天气模式的分析：\n- 高峰时段 (14:00-20:00)：**$0.42/kWh**（较昨日 +8%）\n- 低谷时段 (00:00-06:00)：**$0.28/kWh**（较昨日 -5%）\n\n建议：在 10:00-14:00 提供 15% 折扣以平滑高峰前需求曲线。预计营收影响：+$340/天。"
      : "**Dynamic Pricing Recommendation (Today):**\n\nBased on AI analysis of grid demand, competitor pricing, and weather patterns:\n- Peak hours (14:00-20:00): **$0.42/kWh** (+8% vs yesterday)\n- Off-peak (00:00-06:00): **$0.28/kWh** (-5% vs yesterday)\n\nRecommendation: Offer a 15% discount during 10:00-14:00 to smooth the pre-peak demand curve. Estimated revenue impact: +$340/day.";
  }
  if (
    msg.includes("carbon") ||
    msg.includes("credit") ||
    msg.includes("كربون") ||
    msg.includes("碳")
  ) {
    return isZh
      ? "**碳积分分析：**\n\n您的充电网络本月已减排 **12.6 吨** CO₂。按当前市场价格：\n\n| 标准 | 价格/吨 | 您的收益 |\n|----------|-----------|-------------|\n| EU-ETS | $78.00 | $982.80 |\n| VCS | $8.20 | $103.32 |\n| Gold Standard | $12.50 | $157.50 |\n| Saudi GEM | $15.00 | $189.00 |\n\n**建议：** 注册沙特 GEM 获取即时国内收益，同时准备 VCS 文件进入全球自愿碳市场。"
      : "**Carbon Credit Analysis:**\n\nYour network has offset **12.6 metric tons** of CO₂ this month. At current market rates:\n\n| Standard | Price/Ton | Your Revenue |\n|----------|-----------|-------------|\n| EU-ETS | $78.00 | $982.80 |\n| VCS | $8.20 | $103.32 |\n| Gold Standard | $12.50 | $157.50 |\n| Saudi GEM | $15.00 | $189.00 |\n\n**Recommendation:** Register under Saudi GEM for immediate domestic benefits, and prepare documentation for VCS to access global voluntary markets.";
  }
  if (
    msg.includes("maintenance") ||
    msg.includes("alert") ||
    msg.includes("صيانة") ||
    msg.includes("维护")
  ) {
    return isZh
      ? "**维护警报：**\n\nAI 预测性维护已标记 2 个充电站：\n\n1. **多哈购物中心 (ST-005)** — 3 号充电桩温度异常。建议 48 小时内检查。\n2. **吉达机场 (ST-006)** — 电缆磨损指标 72%。请在下一个维护窗口内安排更换。\n\n整体设备健康度：94% — 良好。"
      : "**Maintenance Alert:**\n\nAI predictive maintenance has flagged 2 stations:\n\n1. **Doha Shopping Mall (ST-005)** — Charger #3 temperature anomaly detected. Recommend inspection within 48 hours.\n2. **Jeddah Airport (ST-006)** — Cable wear indicator at 72%. Schedule replacement in next maintenance window.\n\nOverall fleet health: 94% — Good standing.";
  }
  if (
    msg.includes("report") ||
    msg.includes("summary") ||
    msg.includes("overview") ||
    msg.includes("报表") ||
    msg.includes("总结")
  ) {
    return isZh
      ? "**VoltAI 充电网络汇总报告**\n\n**整体表现：**\n- 12 个充电站覆盖 4 个国家，48 个活跃充电桩\n- 网络利用率：72.4%（较上周 ↑ 3.2%）\n- 今日营收：$4,280（较昨日 +12%）\n\n**最佳表现站：**\n1. 迪拜商务园站 — 87% 利用率，$520 营收\n2. 利雅得机场站 — 84% 利用率，$495 营收\n3. 阿布扎比购物中心站 — 81% 利用率，$460 营收\n\n**需关注：**\n- 多哈商务园站：38% 利用率，建议促销定价\n- 科威特城机场站：3 号桩温度波动，建议检查\n\n**碳积分：**\n- 月减排量：12.6 吨 CO₂\n- 潜在收益：$189（沙特 GEM）或 $157.50（Gold Standard）\n- 建议：注册沙特 GEM 获取国内收益\n\n**AI 优化建议：**\n1. 迪拜站高峰定价上调 5%——需求超过容量\n2. 多哈站提供低谷折扣以提升利用率\n3. 48 小时内安排科威特城 ST-008 3 号桩维护"
      : "**VoltAI Network Summary Report**\n\n**Overall Performance:**\n- 12 stations across 4 countries, 48 active chargers\n- Network utilization: 72.4% (↑ 3.2% vs last week)\n- Daily revenue: $4,280 (+12% vs yesterday)\n\n**Top Performers:**\n1. Dubai Business Park — 87% utilization, $520 revenue\n2. Riyadh Airport — 84% utilization, $495 revenue\n3. Abu Dhabi Shopping Mall — 81% utilization, $460 revenue\n\n**Needs Attention:**\n- Doha Business Park: 38% utilization, consider promotional pricing\n- Kuwait City Airport: Charger #3 shows temperature fluctuation, recommend inspection\n\n**Carbon Credits:**\n- Monthly CO₂ offset: 12.6 tons\n- Potential revenue: $189 (Saudi GEM) or $157.50 (Gold Standard)\n- Recommendation: Register under Saudi GEM for domestic benefits\n\n**AI Recommendations:**\n1. Raise peak pricing at Dubai stations by 5% — demand exceeds capacity\n2. Offer off-peak discount at Doha to boost utilization\n3. Schedule maintenance for Kuwait City ST-008 Charger #3 within 48 hours";
  }
  return isZh
    ? "我是 Qudra AI，您的 VoltAI 运营助手。有什么可以帮您的？"
    : "I'm Qudra AI, your VoltAI operations assistant. How can I help you today?";
}

export default function AssistantPage() {
  const { t, locale } = useT();
  const [persona, setPersona] = useState<Persona>("driver");
  const [language, setLanguage] = useState<Language>("en");
  const [messages, setMessages] = useState<Message[]>(() =>
    getDemoConversation("driver", locale),
  );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // API key settings state
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  // Load saved API key on mount
  useEffect(() => {
    const stored = localStorage.getItem("voltail-api-key");
    if (stored) {
      setSavedKey(stored);
    }
  }, []);

  // Close settings panel on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(e.target as Node)
      ) {
        setShowSettings(false);
      }
    }
    if (showSettings) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showSettings]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  const handlePersonaChange = (newPersona: Persona) => {
    setPersona(newPersona);
    setMessages(getDemoConversation(newPersona, locale));
    setInput("");
  };

  const handleSend = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMessage: Message = { role: "user", content: trimmed };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const apiKey = localStorage.getItem("voltail-api-key");
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          ...(apiKey ? { apiKey } : {}),
        }),
      });

      if (res.headers.get("content-type")?.includes("text/plain")) {
        // Streaming response from AI SDK
        const reader = res.body?.getReader();
        if (!reader) throw new Error("No reader");

        let fullContent = "";
        setMessages([...updatedMessages, { role: "assistant", content: "" }]);

        const decoder = new TextDecoder();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          fullContent += chunk;
          setMessages([
            ...updatedMessages,
            { role: "assistant", content: fullContent },
          ]);
        }
      } else {
        // JSON response from demo mode
        const data = await res.json();
        setMessages([...updatedMessages, data]);
      }
    } catch {
      // Fallback: use local response
      const fallback = getFallbackResponse(trimmed, locale);
      setMessages([
        ...updatedMessages,
        { role: "assistant", content: fallback },
      ]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSaveKey = () => {
    const trimmedKey = apiKeyInput.trim();
    if (trimmedKey) {
      localStorage.setItem("voltail-api-key", trimmedKey);
      setSavedKey(trimmedKey);
      setApiKeyInput("");
      setShowSettings(false);
    }
  };

  const handleClearKey = () => {
    localStorage.removeItem("voltail-api-key");
    setSavedKey(null);
    setApiKeyInput("");
  };

  const personaLabels: Record<Persona, string> = {
    driver: t("assistant.persona.driver"),
    operator: t("assistant.persona.operator"),
    investor: t("assistant.persona.investor"),
  };

  const quickActionKeys = [
    "assistant.quick.findStation",
    "assistant.quick.pricing",
    "assistant.quick.carbon",
    "assistant.quick.maintenance",
    "assistant.quick.report",
  ];

  const handleQuickAction = (actionKey: string) => {
    if (actionKey === "assistant.quick.report") {
      setInput(
        locale === "zh"
          ? "生成充电网络汇总报告"
          : "Generate a network summary report",
      );
    } else {
      setInput(t(actionKey));
    }
    inputRef.current?.focus();
  };

  const PersonaIcon = personaConfig[persona].icon;

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 flex flex-col flex-1">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#1C1C1C] flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-[#F5A623]" />
              {t("assistant.title")}
            </h1>
            <p className="text-sm text-[#757575] mt-1">
              {t("assistant.subtitle")}
            </p>
          </div>

          {/* Right section: settings + language toggle */}
          <div className="flex items-center gap-2">
            {/* Settings gear button */}
            <div className="relative" ref={settingsRef}>
              <button
                onClick={() => setShowSettings(!showSettings)}
                className={`w-8 h-8 flex items-center justify-center rounded-lg border transition-colors ${
                  savedKey
                    ? "border-[#4CAF50]/40 bg-[#4CAF50]/5 text-[#4CAF50]"
                    : "border-[#E0E0E0] bg-white text-[#757575] hover:bg-[#F5A623]/5 hover:text-[#F5A623]"
                }`}
                title={t("assistant.settings.title")}
              >
                <Settings className="h-4 w-4" />
              </button>

              {/* Settings dropdown panel */}
              {showSettings && (
                <div className="absolute right-0 top-10 w-72 bg-white rounded-xl border border-[#E0E0E0] shadow-lg p-4 z-50">
                  <h3 className="text-sm font-semibold text-[#1C1C1C] mb-3">
                    {t("assistant.settings.heading")}
                  </h3>

                  {savedKey ? (
                    <div className="space-y-3">
                      <p className="text-sm text-[#4CAF50] font-medium">
                        {t("assistant.settings.saved")} &#10003;
                      </p>
                      <button
                        onClick={handleClearKey}
                        className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-[#E0E0E0] bg-white text-[#757575] hover:bg-[#F5A623]/5 hover:text-[#F5A623] transition-colors cursor-pointer"
                      >
                        {t("assistant.settings.clear")}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <input
                        type="password"
                        value={apiKeyInput}
                        onChange={(e) => setApiKeyInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveKey();
                        }}
                        placeholder={t("assistant.settings.placeholder")}
                        className="w-full px-3 py-2 text-sm border border-[#E0E0E0] rounded-lg outline-none focus:border-[#F5A623] text-[#1C1C1C] placeholder-[#BDBDBD]"
                      />
                      <button
                        onClick={handleSaveKey}
                        disabled={!apiKeyInput.trim()}
                        className="w-full px-3 py-2 text-xs font-medium rounded-lg bg-[#F5A623] hover:bg-[#E59410] disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors cursor-pointer"
                      >
                        {t("assistant.settings.save")}
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-[#BDBDBD] mt-3 leading-relaxed">
                    {t("assistant.settings.footer")}
                  </p>
                </div>
              )}
            </div>

            {/* Language toggle */}
            <div className="flex rounded-lg border border-[#81C784]/20 overflow-hidden">
              {(Object.keys(languageLabels) as Language[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    setLanguage(lang);
                    setMessages(getDemoConversation(persona, lang === "zh" ? "zh" : "en"));
                  }}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                    language === lang
                      ? "bg-[#4CAF50] text-white"
                      : "bg-white text-[#757575] hover:bg-[#F5A623]/5"
                  }`}
                >
                  {languageLabels[lang]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Persona selector */}
        <div className="flex flex-wrap gap-1 p-1 bg-[#F0F7E8] rounded-xl mb-6">
          {(Object.keys(personaConfig) as Persona[]).map((p) => {
            const cfg = personaConfig[p];
            const isActive = persona === p;
            const Icon = cfg.icon;
            return (
              <button
                key={p}
                onClick={() => handlePersonaChange(p)}
                className={`flex-1 min-w-[100px] flex items-center gap-2 px-3 sm:px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-white text-[#1C1C1C] shadow-sm"
                    : "text-[#757575] hover:text-[#1C1C1C]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? "text-[#4CAF50]" : "text-[#757575]"
                  }`}
                />
                <div className="text-left">
                  <div>{personaLabels[p]}</div>
                  <div className="text-xs font-normal text-[#757575] hidden sm:block">
                    {cfg.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Chat area */}
        <div className="flex-1 overflow-y-auto min-h-[500px] space-y-4 mb-4 pr-2">
          {messages.map((msg, i) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={i}
                className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${
                    isUser
                      ? "bg-[#F5A623]/10 text-[#F5A623]"
                      : "bg-[#4CAF50]/10 text-[#4CAF50]"
                  }`}
                >
                  {isUser ? (
                    <User className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}
                </div>
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? "bg-[#FFFDF5] border-r-2 border-[#F5A623] rounded-tr-md"
                      : "bg-[#F0F7E8] border-l-2 border-[#4CAF50] rounded-tl-md"
                  }`}
                >
                  {msg.content || (
                    <span className="text-[#757575] italic">{t("assistant.typing")}</span>
                  )}
                </div>
              </div>
            );
          })}
          {loading && (
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-9 h-9 rounded-full bg-[#4CAF50]/10 text-[#4CAF50] flex items-center justify-center">
                <Bot className="h-4 w-4" />
              </div>
              <div className="bg-[#F0F7E8] border-l-2 border-[#4CAF50] rounded-2xl rounded-tl-md px-4 py-3">
                <span className="inline-flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#81C784] animate-bounce" />
                  <span
                    className="w-2 h-2 rounded-full bg-[#81C784] animate-bounce"
                    style={{ animationDelay: "0.15s" }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-[#81C784] animate-bounce"
                    style={{ animationDelay: "0.3s" }}
                  />
                </span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick action chips + Input area — sticky on mobile */}
        <div className="sticky bottom-0 bg-white/95 backdrop-blur-sm -mx-4 sm:-mx-6 px-4 sm:px-6 pt-3 pb-1 -mb-1">
          <div className="flex gap-2 mb-3 flex-wrap">
            {quickActionKeys.map((actionKey) => (
              <button
                key={actionKey}
                onClick={() => handleQuickAction(actionKey)}
                className="px-3.5 py-1.5 text-xs font-medium rounded-full border border-[#81C784]/30 bg-white text-[#757575] hover:bg-[#4CAF50]/5 hover:text-[#4CAF50] hover:border-[#4CAF50]/40 transition-colors"
              >
                {t(actionKey)}
              </button>
            ))}
          </div>

          {/* Input area */}
          <div className="flex items-center gap-3 bg-white rounded-2xl border border-[#81C784]/20 px-4 py-2 shadow-sm">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t("assistant.input.placeholder")}
            className="flex-1 bg-transparent text-sm text-[#1C1C1C] placeholder-[#757575] outline-none py-1"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="flex-shrink-0 w-9 h-9 rounded-lg bg-[#4CAF50] hover:bg-[#43A047] disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
