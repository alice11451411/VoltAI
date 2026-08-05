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
        system: `You are Qudra AI (قدرة), the intelligent assistant for VoltAI — an AI-powered EV charging station operations platform serving the Middle East market.
You help three types of users:
- Drivers: find charging stations, check pricing, understand charging times
- Operators: get pricing recommendations, maintenance alerts, utilization insights
- Investors: analyze ROI, compare markets, understand carbon credit opportunities
Be helpful, concise, and knowledgeable about EV charging, Middle East markets, and carbon credits.
Respond in the same language the user uses (Arabic, English, or Chinese).`,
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
      "Based on real-time data, the nearest available charging stations are:\n\n1. **Riyadh Central District** — 4/6 chargers available, $0.35/kWh\n2. **Dubai Business Park** — 2/4 chargers available, $0.38/kWh\n3. **Abu Dhabi Airport** — 5/8 chargers available, $0.33/kWh\n\nWould you like me to navigate you to one of these?";
  } else if (
    lastMsg.includes("price") ||
    lastMsg.includes("pricing") ||
    lastMsg.includes("سعر") ||
    lastMsg.includes("价格")
  ) {
    response =
      "**Dynamic Pricing Recommendation (Today):**\n\nBased on AI analysis of grid demand, competitor pricing, and weather patterns:\n- Peak hours (14:00-20:00): **$0.42/kWh** (+8% vs yesterday)\n- Off-peak (00:00-06:00): **$0.28/kWh** (-5% vs yesterday)\n\nRecommendation: Offer a 15% discount during 10:00-14:00 to smooth the pre-peak demand curve. Estimated revenue impact: +$340/day.";
  } else if (
    lastMsg.includes("carbon") ||
    lastMsg.includes("credit") ||
    lastMsg.includes("كربون") ||
    lastMsg.includes("碳")
  ) {
    response =
      "**Carbon Credit Analysis:**\n\nYour network has offset **12.6 metric tons** of CO₂ this month. At current market rates:\n\n| Standard | Price/Ton | Your Revenue |\n|----------|-----------|-------------|\n| EU-ETS | $78.00 | $982.80 |\n| VCS | $8.20 | $103.32 |\n| Gold Standard | $12.50 | $157.50 |\n| Saudi GEM | $15.00 | $189.00 |\n\n**Recommendation:** Register under Saudi GEM for immediate domestic benefits, and prepare documentation for VCS to access global voluntary markets.";
  } else if (
    lastMsg.includes("maintenance") ||
    lastMsg.includes("alert") ||
    lastMsg.includes("صيانة") ||
    lastMsg.includes("维护")
  ) {
    response =
      "**Maintenance Alert:**\n\nAI predictive maintenance has flagged 2 stations:\n\n1. **Doha Shopping Mall (ST-005)** — Charger #3 temperature anomaly detected. Recommend inspection within 48 hours.\n2. **Jeddah Airport (ST-006)** — Cable wear indicator at 72%. Schedule replacement in next maintenance window.\n\nOverall fleet health: 94% — Good standing.";
  }

  return Response.json({
    role: "assistant",
    content: response,
  });
}
