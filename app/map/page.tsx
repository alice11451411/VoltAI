"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import {
  MapPin,
  TrendingUp,
  Zap,
  Navigation,
  Building2,
  Activity,
  Globe,
  Wifi,
} from "lucide-react";
import { generateStations, getCityName, getCountryName, getStationDisplayName, type Station } from "@/lib/data/mock";
import { useT } from "@/lib/i18n/context";

// Dynamically import react-leaflet components (Leaflet needs browser APIs)
const MapContainer = dynamic(
  () => import("react-leaflet").then((m) => m.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((m) => m.TileLayer),
  { ssr: false }
);
const CircleMarker = dynamic(
  () => import("react-leaflet").then((m) => m.CircleMarker),
  { ssr: false }
);
const Popup = dynamic(
  () => import("react-leaflet").then((m) => m.Popup),
  { ssr: false }
);

// Dynamically import a controller that uses useMap() to fly to a station
const MapController = dynamic(
  () =>
    import("react-leaflet").then((m) => {
      function FlyToStation({
        stationId,
        stations,
      }: {
        stationId: string | null;
        stations: Station[];
      }) {
        const map = m.useMap();
        const hasFlownRef = useRef(false);

        useEffect(() => {
          if (!stationId) return;
          if (hasFlownRef.current) return;
          const station = stations.find((s) => s.id === stationId);
          if (!station) return;

          hasFlownRef.current = true;
          map.flyTo([station.lat, station.lng], 13, { duration: 1.5 });

          // Open popup after fly animation completes
          setTimeout(() => {
            map.eachLayer((layer: any) => {
              if (layer.getLatLng) {
                const ll = layer.getLatLng();
                if (
                  Math.abs(ll.lat - station.lat) < 0.0001 &&
                  Math.abs(ll.lng - station.lng) < 0.0001
                ) {
                  layer.openPopup();
                }
              }
            });
          }, 1800);
        }, [stationId, stations, map]);

        return null;
      }
      return FlyToStation;
    }),
  { ssr: false }
);

// Import leaflet CSS once on the client
import "leaflet/dist/leaflet.css";

function statusColor(status: Station["status"]): string {
  switch (status) {
    case "online":
      return "#4CAF50";
    case "offline":
      return "#9CA3AF";
    case "maintenance":
      return "#F5A623";
  }
}

function StatusBadge({ status }: { status: Station["status"] }) {
  const colors: Record<Station["status"], string> = {
    online: "bg-[#4CAF50]/10 text-[#4CAF50] border-[#4CAF50]/20",
    offline: "bg-[#9CA3AF]/10 text-[#9CA3AF] border-[#9CA3AF]/20",
    maintenance: "bg-[#F5A623]/10 text-[#F5A623] border-[#F5A623]/20",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${colors[status]}`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{
          backgroundColor:
            status === "online"
              ? "#4CAF50"
              : status === "maintenance"
                ? "#F5A623"
                : "#9CA3AF",
        }}
      />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function StationMarkers({ stations, t, locale }: { stations: Station[]; t: (key: string) => string; locale: string }) {
  if (typeof window === "undefined") return null;

  return (
    <>
      {stations.map((station) => (
        <CircleMarker
          key={station.id}
          center={[station.lat, station.lng]}
          radius={8}
          pathOptions={{
            color: statusColor(station.status),
            fillColor: statusColor(station.status),
            fillOpacity: 0.8,
          }}
        >
          <Popup>
            <div className="min-w-[200px] font-sans text-sm">
              <h3 className="font-semibold text-[#1C1C1C]">{getStationDisplayName(station, locale)}</h3>
              <p className="text-[#757575] text-xs mt-0.5">
                {getCityName(station.city, locale)}, {getCountryName(station.country, locale)}
              </p>
              <div className="mt-2">
                <StatusBadge status={station.status} />
              </div>
              <div className="mt-2 space-y-1 text-xs text-[#1C1C1C]">
                <div className="flex justify-between">
                  <span className="text-[#757575]">Utilization</span>
                  <span className="font-medium">{station.utilization}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#757575]">{t("map.popup.dailyRevenue")}</span>
                  <span className="font-medium">${station.dailyRevenue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#757575]">{t("map.popup.activeChargers")}</span>
                  <span className="font-medium">
                    {station.activeChargers}/{station.totalChargers}
                  </span>
                </div>
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </>
  );
}

function MapLoading() {
  const { t } = useT();
  return (
    <div className="flex h-full w-full items-center justify-center rounded-xl bg-[#F5F5F0]">
      <div className="flex flex-col items-center gap-3 text-[#757575]">
        <Globe className="h-8 w-8 animate-pulse" />
        <span className="text-sm">{t("map.loading")}</span>
      </div>
    </div>
  );
}

const RECOMMENDATIONS = [
  {
    city: "Al Khobar",
    country: "Saudi Arabia",
    score: 92,
    reasonKey: "map.recommendation.reason1" as const,
    demand: "~450 charges/day",
  },
  {
    city: "Fujairah",
    country: "UAE",
    score: 87,
    reasonKey: "map.recommendation.reason2" as const,
    demand: "~380 charges/day",
  },
  {
    city: "Salalah",
    country: "Oman",
    score: 81,
    reasonKey: "map.recommendation.reason3" as const,
    demand: "~320 charges/day",
  },
];

function scoreColor(score: number): string {
  if (score >= 90) return "#4CAF50";
  if (score >= 80) return "#F5A623";
  return "#757575";
}

export default function MapPage() {
  const { t, locale } = useT();
  const searchParams = useSearchParams();
  const highlightStationId = searchParams?.get("station") ?? null;
  const [stations] = useState<Station[]>(() => generateStations());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const onlineCount = stations.filter((s) => s.status === "online").length;
  const uptime = Math.round((onlineCount / stations.length) * 1000) / 10;
  const countries = [...new Set(stations.map((s) => s.country))];

  return (
    <div className="flex flex-col lg:flex-row lg:h-[calc(100vh-4rem)]">
      {/* Map Section */}
      <div className="flex-1 relative h-80 lg:h-auto">
        {mounted ? (
          <MapContainer
            center={[25.2, 50.5]}
            zoom={6}
            minZoom={4}
            maxZoom={12}
            className="h-full w-full rounded-xl"
            style={{ height: "100%", width: "100%", borderRadius: "0.75rem" }}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <StationMarkers stations={stations} t={t} locale={locale} />
            <MapController stationId={highlightStationId} stations={stations} />
          </MapContainer>
        ) : (
          <MapLoading />
        )}
      </div>

      {/* Side Panel */}
      <div className="w-full lg:w-96 flex-shrink-0 overflow-y-auto border-t lg:border-t-0 lg:border-l border-[#81C784]/20 bg-white p-4 sm:p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-[#1C1C1C]">
            {t("map.title")}
          </h1>
          <p className="mt-1 text-sm text-[#757575]">{t("map.subtitle")}</p>
        </div>

        {/* AI Location Intelligence */}
        <div className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-[#F5A623]" />
            <h2 className="text-sm font-semibold text-[#1C1C1C]">
              {t("map.panel.title")}
            </h2>
          </div>
          <p className="mb-4 text-xs text-[#757575]">
            {t("map.panel.subtitle")}
          </p>

          <div className="space-y-3">
            {RECOMMENDATIONS.map((rec, i) => (
              <div
                key={rec.city}
                className="rounded-xl border border-[#81C784]/10 bg-[#FFFDF5] p-4"
              >
                <div className="mb-2 flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1C1C1C]">
                      {getCityName(rec.city, locale)}
                    </h3>
                    <p className="text-xs text-[#757575]">{getCountryName(rec.country, locale)}</p>
                  </div>
                  <span
                    className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold"
                    style={{
                      backgroundColor: `${scoreColor(rec.score)}15`,
                      color: scoreColor(rec.score),
                    }}
                  >
                    {rec.score}%
                  </span>
                </div>
                <p className="mb-2 text-xs leading-relaxed text-[#757575]">
                  {t(rec.reasonKey)}
                </p>
                <div className="flex items-center gap-1.5 text-xs">
                  <Zap className="h-3.5 w-3.5 text-[#F5A623]" />
                  <span className="font-medium text-[#1C1C1C]">
                    {rec.demand}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Coverage Statistics */}
        <div className="rounded-xl border border-[#81C784]/10 bg-[#FFFDF5] p-4">
          <div className="mb-3 flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#4CAF50]" />
            <h2 className="text-sm font-semibold text-[#1C1C1C]">
              {t("map.panel.stats")}
            </h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#757575]" />
                <span className="text-sm text-[#757575]">{t("map.panel.stations")}</span>
              </div>
              <span className="text-sm font-semibold text-[#1C1C1C]">
                {stations.length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#757575]" />
                <span className="text-sm text-[#757575]">{t("map.panel.countries")}</span>
              </div>
              <span className="text-sm font-semibold text-[#1C1C1C]">
                {countries.length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4 text-[#757575]" />
                <span className="text-sm text-[#757575]">{t("map.panel.uptime")}</span>
              </div>
              <span className="text-sm font-semibold text-[#4CAF50]">
                {uptime}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}