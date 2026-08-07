export interface Station {
  id: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  status: "online" | "offline" | "maintenance";
  chargers: ChargerUnit[];
  totalChargers: number;
  activeChargers: number;
  utilization: number;
  dailyRevenue: number;
  dailyKwh: number;
  equity: EquitySplit;
}

export interface ChargerUnit {
  id: string;
  brand: string;
  model: string;
  power: number;
  status: "online" | "offline" | "charging" | "fault";
  utilization: number;
  temperature: number;
  sessionsToday: number;
  revenueToday: number;
  lastMaintenance: string;
}

export interface EquitySplit {
  platform: number;
  resource: number;
  property: number;
  operator: number;
  investor: number;
}

export interface LoadForecast {
  day: string;
  predicted: number;
  actual: number;
}

export interface RevenuePoint {
  date: string;
  revenue: number;
  cost: number;
}

const STATION_NAMES_POOL = [
  { city: "Riyadh", country: "Saudi Arabia", lat: 24.7136, lng: 46.6753 },
  { city: "Dubai", country: "UAE", lat: 25.2048, lng: 55.2708 },
  { city: "Abu Dhabi", country: "UAE", lat: 24.4539, lng: 54.3773 },
  { city: "Doha", country: "Qatar", lat: 25.2854, lng: 51.531 },
  { city: "Jeddah", country: "Saudi Arabia", lat: 21.4858, lng: 39.1925 },
  { city: "Muscat", country: "Oman", lat: 23.588, lng: 58.3829 },
  { city: "Kuwait City", country: "Kuwait", lat: 29.3759, lng: 47.9774 },
  { city: "Manama", country: "Bahrain", lat: 26.2285, lng: 50.586 },
  { city: "Dubai Marina", country: "UAE", lat: 25.0772, lng: 55.134 },
  { city: "Riyadh North", country: "Saudi Arabia", lat: 24.7742, lng: 46.7034 },
  { city: "Sharjah", country: "UAE", lat: 25.346, lng: 55.421 },
  { city: "Dammam", country: "Saudi Arabia", lat: 26.4207, lng: 50.0888 },
];

const STATION_AREAS = [
  "Central District",
  "Airport",
  "Shopping Mall",
  "Business Park",
  "Residential Complex",
];

const CHARGER_BRANDS = ["ABB", "Tritium", "StarCharge", "Wallbox", "Siemens"] as const;
const CHARGER_MODELS: Record<string, string[]> = {
  ABB: ["Terra 54", "Terra 124", "Terra 184"],
  Tritium: ["PK350", "PK150", "Veefil-RT"],
  StarCharge: ["Aurora", "Apollo", "Titan"],
  Wallbox: ["Pulsar Plus", "Copper SB", "Commander 2"],
  Siemens: ["SICHARGE", "VersiCharge", "SICHARGE D"],
};
const CHARGER_POWERS = [50, 100, 150, 180, 350];

// Mulberry32 PRNG — deterministic for a given seed
function createRng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickRandom<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function generateChargerUnits(
  count: number,
  stationUtilization: number,
  rng: () => number,
): ChargerUnit[] {
  return Array.from({ length: count }, (_, i) => {
    const brand = pickRandom(CHARGER_BRANDS, rng);
    const model = pickRandom(CHARGER_MODELS[brand], rng);
    const power = pickRandom(CHARGER_POWERS, rng);
    const statusRand = rng();
    const status: ChargerUnit["status"] =
      statusRand > 0.35 ? (rng() > 0.5 ? "online" : "charging")
      : statusRand > 0.15 ? "offline"
      : "fault";
    const utilization = Math.min(100, Math.max(0, Math.round(
      stationUtilization + (rng() - 0.5) * 30
    )));
    const temperature = Math.round(35 + rng() * 30);
    const sessionsToday = Math.floor(rng() * 20);
    const revenueToday = Math.round(sessionsToday * (10 + rng() * 8));
    const daysAgo = Math.floor(rng() * 30);
    const lastMaintenance = new Date(Date.now() - daysAgo * 86400000).toISOString();
    return {
      id: `CH-${String(i + 1).padStart(2, "0")}`,
      brand,
      model,
      power,
      status,
      utilization,
      temperature,
      sessionsToday,
      revenueToday,
      lastMaintenance,
    };
  });
}

function generateEquitySplit(rng: () => number): EquitySplit {
  const raw = {
    platform: 10 + rng() * 10,
    resource: 15 + rng() * 10,
    property: 10 + rng() * 10,
    operator: 30 + rng() * 10,
    investor: 5 + rng() * 15,
  };
  const total = raw.platform + raw.resource + raw.property + raw.operator + raw.investor;
  const round = (v: number) => Math.round((v / total) * 100);
  const result: EquitySplit = {
    platform: round(raw.platform),
    resource: round(raw.resource),
    property: round(raw.property),
    operator: round(raw.operator),
    investor: round(raw.investor),
  };
  const sum = result.platform + result.resource + result.property + result.operator + result.investor;
  result.operator += 100 - sum;
  return result;
}

// Module-level cache so all pages see the same data in a single client session
let _stationsCache: Station[] | null = null;

export function resetStationCache(): void {
  _stationsCache = null;
}

export function generateStations(): Station[] {
  if (_stationsCache) return _stationsCache;

  const stations = STATION_NAMES_POOL.map((loc, i) => {
    const rng = createRng(i * 7919 + 1); // deterministic seed per station index
    const utilization = Math.round(55 + rng() * 40);
    const totalChargers = 4 + Math.floor(rng() * 5);
    const chargerUnits = generateChargerUnits(totalChargers, utilization, rng);
    const activeChargers = chargerUnits.filter(
      (c) => c.status === "online" || c.status === "charging"
    ).length;
    const dailyKwh = Math.round(activeChargers * 80 + rng() * 200);
    return {
      id: `ST-${String(i + 1).padStart(3, "0")}`,
      name: `${loc.city} ${STATION_AREAS[i % STATION_AREAS.length]}`,
      city: loc.city,
      country: loc.country,
      lat: loc.lat + (rng() - 0.5) * 0.05,
      lng: loc.lng + (rng() - 0.5) * 0.05,
      status: (rng() > 0.1 ? "online" : "offline") as Station["status"],
      chargers: chargerUnits,
      totalChargers,
      activeChargers,
      utilization,
      dailyRevenue: Math.round(dailyKwh * 0.35 + rng() * 50),
      dailyKwh,
      equity: generateEquitySplit(rng),
    };
  });

  _stationsCache = stations;
  return stations;
}

export function generateLoadForecast(): LoadForecast[] {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return days.map((day) => {
    const base = 800 + Math.random() * 600;
    return {
      day,
      predicted: Math.round(base + (Math.random() - 0.5) * 200),
      actual: Math.round(base + (Math.random() - 0.5) * 300),
    };
  });
}

export function generateRevenueData(): RevenuePoint[] {
  const data: RevenuePoint[] = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const base = 3000 + Math.random() * 2000;
    data.push({
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      revenue: Math.round(base * 100) / 100,
      cost: Math.round(base * 0.4 * 100) / 100,
    });
  }
  return data;
}

export interface DashboardStats {
  totalStations: number;
  activeChargers: number;
  onlineRate: number;
  dailyRevenue: number;
  dailyKwh: number;
  co2Offset: number;
  revenueTrend: number;
  utilizationTrend: number;
}

export function generateStats(stations: Station[]): DashboardStats {
  const online = stations.filter((s) => s.status === "online").length;
  const totalChargers = stations.reduce((a, s) => a + s.totalChargers, 0);
  const activeChargers = stations.reduce((a, s) => a + s.activeChargers, 0);
  const totalRevenue = stations.reduce((a, s) => a + s.dailyRevenue, 0);
  const totalKwh = stations.reduce((a, s) => a + s.dailyKwh, 0);

  return {
    totalStations: stations.length,
    activeChargers,
    onlineRate: Math.round((online / stations.length) * 100),
    dailyRevenue: Math.round(totalRevenue),
    dailyKwh: Math.round(totalKwh),
    co2Offset: Math.round(totalKwh * 0.5) / 1000,
    revenueTrend: +(Math.random() * 20 - 5).toFixed(1),
    utilizationTrend: +(Math.random() * 15 - 3).toFixed(1),
  };
}

export const STATION_NAMES_ZH: Record<string, string> = {
  "Riyadh Central District": "利雅得中心区站",
  "Dubai Airport": "迪拜机场站",
  "Abu Dhabi Shopping Mall": "阿布扎比购物中心站",
  "Doha Business Park": "多哈商务园站",
  "Jeddah Residential Complex": "吉达住宅区站",
  "Muscat Central District": "马斯喀特中心区站",
  "Kuwait City Airport": "科威特城机场站",
  "Manama Shopping Mall": "麦纳麦购物中心站",
  "Dubai Marina Business Park": "迪拜码头商务园站",
  "Riyadh North Residential Complex": "北利雅得住宅区站",
  "Sharjah Central District": "沙迦中心区站",
  "Dammam Airport": "达曼机场站",
};

export function getStationDisplayName(station: { name: string; city: string; country: string }, locale?: string): string {
  if (locale === "zh") {
    return STATION_NAMES_ZH[station.name] ?? station.name;
  }
  return station.name;
}

export const CITY_NAMES_ZH: Record<string, string> = {
  "Riyadh": "利雅得",
  "Dubai": "迪拜",
  "Abu Dhabi": "阿布扎比",
  "Doha": "多哈",
  "Jeddah": "吉达",
  "Muscat": "马斯喀特",
  "Kuwait City": "科威特城",
  "Manama": "麦纳麦",
  "Dubai Marina": "迪拜码头",
  "Riyadh North": "北利雅得",
  "Sharjah": "沙迦",
  "Dammam": "达曼",
};

export const COUNTRY_NAMES_ZH: Record<string, string> = {
  "Saudi Arabia": "沙特阿拉伯",
  "UAE": "阿联酋",
  "Qatar": "卡塔尔",
  "Oman": "阿曼",
  "Kuwait": "科威特",
  "Bahrain": "巴林",
};

export function getCityName(city: string, locale?: string): string {
  if (locale === "zh") return CITY_NAMES_ZH[city] ?? city;
  return city;
}

export function getCountryName(country: string, locale?: string): string {
  if (locale === "zh") return COUNTRY_NAMES_ZH[country] ?? country;
  return country;
}
