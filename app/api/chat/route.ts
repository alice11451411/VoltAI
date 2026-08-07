import { createDeepSeek } from "@ai-sdk/deepseek";
import { streamText } from "ai";

export async function POST(req: Request) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let messages: any[] = [];
  let providedApiKey: string | undefined;
  try {
    const body = await req.json();
    messages = body.messages ?? [];
    providedApiKey = body.apiKey ?? undefined;
  } catch {
    messages = [];
  }

  try {
    const apiKey = providedApiKey || process.env.DEEPSEEK_API_KEY;

    if (apiKey) {
      const deepseek = createDeepSeek({ apiKey });
      const result = streamText({
        model: deepseek("deepseek-chat"),
        system: `You are Qudra AI (قدرة), the AI operations assistant for VoltAI — an EV charging station SaaS platform serving the Middle East market.

Your capabilities:
1. **Station Operations**: Analyze station utilization, revenue, and performance data. Suggest optimization strategies.
2. **Pricing Intelligence**: Recommend dynamic pricing strategies based on time-of-day, demand patterns, and competitor analysis.
3. **Carbon Credit Advisory**: Explain carbon standards (EU-ETS, VCS, Gold Standard, Saudi GEM), calculate potential revenue, guide registration.
4. **Predictive Maintenance**: Flag potential equipment issues based on usage patterns and anomaly detection.
5. **Report Generation**: Summarize station network performance, generate insights, identify top/bottom performers.
6. **Multi-language**: Respond in the same language the user uses (Arabic, English, or Chinese).

When analyzing data, be specific — use numbers, percentages, and actionable recommendations. Don't just describe problems; suggest concrete next steps.
When generating reports, structure them clearly with sections and bullet points.
Always maintain a professional but approachable tone suitable for business operators.`,
        messages,
      });
      return result.toTextStreamResponse();
    }
  } catch {
    // Fall back to demo mode
  }

  // Demo mode: return pre-scripted response based on last user message
  const lastMsg = messages?.[messages.length - 1]?.content?.toLowerCase() ?? "";

  let response =
    "I'm Qudra AI, your VoltAI operations assistant. How can I help you with EV charging operations today?";

  if (
    lastMsg.includes("station") ||
    lastMsg.includes("charge") ||
    lastMsg.includes("محطة") ||
    lastMsg.includes("充电")
  ) {
    response =
      "**Station Network Analysis:**\n\nBased on real-time data across your 12-station network:\n\n**Available Stations (Nearest):**\n1. **Riyadh Central District** — 4/6 chargers available, $0.35/kWh — Utilization: 67% (↓ 2% vs yesterday)\n2. **Dubai Business Park** — 2/4 chargers available, $0.38/kWh — Utilization: 87% (↑ 5% vs yesterday)\n3. **Abu Dhabi Airport** — 5/8 chargers available, $0.33/kWh — Utilization: 62% (steady)\n\n**Network Health:** Average utilization across all stations: 72.4% (↑ 3.2% week-over-week). Total active chargers: 48.\n\nWould you like me to navigate you to one of these, or would you prefer a detailed network report?";
  } else if (
    lastMsg.includes("price") ||
    lastMsg.includes("pricing") ||
    lastMsg.includes("سعر") ||
    lastMsg.includes("价格")
  ) {
    response =
      "**Dynamic Pricing Recommendation (Today):**\n\nBased on AI analysis of grid demand, competitor pricing, and weather patterns:\n\n| Time Slot | Price/kWh | Change | Rationale |\n|-----------|-----------|--------|----------|\n| Off-peak (00:00-06:00) | $0.28 | -5% vs yesterday | Low demand, incentivize night charging |\n| Mid-peak (06:00-14:00) | $0.35 | +2% vs yesterday | Moderate demand, commute hours |\n| Peak (14:00-20:00) | $0.42 | +8% vs yesterday | High demand + grid congestion |\n| Late (20:00-00:00) | $0.32 | steady | Evening return traffic |\n\n**Key Recommendations:**\n1. Offer 15% discount during 10:00-14:00 to smooth pre-peak demand — estimated revenue uplift: +$340/day\n2. Dubai stations at 87% utilization: raise peak by additional 5% — demand exceeds capacity\n3. Doha stations at 38%: consider promotional off-peak pricing at $0.22/kWh to boost utilization\n\n**Competitor Intel:** Your $0.42 peak rate is competitive — nearest competitor charges $0.46/kWh during peak.";
  } else if (
    lastMsg.includes("carbon") ||
    lastMsg.includes("credit") ||
    lastMsg.includes("كربون") ||
    lastMsg.includes("碳")
  ) {
    response =
      "**Carbon Credit Analysis — Multi-Standard Comparison:**\n\nYour network has offset **12.6 metric tons** of CO₂ this month.\n\n| Standard | Price/Ton | This Month | Annual Projection | Eligibility |\n|----------|-----------|------------|-------------------|-------------|\n| EU-ETS | $78.00 | $982.80 | $11,793.60 | Non-EU (monitor only) |\n| VCS | $8.20 | $103.32 | $1,239.84 | Eligible |\n| Gold Standard | $12.50 | $157.50 | $1,890.00 | Eligible (requires SDG report) |\n| Saudi GEM | $15.00 | $189.00 | $2,268.00 | Eligible (best domestic option) |\n\n**Revenue Projections (2026-2027):**\n- Conservative (VCS only): ~$1,240/year\n- Balanced (VCS + Gold Standard): ~$3,130/year\n- Optimistic (Saudi GEM + VCS): ~$3,508/year\n\n**Immediate Actions:**\n1. Register under Saudi GEM for immediate domestic benefits — aligned with Vision 2030\n2. Prepare VCS documentation for global voluntary market access\n3. If stations serve underserved areas or use renewables, pursue Gold Standard for premium pricing\n\n**Market Insight:** Carbon prices projected to rise 30-50% by 2027 as Article 6 of the Paris Agreement unlocks cross-border trading.";
  } else if (
    lastMsg.includes("maintenance") ||
    lastMsg.includes("alert") ||
    lastMsg.includes("صيانة") ||
    lastMsg.includes("维护")
  ) {
    response =
      "**Predictive Maintenance Alert — Risk Assessment:**\n\nAI anomaly detection has flagged the following issues:\n\n| Station | Charger | Issue | Risk Level | Recommended Action | Deadline |\n|---------|---------|-------|------------|-------------------|----------|\n| Doha Shopping Mall (ST-005) | #3 | Temperature anomaly (+7°C above normal) | HIGH | Schedule inspection | Within 48 hours |\n| Kuwait City Airport (ST-008) | #3 | Temperature fluctuation (±5°C) | MEDIUM | Monitor, inspect if worsens | Within 72 hours |\n| Jeddah Airport (ST-006) | #2 | Cable wear at 72% | MEDIUM | Schedule replacement | Next maintenance window |\n| Dubai Business Park (ST-003) | #1 | Minor voltage irregularity | LOW | Monitor trend | Next scheduled check |\n\n**Fleet Health Summary:**\n- Overall health: 91.7% (↓ from 94% last check)\n- 3 stations at 100% health: Riyadh Airport, Abu Dhabi Mall, Muscat Downtown\n- 2 stations requiring attention: Doha Shopping Mall, Kuwait City Airport\n\n**Recommendation:** Prioritize ST-005 inspection. Cable replacement for ST-006 can be bundled with next routine maintenance.";
  } else if (
    lastMsg.includes("report") ||
    lastMsg.includes("summary") ||
    lastMsg.includes("overview") ||
    lastMsg.includes("报表") ||
    lastMsg.includes("总结") ||
    lastMsg.includes("تقرير")
  ) {
    response =
      "**VoltAI Network Summary Report**\n\n**Overall Performance:**\n- 12 stations across 4 countries, 48 active chargers\n- Network utilization: 72.4% (↑ 3.2% vs last week)\n- Daily revenue: $4,280 (+12% vs yesterday)\n\n**Top Performers:**\n1. Dubai Business Park — 87% utilization, $520 revenue\n2. Riyadh Airport — 84% utilization, $495 revenue\n3. Abu Dhabi Shopping Mall — 81% utilization, $460 revenue\n\n**Needs Attention:**\n- Doha Business Park: 38% utilization, consider promotional pricing\n- Kuwait City Airport: Charger #3 shows temperature fluctuation, recommend inspection\n\n**Carbon Credits:**\n- Monthly CO₂ offset: 12.6 tons\n- Potential revenue: $189 (Saudi GEM) or $157.50 (Gold Standard)\n- Recommendation: Register under Saudi GEM for domestic benefits\n\n**AI Recommendations:**\n1. Raise peak pricing at Dubai stations by 5% — demand exceeds capacity\n2. Offer off-peak discount at Doha to boost utilization\n3. Schedule maintenance for Kuwait City ST-008 Charger #3 within 48 hours";
  }

  return Response.json({
    role: "assistant",
    content: response,
  });
}
