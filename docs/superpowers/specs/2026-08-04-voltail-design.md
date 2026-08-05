# VoltAI (Qudra) — Design Spec

## Overview

| 项目 | 内容 |
|---|---|
| 名称 | VoltAI（伏特智能）/ 品牌名 Qudra（قدرة，阿拉伯语"力量"） |
| 赛道 | OPC 赛道四：AI + 出海 |
| 定位 | AI 驱动的海外新能源充电站运营与碳积分管理平台 |
| 锚点市场 | 中东（沙特 Vision 2030、阿联酋 Net Zero 2050） |
| 核心技术叙事 | 中国充电桩运营经验 + AI 智能化 → 输出中东 → 全球扩展 |

---

## Tech Stack

| 层 | 选型 |
|---|---|
| 框架 | Next.js 14 (App Router) |
| UI | Tailwind CSS + shadcn/ui (Radix UI) |
| 图表 | Tremor (built on Recharts) |
| 地图 | Leaflet (free, no API key for MVP) |
| AI | Vercel AI SDK + DeepSeek API (cheaper, good enough for demo) |
| 数据库 | Vercel Postgres + Prisma |
| 部署 | Vercel (free tier, auto-deploy from GitHub) |

---

## Page Structure (5 Pages)

### 1. Landing (`/`)
- Full-screen hero with animated gradient (dark theme, neon green accents)
- Tagline: "AI-Powered EV Charging Operations for the Middle East"
- Three value props: Smart Operations / Carbon Monetization / Cross-Border Intelligence
- Big CTA → Dashboard
- Footer: OPC track info, team

### 2. Dashboard (`/dashboard`)
- Dark data-cockpit aesthetic
- Top cards: Total Stations, Active Chargers, Daily Revenue, CO₂ Offset
- AI Load Prediction Chart (Tremor area chart, 7-day forecast)
- Real-time station status list (online/offline/utilization %)
- Revenue trend (line chart)

### 3. Station Map (`/map`)
- Middle East centered Leaflet map
- Charging station markers (clustered)
- Click marker → popup: station name, status, utilization, 24h revenue
- Heatmap layer toggle (demand density)
- AI-powered "Best Next Station Location" suggestion panel

### 4. Carbon Credit Center (`/carbon`)
- Carbon calculator: input kWh → output CO₂ offset + estimated revenue
- Multi-standard comparison table (EU-ETS / VCS / Gold Standard / Saudi emerging framework)
- AI Carbon Advisor: chat-style interface explaining carbon market opportunities
- Historical carbon credit accumulation chart
- "What If" simulator: what if your stations were in another market?

### 5. AI Assistant (`/assistant`)
- Multi-language chat (Arabic / English / Chinese)
- Three personas: Driver (find station, check price), Operator (pricing advice, maintenance alerts), Investor (market analysis)
- Demonstrate real-time translation + domain knowledge
- Embedded demo video placeholder

---

## AI Modules (3 Core)

### AI Load Prediction
- Uses historical data pattern + time-series forecasting logic
- For MVP: generate realistic mock historical data, use weighted algorithm to simulate forecast
- Shows 7-day demand prediction per station
- Pitch line: "Predict demand before it happens—reduce idle chargers by 30%"

### AI Carbon Accounting & Advisory
- Core logic: `kWh × grid emission factor = CO₂ offset; CO₂ × carbon price = revenue`
- AI layer: explain different standards, recommend best monetization path, forecast carbon price trends
- Multi-country emission factors pre-loaded for quick comparison
- Pitch line: "Your stations are not just charging cars—they're printing carbon credits"

### AI Multi-Language Operations Assistant
- Powered by LLM (DeepSeek via Vercel AI SDK)
- Three modes: customer-facing (find stations, check prices), operator-facing (pricing advice, anomaly detection), investor-facing (ROI analysis, market comparison)
- Arabic/English/Chinese seamless switching
- Pitch line: "One AI, three languages, zero hiring"

---

## MVP Scope

### What's Real (working code)
- All 5 pages with full UI
- Dashboard with mock-but-realistic data
- Station map with Leaflet (markers at real Middle East city coordinates)
- Carbon calculator (formula-driven, real math)
- AI chat assistant (live LLM calls via DeepSeek API)
- Dark mode, responsive, animations

### What's Simulated (convincing mock)
- Real-time data streams → interval-based random data generators
- Payment/transactions → UI screenshots in pitch deck only
- Actual carbon trading → demo flow, not real integration
- Multi-language → Arabic translations pre-written + AI live translation for chat

### What's NOT in MVP
- Real user authentication
- Actual payment processing
- OCPP protocol integration (real charger communication)
- Mobile app
- Real-time WebSocket data

---

## Pitch Narrative (Track 4)

**Hook:**
> "Qudra. In Arabic, it means power. We're building the AI brain for Middle East EV charging."

**Problem:**
> "The Middle East is pouring billions into EV infrastructure—Saudi Vision 2030, UAE Net Zero 2050. But there's a gap: they have chargers, they have ambition, they don't have AI-driven operations. China solved this already. We're exporting that intelligence."

**Solution:**
> "VoltAI is an AI-powered operations platform that handles three things: smart station management, dynamic pricing, and carbon credit monetization. All in Arabic, English, and Chinese—out of the box."

**Why Now:**
> "Three tailwinds: Saudi just broke ground on the Middle East's largest EV factory. UAE has 800+ chargers and plans to triple by 2030. And carbon markets are going global—Article 6 of the Paris Agreement just unlocked cross-border carbon trading."

**Why You:**
> "We've run charging stations. We understand the messy operational reality. And we know how to bridge China's operational know-how with Middle East market needs—using AI as the translation layer."

**Ask:**
> "We're building the operating system for Middle East EV infrastructure. Join us."

---

## File Structure

```
voltail/
├── app/
│   ├── layout.tsx          # Root layout with dark theme
│   ├── page.tsx            # Landing page
│   ├── dashboard/
│   │   └── page.tsx        # Operations dashboard
│   ├── map/
│   │   └── page.tsx        # Station map
│   ├── carbon/
│   │   └── page.tsx        # Carbon credit center
│   └── assistant/
│       └── page.tsx        # AI chat assistant
├── components/
│   ├── layout/             # Navbar, sidebar, footer
│   ├── dashboard/          # Dashboard-specific components
│   ├── map/                # Map components
│   ├── carbon/             # Carbon calculator, advisor
│   └── ui/                 # shadcn/ui components
├── lib/
│   ├── ai/                 # AI SDK helpers
│   ├── data/               # Mock data generators
│   └── utils.ts            # Carbon math, formatters
├── public/
│   └── ...                 # Images, icons
├── docs/
│   └── superpowers/
│       └── specs/          # This document
├── package.json
├── tailwind.config.ts
├── next.config.js
└── tsconfig.json
```

---

## Design System

- **Theme**: 晨光绿谷 — light warm bright theme
  - Background: `#FFFDF5` (pale morning yellow)
  - Surface/Cards: `#FFFFFF`
  - Primary accent: `#F5A623` (sunlight orange) — buttons, highlights, data emphasis
  - Eco green: `#4CAF50` (grass green) — carbon credits, charging status, positive metrics
  - Secondary green: `#81C784` (light green) — chart secondary, backgrounds
  - Text: `#1C1C1C` (primary) / `#757575` (secondary)
- **Typography**: Geist (Vercel font) — clean, modern, reads well in Arabic
- **Tone**: Warm, bright, "green mountains clear waters" vibe, international SaaS but approachable
- **Motion**: Subtle fade-in on scroll, number counters animated, smooth page transitions
