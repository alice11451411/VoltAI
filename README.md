# VoltAI (Qudra / قدرة)

⚡ **AI-Powered EV Charging Operations for the Middle East**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38BDF8?logo=tailwindcss)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![DeepSeek AI](https://img.shields.io/badge/AI-DeepSeek-6366F1)](https://deepseek.com/)
[![License](https://img.shields.io/badge/License-MIT-green)](./LICENSE)
[![Deployment](https://img.shields.io/badge/Deployed-Vercel-black?logo=vercel)](https://voltail.vercel.app/)

---

## About

VoltAI (branded as **Qudra / قدرة**, meaning "power" or "capability" in Arabic) is an AI-powered operations platform for EV charging station networks across the Middle East. It brings together real-time monitoring, AI-driven load forecasting, carbon credit monetization, and a multi-persona intelligent assistant -- all in a single dashboard.

Built for the narrative of **Chinese EV infrastructure expertise crossing borders**: combining proven operational know-how from the world's largest EV market with AI tooling to help operators, drivers, and investors navigate the fast-growing Middle Eastern charging ecosystem.

> OPC 2026 -- Track 4: AI + Going Global (AI＋出海赛道)

---

## Screenshots

| Page | Preview |
|------|---------|
| **Landing** -- Hero, features overview, and live stats | ![Landing](docs/screenshots/landing.png) |
| **Dashboard** -- KPI cards, AI load prediction chart, revenue trends, station table | ![Dashboard](docs/screenshots/dashboard.png) |
| **Map** -- Interactive Leaflet map with station markers, AI location recommendations | ![Map](docs/screenshots/map.png) |
| **Carbon Credit Center** -- CO2 calculator, carbon standard comparison, market simulator, AI advisor | ![Carbon](docs/screenshots/carbon.png) |
| **AI Assistant (Qudra)** -- Multi-persona chat (Driver / Operator / Investor), bilingual EN/ZH, DeepSeek-powered | ![Assistant](docs/screenshots/assistant.png) |

---

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| Language | [TypeScript 5](https://www.typescriptlang.org/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) + `tailwindcss-animate` |
| UI Components | [Lucide React](https://lucide.dev/) icons, `class-variance-authority`, `clsx`, `tailwind-merge` |
| Charts | [Recharts](https://recharts.org/) |
| Maps | [Leaflet](https://leafletjs.com/) + [React Leaflet](https://react-leaflet.js.org/) |
| AI / Chat | [DeepSeek](https://deepseek.com/) via `@ai-sdk/deepseek` + Vercel AI SDK (`ai`) |
| Animation | [Framer Motion](https://www.framer.com/motion/) |
| i18n | Custom bilingual context (English / Chinese) |
| Deployment | [Vercel](https://vercel.com/) |

---

## Pages

### 1. Landing (`/`)

Hero section with the VoltAI value proposition, three feature cards (AI-driven operations, carbon credit integration, cross-border intelligence), and real-time aggregated stats. Warm green-gold gradient theme ("Morning Green Valley").

### 2. Dashboard (`/dashboard`)

Operations cockpit with four KPI cards (total stations, active chargers, daily revenue, CO2 offset), an AI load prediction area chart comparing predicted vs. actual demand, a 7-day revenue trend line chart, and a scrollable station status table with utilization bars.

### 3. Map (`/map`)

Split-panel layout: an interactive Leaflet map centered on the Gulf region with color-coded station markers, plus a side panel showing AI-powered location recommendations (with demand scores) and coverage statistics by station count, country reach, and uptime.

### 4. Carbon Credit Center (`/carbon`)

An interactive calculator for estimating CO2 offset from kWh consumed, comparing revenue across four carbon standards (EU-ETS, VCS, Gold Standard, Saudi GEM), and a market simulation table. Includes an expandable AI Carbon Advisor Q&A section and CTA to the dashboard.

### 5. AI Assistant (`/assistant`)

Chat interface powered by DeepSeek AI with three personas: **Driver** (find stations, plan routes), **Operator** (pricing, maintenance alerts, utilization), and **Investor** (ROI analysis, carbon markets, expansion). Supports English and Chinese, with quick-action chips and an optional API key settings panel.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [pnpm](https://pnpm.io/) (recommended), npm, or yarn

### Clone & Install

```bash
git clone https://github.com/alice11451411/VoltAI.git
cd VoltAI

pnpm install
# or: npm install
```

### Run Development Server

```bash
pnpm dev
# or: npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
pnpm build
pnpm start
```

---

## Environment Variables

Create a `.env.local` file in the project root:

```env
# DeepSeek API key for the AI Assistant chat endpoint
# Without this key, the assistant falls back to demo/prescripted responses.
DEEPSEEK_API_KEY=sk-your-key-here
```

| Variable | Required | Description |
|----------|----------|-------------|
| `DEEPSEEK_API_KEY` | No | DeepSeek API key for the `/api/chat` streaming endpoint. When absent, the assistant operates in demo mode with local fallback responses. |

---

## Deployment

The project is deployed on **Vercel** at [voltail.vercel.app](https://voltail.vercel.app). The `DEEPSEEK_API_KEY` environment variable is configured in the Vercel project settings for the production deployment.

To deploy your own instance:

1. Push the repo to GitHub.
2. Import the project in [Vercel](https://vercel.com/new).
3. Set `DEEPSEEK_API_KEY` in the project environment variables.
4. Deploy -- Vercel auto-detects Next.js 16 and applies the optimal configuration.

---

## Competition

This project is an entry for **OPC 2026 (OProject Competition)**, competing in:

> **Track 4: AI + Going Global (AI＋出海赛道)**

The pitch: Leverage AI to bridge China's EV operational expertise into the Middle East market, helping charging network operators maximize utilization, monetize carbon credits, and make data-driven expansion decisions.

---

## License

[MIT](./LICENSE) © 2026 VoltAI
