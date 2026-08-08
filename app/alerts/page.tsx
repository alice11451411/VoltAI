"use client";

import { useT } from "@/lib/i18n/context";
import { useState, useMemo, useEffect, useCallback } from "react";
import {
  AlertTriangle,
  Thermometer,
  Wifi,
  ShieldAlert,
  Server,
  Zap,
  Search,
  CheckCircle,
  Clock,
} from "lucide-react";

type AlertSeverity = "critical" | "warning" | "info";
type AlertType = "equipment" | "safety" | "station" | "network" | "system";
type AlertStatus = "active" | "acknowledged" | "resolved";

interface Alert {
  id: string;
  severity: AlertSeverity;
  type: AlertType;
  title: string;
  stationName: string;
  equipmentId: string;
  timestamp: string;
  status: AlertStatus;
  description: string;
  suggestedAction: string;
}

const ALERT_TEMPLATES = [
  {
    severity: "critical" as AlertSeverity,
    type: "equipment" as AlertType,
    title: "Charger CH-03 temperature 68°C exceeds 65°C threshold",
    description: "Temperature sensor on charger CH-03 has been reading 68°C for the past 12 minutes, exceeding the 65°C safety threshold. Automatic power reduction has been activated but temperature remains elevated.",
    suggestedAction: "Immediately dispatch maintenance team to inspect cooling system. Consider temporarily disabling CH-03 until temperature normalizes to prevent hardware damage.",
  },
  {
    severity: "critical" as AlertSeverity,
    type: "safety" as AlertType,
    title: "Ground leakage current detected on CH-07",
    description: "Ground fault detection system on CH-07 has registered leakage current of 35mA (threshold: 30mA). This indicates potential insulation failure or moisture ingress in the charging cable assembly.",
    suggestedAction: "Immediately lock out CH-07. Dispatch electrician to perform insulation resistance test. Do not restore service until leakage is below 10mA.",
  },
  {
    severity: "critical" as AlertSeverity,
    type: "station" as AlertType,
    title: "Station ST-005 heartbeat timeout: last seen 15min ago",
    description: "Station ST-005 has not responded to heartbeat pings for 15 minutes. All 8 chargers at this location are showing offline. Local network may be down or station controller has crashed.",
    suggestedAction: "Contact site manager at ST-005. If unreachable, dispatch on-call technician. Check cellular modem status and power supply to station controller.",
  },
  {
    severity: "critical" as AlertSeverity,
    type: "system" as AlertType,
    title: "Database backup failed at 02:00",
    description: "Scheduled automated backup of the VoltAI operations database failed at 02:00 local time. Error code: BACKUP-503. Storage volume 'prod-backups' reported insufficient space (98% full).",
    suggestedAction: "Manually trigger backup after freeing space on backup volume. Increase backup volume capacity from current 500GB to 1TB to prevent recurrence.",
  },
  {
    severity: "warning" as AlertSeverity,
    type: "equipment" as AlertType,
    title: "Charger CH-11 output voltage anomaly: 412V (normal: 380-400V)",
    description: "CH-11 has been delivering output voltage of 412V over the last 45 minutes, 3% above the upper tolerance of 400V. This may indicate degradation of the voltage regulator module or AC/DC converter.",
    suggestedAction: "Schedule maintenance inspection for CH-11 voltage regulator. Continue monitoring; voltage anomaly is within safety margins but may degrade over time.",
  },
  {
    severity: "warning" as AlertSeverity,
    type: "network" as AlertType,
    title: "4G signal degraded at ST-008, failover to 3G",
    description: "Primary 4G connection at station ST-008 has dropped to -110 dBm (normal: -70 to -90 dBm). Failover to 3G backup is active but data throughput reduced by 60%. Payment processing latency may increase.",
    suggestedAction: "Contact telecom provider to investigate 4G signal degradation at ST-008 location. Consider installing signal booster or switching to Starlink backup.",
  },
  {
    severity: "warning" as AlertSeverity,
    type: "equipment" as AlertType,
    title: "Charger CH-15 connector wear detected: 82% cycle count reached",
    description: "CH-15 has reached 82% of its rated connector insertion cycles (8,200 of 10,000). Connector resistance has increased by 15% over baseline, indicating mechanical wear.",
    suggestedAction: "Order replacement connector assembly for CH-15. Schedule replacement during next maintenance window (within 2 weeks) before reaching 100% cycle count.",
  },
  {
    severity: "warning" as AlertSeverity,
    type: "safety" as AlertType,
    title: "Emergency stop button test overdue at ST-003",
    description: "Monthly emergency stop button functional test at station ST-003 is 12 days overdue. All 6 emergency stop buttons at this station require verification.",
    suggestedAction: "Schedule immediate emergency stop button test at ST-003. Update maintenance calendar to ensure recurring monthly tests.",
  },
  {
    severity: "warning" as AlertSeverity,
    type: "station" as AlertType,
    title: "ST-012 power factor dropped to 0.82 (threshold: 0.85)",
    description: "Station ST-012 power factor has declined to 0.82 over the past week, below the utility-imposed threshold of 0.85. This may result in penalty charges from the electricity provider.",
    suggestedAction: "Install power factor correction capacitor bank at ST-012 main distribution panel. Evaluate individual charger power supply units for degradation.",
  },
  {
    severity: "warning" as AlertSeverity,
    type: "network" as AlertType,
    title: "OCPP heartbeat latency spike at ST-002: avg 850ms",
    description: "Average OCPP heartbeat round-trip time at station ST-002 has spiked from 120ms to 850ms over the last 3 hours. Some chargers reporting intermittent 'offline' to central system.",
    suggestedAction: "Check network routing between ST-002 and central OCPP server. Test alternative network path. Monitor for further degradation.",
  },
];

function generateAlerts(): Alert[] {
  const now = new Date();
  const alerts: Alert[] = [];

  for (let i = 0; i < 30; i++) {
    const templateIdx = i % ALERT_TEMPLATES.length;
    const tmpl = ALERT_TEMPLATES[templateIdx];
    const stationNum = (i * 7 + 1) % 12;

    const minsAgo = i * 43 + Math.floor(Math.random() * 120);
    const ts = new Date(now.getTime() - minsAgo * 60000);

    let status: AlertStatus;
    if (i < 12) status = "active";
    else if (i < 22) status = "acknowledged";
    else status = "resolved";

    alerts.push({
      id: "ALT-" + String(i + 1).padStart(4, "0"),
      severity: tmpl.severity,
      type: tmpl.type,
      title: tmpl.title.replace(/CH-\d{2}/g, "CH-" + String((i % 20) + 1).padStart(2, "0"))
        .replace(/ST-\d{3}/g, "ST-" + String(stationNum + 1).padStart(3, "0")),
      stationName: "Station ST-" + String(stationNum + 1).padStart(3, "0"),
      equipmentId: "CH-" + String((i % 20) + 1).padStart(2, "0"),
      timestamp: ts.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      status,
      description: tmpl.description,
      suggestedAction: tmpl.suggestedAction,
    });
  }

  return alerts;
}

const typeIcons: Record<AlertType, React.ComponentType<any>> = {
  equipment: Thermometer,
  safety: ShieldAlert,
  station: Zap,
  network: Wifi,
  system: Server,
};

const severityColors: Record<AlertSeverity, string> = {
  critical: "#EF4444",
  warning: "#F5A623",
  info: "#2196F3",
};

const severityBgColors: Record<AlertSeverity, string> = {
  critical: "bg-[#EF4444]/10 border-[#EF4444]/20",
  warning: "bg-[#F5A623]/10 border-[#F5A623]/20",
  info: "bg-[#2196F3]/10 border-[#2196F3]/20",
};

export default function AlertsPage() {
  const { t } = useT();

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [severityFilter, setSeverityFilter] = useState<AlertSeverity | "all">("all");
  const [statusFilter, setStatusFilter] = useState<AlertStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setAlerts(generateAlerts());
  }, []);

  useEffect(() => {
    if (alerts.length === 0) return;
    const interval = setInterval(() => {
      setAlerts((prev) => {
        const idx = Math.floor(Math.random() * prev.length);
        const alert = prev[idx];
        if (alert.status === "active") {
          const updated = [...prev];
          updated[idx] = { ...alert, status: "acknowledged" as AlertStatus };
          return updated;
        }
        return prev;
      });
    }, 10000);
    return () => clearInterval(interval);
  }, [alerts.length]);

  function handleAcknowledge(id: string) {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "acknowledged" as AlertStatus } : a))
    );
  }

  function handleResolve(id: string) {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "resolved" as AlertStatus } : a))
    );
  }

  const stats = useMemo(() => {
    const critical = alerts.filter((a) => a.status === "active" && a.severity === "critical").length;
    const warning = alerts.filter((a) => a.status === "active" && a.severity === "warning").length;
    const ack = alerts.filter((a) => a.status === "acknowledged").length;
    const resolved = alerts.filter((a) => a.status === "resolved").length;
    return { critical, warning, acknowledged: ack, resolved };
  }, [alerts]);

  const filtered = useMemo(() => {
    let list = alerts;
    if (severityFilter !== "all") list = list.filter((a) => a.severity === severityFilter);
    if (statusFilter !== "all") list = list.filter((a) => a.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.stationName.toLowerCase().includes(q) ||
          a.equipmentId.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q)
      );
    }
    return list.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [alerts, severityFilter, statusFilter, search]);

  function statusBadge(status: AlertStatus) {
    const styles: Record<AlertStatus, string> = {
      active: "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/20",
      acknowledged: "bg-[#2196F3]/10 text-[#2196F3] border-[#2196F3]/20",
      resolved: "bg-[#4CAF50]/10 text-[#4CAF50] border-[#4CAF50]/20",
    };
    const labels: Record<AlertStatus, string> = {
      active: t("alerts.status.active"),
      acknowledged: t("alerts.status.acknowledged"),
      resolved: t("alerts.status.resolved"),
    };
    return (
      <span
        className={"inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium " + styles[status]}
      >
        {status === "resolved" && <CheckCircle className="h-3 w-3" />}
        {labels[status]}
      </span>
    );
  }

  const severityTabs: { key: AlertSeverity | "all"; label: string; color: string }[] = [
    { key: "all", label: t("alerts.severity.all"), color: "#757575" },
    { key: "critical", label: t("alerts.severity.critical"), color: "#EF4444" },
    { key: "warning", label: t("alerts.severity.warning"), color: "#F5A623" },
    { key: "info", label: t("alerts.severity.info"), color: "#2196F3" },
  ];

  const statusTabs: { key: AlertStatus | "all"; label: string }[] = [
    { key: "all", label: t("alerts.status.all") },
    { key: "active", label: t("alerts.status.active") },
    { key: "acknowledged", label: t("alerts.status.acknowledged") },
    { key: "resolved", label: t("alerts.status.resolved") },
  ];

  if (alerts.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8 flex items-center justify-center min-h-[50vh]">
        <p className="text-[#BDBDBD]">{t("alerts.noAlerts")}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
      {/* Title */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1C]">{t("alerts.title")}</h1>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#EF4444]/10">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EF4444]/10">
              <AlertTriangle className="h-4 w-4 text-[#EF4444]" />
            </div>
            <span className="text-xs font-medium text-[#757575]">{t("alerts.stats.critical")}</span>
          </div>
          <div className="text-2xl font-bold text-[#EF4444] tabular-nums">{stats.critical}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#F5A623]/10">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5A623]/10">
              <AlertTriangle className="h-4 w-4 text-[#F5A623]" />
            </div>
            <span className="text-xs font-medium text-[#757575]">{t("alerts.stats.warning")}</span>
          </div>
          <div className="text-2xl font-bold text-[#F5A623] tabular-nums">{stats.warning}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#2196F3]/10">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2196F3]/10">
              <CheckCircle className="h-4 w-4 text-[#2196F3]" />
            </div>
            <span className="text-xs font-medium text-[#757575]">{t("alerts.stats.acknowledged")}</span>
          </div>
          <div className="text-2xl font-bold text-[#2196F3] tabular-nums">{stats.acknowledged}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#4CAF50]/10">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4CAF50]/10">
              <CheckCircle className="h-4 w-4 text-[#4CAF50]" />
            </div>
            <span className="text-xs font-medium text-[#757575]">{t("alerts.stats.resolved")}</span>
          </div>
          <div className="text-2xl font-bold text-[#4CAF50] tabular-nums">{stats.resolved}</div>
        </div>
      </div>

      {/* Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#757575]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("alerts.search")}
            className="w-full rounded-xl border border-[#81C784]/20 bg-white pl-10 pr-4 py-2 text-sm text-[#1C1C1C] placeholder-[#BDBDBD] outline-none focus:border-[#81C784] focus:ring-1 focus:ring-[#81C784]/50 transition"
          />
        </div>
      </div>

      {/* Severity Filter Tabs */}
      <div className="flex gap-1 mb-3 overflow-x-auto pb-1">
        {severityTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setSeverityFilter(tab.key)}
            className={
              "shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-all " +
              (severityFilter === tab.key
                ? "text-white shadow-sm"
                : "bg-white text-[#757575] border border-[#81C784]/10 hover:bg-[#81C784]/05")
            }
            style={severityFilter === tab.key ? { backgroundColor: tab.color } : undefined}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Status Filter Tabs */}
      <div className="flex gap-1 mb-6 overflow-x-auto pb-1">
        {statusTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={
              "shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-all " +
              (statusFilter === tab.key
                ? "bg-[#1C1C1C] text-white"
                : "bg-white text-[#757575] border border-[#81C784]/10 hover:bg-[#81C784]/05")
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Alert Cards */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-[#81C784]/10">
            <p className="text-[#BDBDBD] text-sm">{t("alerts.noAlerts")}</p>
          </div>
        )}
        {filtered.map((alert) => {
          const IconComponent = typeIcons[alert.type] || AlertTriangle;
          const isExpanded = expandedId === alert.id;
          return (
            <div
              key={alert.id}
              className="bg-white rounded-2xl shadow-sm border border-[#81C784]/10 overflow-hidden transition-all"
            >
              <div className="flex items-stretch">
                {/* Severity color bar */}
                <div
                  className="w-1.5 shrink-0 rounded-l-2xl"
                  style={{ backgroundColor: severityColors[alert.severity] }}
                />
                <div className="flex-1 min-w-0">
                  <div
                    onClick={() => setExpandedId(isExpanded ? null : alert.id)}
                    className="flex items-start gap-3 p-4 cursor-pointer hover:bg-[#FFFDF5] transition-colors"
                  >
                    {/* Type icon */}
                    <div
                      className={
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border " +
                        severityBgColors[alert.severity]
                      }
                    >
                      <IconComponent
                        className="h-5 w-5"
                        color={severityColors[alert.severity]}
                      />
                    </div>
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-[#1C1C1C] leading-snug line-clamp-2">
                          {alert.title}
                        </h3>
                        {statusBadge(alert.status)}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-[#757575]">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F5F5] px-2 py-0.5 text-xs font-medium text-[#757575]">
                          {alert.stationName}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {alert.timestamp}
                        </span>
                        <span className="text-[#BDBDBD]">{alert.equipmentId}</span>
                      </div>
                    </div>
                    {/* Action buttons */}
                    <div className="shrink-0 flex items-center gap-2 ml-2">
                      {alert.status === "active" && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleAcknowledge(alert.id); }}
                          className="rounded-lg bg-[#2196F3] px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-medium text-white hover:bg-[#1E88E5] transition-colors whitespace-nowrap"
                        >
                          {t("alerts.action.acknowledge")}
                        </button>
                      )}
                      {alert.status === "acknowledged" && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleResolve(alert.id); }}
                          className="rounded-lg bg-[#4CAF50] px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-medium text-white hover:bg-[#43A047] transition-colors whitespace-nowrap"
                        >
                          {t("alerts.action.resolve")}
                        </button>
                      )}
                      {alert.status === "resolved" && (
                        <span className="text-xs font-medium text-[#4CAF50] inline-flex items-center gap-1">
                          <CheckCircle className="h-3.5 w-3.5" />
                          {t("alerts.action.resolved")}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Expanded detail */}
                  {isExpanded && (
                    <div className="border-t border-[#81C784]/10 bg-[#FFFDF5]/50 px-4 py-4">
                      <div className="mb-4">
                        <h4 className="text-xs font-semibold text-[#757575] uppercase tracking-wide mb-2">
                          Description
                        </h4>
                        <p className="text-sm text-[#1C1C1C] leading-relaxed">{alert.description}</p>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-[#757575] uppercase tracking-wide mb-2">
                          {t("alerts.detail.action")}
                        </h4>
                        <p className="text-sm text-[#1C1C1C] leading-relaxed bg-[#F5F5F5] rounded-xl p-3">
                          {alert.suggestedAction}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Alert count */}
      <div className="mt-4 text-xs text-[#BDBDBD] text-center">
        {filtered.length} alert{filtered.length !== 1 ? "s" : ""} found
      </div>
    </div>
  );
}
