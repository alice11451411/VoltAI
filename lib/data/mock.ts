export interface Station {
  id: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  status: "online" | "offline" | "maintenance";
  chargers: number;
  activeChargers: number;
  utilization: number;
  dailyRevenue: number;
  dailyKwh: number;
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

export function generateStations(): Station[] {
  return STATION_NAMES_POOL.map((loc, i) => {
    const utilization = Math.round(55 + Math.random() * 40);
    const chargers = 4 + Math.floor(Math.random() * 8);
    const activeChargers = Math.round(chargers * (utilization / 100));
    const dailyKwh = Math.round(activeChargers * 80 + Math.random() * 200);
    return {
      id: `ST-${String(i + 1).padStart(3, "0")}`,
      name: `${loc.city} ${STATION_AREAS[i % STATION_AREAS.length]}`,
      city: loc.city,
      country: loc.country,
      lat: loc.lat + (Math.random() - 0.5) * 0.05,
      lng: loc.lng + (Math.random() - 0.5) * 0.05,
      status: Math.random() > 0.1 ? "online" : "offline",
      chargers,
      activeChargers,
      utilization,
      dailyRevenue: Math.round(dailyKwh * 0.35 + Math.random() * 50),
      dailyKwh,
    };
  });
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
  const totalChargers = stations.reduce((a, s) => a + s.chargers, 0);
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
