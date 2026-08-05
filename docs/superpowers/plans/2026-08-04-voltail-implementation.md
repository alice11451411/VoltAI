# VoltAI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build VoltAI — a 5-page AI-driven EV charging operations platform with carbon credit management, targeting Middle East market.

**Architecture:** Next.js 14 App Router, 5 route groups, shadcn/ui components, Tremor charts, Leaflet map, Vercel AI SDK + DeepSeek for AI features.

**Tech Stack:** Next.js 14, Tailwind CSS, shadcn/ui, Tremor, Leaflet, Vercel AI SDK, DeepSeek API

## Global Constraints

- Color scheme: 晨光绿谷 — bg `#FFFDF5`, accent `#F5A623`, green `#4CAF50`/`#81C784`, text `#1C1C1C`/`#757575`
- Font: Geist (via next/font)
- No authentication, no real database (mock data only)
- All text must support Arabic/English/Chinese display
- Dark mode not needed (light warm theme)
- Project name: VoltAI, brand: Qudra

---

### Task 1: Scaffold Next.js Project

**Files:**
- Create: entire `voltail/` project via `create-next-app`

- [ ] **Step 1: Create Next.js project**

```bash
cd C:\Users\格林\voltail
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --no-turbopack
```

- [ ] **Step 2: Install dependencies**

```bash
cd C:\Users\格林\voltail
npm install @tremor/react recharts leaflet react-leaflet @vercel/ai openai
npm install -D @types/leaflet
```

- [ ] **Step 3: Initialize shadcn/ui**

```bash
npx shadcn@latest init -d --style new-york --base-color zinc
```

- [ ] **Step 4: Add shadcn components**

```bash
npx shadcn@latest add card button input textarea select tabs dialog avatar badge separator accordion tooltip dropdown-menu
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: scaffold Next.js + shadcn/ui + dependencies"
```

---

### Task 2: Root Layout & Theme

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Modify: `tailwind.config.ts`

- [ ] **Step 1: Update tailwind.config.ts with theme colors**

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./node_modules/@tremor/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        volt: {
          bg: "#FFFDF5",
          surface: "#FFFFFF",
          accent: "#F5A623",
          green: "#4CAF50",
          "green-light": "#81C784",
          text: "#1C1C1C",
          muted: "#757575",
        },
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        primary: { DEFAULT: "#F5A623", foreground: "#FFFFFF" },
        secondary: { DEFAULT: "#4CAF50", foreground: "#FFFFFF" },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)"],
        arabic: ["Noto Naskh Arabic", "serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
```

- [ ] **Step 2: Update globals.css with theme**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;600;700&display=swap');

@layer base {
  :root {
    --background: 48 100% 98%;
    --foreground: 0 0% 11%;
    --card: 0 0% 100%;
    --card-foreground: 0 0% 11%;
    --radius: 0.75rem;
  }

  body {
    @apply bg-[#FFFDF5] text-[#1C1C1C];
    font-feature-settings: "rlig" 1, "calt" 1;
  }
}

@keyframes fade-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes count-up {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fade-in 0.5s ease-out forwards;
}

.animate-count-up {
  animation: count-up 0.6s ease-out forwards;
}
```

- [ ] **Step 3: Update root layout.tsx**

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VoltAI (Qudra) — AI-Powered EV Charging Operations",
  description: "AI-driven EV charging station operations platform for the Middle East. Smart management, dynamic pricing, carbon credit monetization.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Navbar />
        <main className="min-h-screen">{children}</main>
      </body>
    </html>
  );
}
```

- [ ] **Step 4: Create Navbar component**

Create `components/layout/navbar.tsx`:
- Logo "VoltAI ⚡" with "Qudra قدرت" subtitle
- Nav links: Dashboard, Map, Carbon, AI Assistant
- Sun/orange accent on active link
- Clean glass-morphism or white background

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: root layout, theme config, navbar"
```

---

### Task 3: Landing Page

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Build landing hero section**

Full-page hero with:
- Large tagline: "AI-Powered EV Charging Operations for the Middle East"
- Subtitle: "Smart management, dynamic pricing, carbon monetization — powered by AI."
- Animated gradient background (warm yellow → green tones)
- CTA button "Enter Dashboard →" linking to `/dashboard`
- Three feature cards below: Smart Operations, Carbon Monetization, Cross-Border Intelligence
- Stats row: "50+ Stations" "2,400+ Daily Charges" "12.6t CO₂ Offset"

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: landing page with hero and feature cards"
```

---

### Task 4: Dashboard Page

**Files:**
- Create: `app/dashboard/page.tsx`
- Create: `components/dashboard/stats-card.tsx`
- Create: `components/dashboard/load-chart.tsx`
- Create: `components/dashboard/revenue-chart.tsx`
- Create: `components/dashboard/station-list.tsx`
- Create: `lib/data/mock.ts`

- [ ] **Step 1: Create mock data generator** (`lib/data/mock.ts`)

Export functions:
- `generateStations()` — 12 mock stations across Riyadh, Dubai, Abu Dhabi, Doha, Jeddah
- `generateLoadForecast()` — 7-day hourly demand data
- `generateRevenueData()` — 30-day revenue history
- `generateStats()` — today's aggregate stats

- [ ] **Step 2: Build stats cards** (`components/dashboard/stats-card.tsx`)

4 cards: Total Stations, Active Chargers, Daily Revenue, CO₂ Offset
Each with icon, value (animated counter), subtitle, trend indicator

- [ ] **Step 3: Build load prediction chart** (`components/dashboard/load-chart.tsx`)

Tremor AreaChart: 7-day demand forecast, area gradient from `#F5A623` to `#4CAF50`

- [ ] **Step 4: Build revenue chart** (`components/dashboard/revenue-chart.tsx`)

Tremor LineChart: 30-day revenue with green line

- [ ] **Step 5: Build station list** (`components/dashboard/station-list.tsx`)

Table of 12 stations: name, location, status (online/offline), utilization %, daily revenue
Status badge: green dot for online

- [ ] **Step 6: Assemble dashboard page** (`app/dashboard/page.tsx`)

Layout: stats row → charts row (load chart left 2/3, revenue right 1/3) → station list full width

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: dashboard with stats, charts, and station list"
```

---

### Task 5: Station Map Page

**Files:**
- Create: `app/map/page.tsx`
- Create: `components/map/station-map.tsx`
- Create: `components/map/location-panel.tsx`

- [ ] **Step 1: Build Leaflet map component** (`components/map/station-map.tsx`)

"use client" — Leaflet requires client-side:
- Center on Middle East (lat: 25.2, lng: 50.5), zoom 6
- 12 station markers across Riyadh, Dubai, Abu Dhabi, Doha, Jeddah
- Clustered markers at zoom-out
- Custom marker icon (green pin with lightning bolt)
- Click marker → tooltip with station name, status, utilization, 24h revenue
- OpenStreetMap tiles (free, no key)

- [ ] **Step 2: Build AI location suggestion panel** (`components/map/location-panel.tsx`)

Side panel on the right:
- "AI Best Next Location" card
- Shows recommended city/area with reasoning
- 3 location suggestions with scores
- Green/orange heat indicators for demand density

- [ ] **Step 3: Assemble map page** (`app/map/page.tsx`)

Split layout: map (2/3) + location panel (1/3)

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: station map with Leaflet and AI location suggestions"
```

---

### Task 6: Carbon Credit Center

**Files:**
- Create: `app/carbon/page.tsx`
- Create: `components/carbon/calculator.tsx`
- Create: `components/carbon/standards-table.tsx`
- Create: `components/carbon/ai-advisor.tsx`
- Create: `lib/utils/carbon-math.ts`

- [ ] **Step 1: Build carbon math utilities** (`lib/utils/carbon-math.ts`)

```typescript
// Emission factors (kg CO₂ per kWh) by country
export const EMISSION_FACTORS: Record<string, number> = {
  "Saudi Arabia": 0.65,
  UAE: 0.42,
  Qatar: 0.58,
  Kuwait: 0.72,
  Oman: 0.55,
  Bahrain: 0.60,
  Germany: 0.35,
  China: 0.55,
};

// Carbon prices per standard (USD per ton CO₂)
export const CARBON_PRICES: Record<string, number> = {
  "EU-ETS": 78.0,
  VCS: 8.2,
  "Gold Standard": 12.5,
  "Saudi Emerging": 15.0,
};

export function calcCarbonOffset(kWh: number, country: string): number {
  const factor = EMISSION_FACTORS[country] ?? 0.5;
  return (kWh * factor) / 1000; // metric tons
}

export function calcRevenue(co2Tons: number, standard: string): number {
  const price = CARBON_PRICES[standard] ?? 10;
  return co2Tons * price;
}
```

- [ ] **Step 2: Build carbon calculator** (`components/carbon/calculator.tsx`)

Interactive form:
- Input: kWh slider/input
- Select: country dropdown
- Output: CO₂ offset (tons), revenue estimates across 4 standards
- Animated number reveal
- "What If" toggle to compare markets

- [ ] **Step 3: Build standards comparison table** (`components/carbon/standards-table.tsx`)

Table: Standard name, price/ton, eligibility, estimated revenue for current kWh
Green highlight on best option

- [ ] **Step 4: Build AI carbon advisor** (`components/carbon/ai-advisor.tsx`)

Chat-style interface:
- Pre-loaded responses about carbon markets (no API needed for MVP)
- Key Q&As: "Which standard should I use?", "How do I register?", "What's the market outlook?"
- Expandable/collapsible answer cards with rich formatting

- [ ] **Step 5: Assemble carbon page** (`app/carbon/page.tsx`)

Layout: calculator (top half) → standards table + AI advisor (bottom half, split)

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: carbon credit center with calculator, standards table, and AI advisor"
```

---

### Task 7: AI Assistant Page

**Files:**
- Create: `app/assistant/page.tsx`
- Create: `components/assistant/chat.tsx`
- Create: `app/api/chat/route.ts`
- Create: `lib/ai/client.ts`

- [ ] **Step 1: Build AI chat API route** (`app/api/chat/route.ts`)

POST handler using Vercel AI SDK + DeepSeek:
```typescript
import { createDeepSeek } from "@ai-sdk/deepseek";
import { streamText } from "ai";

const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY ?? "",
});

export async function POST(req: Request) {
  const { messages } = await req.json();
  const result = streamText({
    model: deepseek("deepseek-chat"),
    system: "You are Qudra AI, the assistant for VoltAI EV charging platform...",
    messages,
  });
  return result.toDataStreamResponse();
}
```

If no API key, fall back to pre-scripted responses for demo.

- [ ] **Step 2: Build chat component** (`components/assistant/chat.tsx`)

"use client" component:
- Message list with bubbles (VoltAI green for AI, white for user)
- Input box with send button
- Persona selector tabs: Driver | Operator | Investor
- Language toggle: EN / AR / 中文
- Pre-loaded demo messages per persona
- Animated typing indicator

- [ ] **Step 3: Assemble assistant page** (`app/assistant/page.tsx`)

Centered chat container, max-w-3xl, with persona tabs at top

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: AI assistant with multi-language chat and persona modes"
```

---

### Task 8: Final Polish & Demo Readiness

**Files:**
- Create: `.env.local`
- Modify: various pages for animation/consistency

- [ ] **Step 1: Add .env.local with placeholder**

```
DEEPSEEK_API_KEY=your_key_here
```

- [ ] **Step 2: Add page transition animations**

Wrap page content in `animate-fade-in` class

- [ ] **Step 3: Verify all pages render correctly**

```bash
npm run dev
# Visit: localhost:3000, /dashboard, /map, /carbon, /assistant
```

- [ ] **Step 4: Add responsive breakpoints**

Ensure all pages work on 1920px down to 768px

- [ ] **Step 5: Final commit**

```bash
git add -A && git commit -m "feat: polish animations, responsive, env config"
```
