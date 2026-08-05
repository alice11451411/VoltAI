"use client";

import { useState, useRef, useEffect } from "react";
import { Bell, AlertTriangle, TrendingUp, DollarSign, Wrench, Zap } from "lucide-react";
import { useT } from "@/lib/i18n/context";

interface Alert {
  id: number;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  message: string;
  time: string;
}

const alerts: Alert[] = [
  {
    id: 1,
    icon: AlertTriangle,
    iconColor: "text-red-500",
    iconBg: "bg-red-50",
    message: "ST-003 Charger #3 temperature anomaly detected",
    time: "2 min ago",
  },
  {
    id: 2,
    icon: TrendingUp,
    iconColor: "text-orange-500",
    iconBg: "bg-orange-50",
    message: "Dubai Mall station utilization above 90%",
    time: "1 hour ago",
  },
  {
    id: 3,
    icon: DollarSign,
    iconColor: "text-[#4CAF50]",
    iconBg: "bg-[#4CAF50]/10",
    message: "Monthly carbon credits deposited: $847",
    time: "3 hours ago",
  },
  {
    id: 4,
    icon: Wrench,
    iconColor: "text-[#757575]",
    iconBg: "bg-gray-50",
    message: "ST-006 scheduled maintenance due in 3 days",
    time: "Yesterday",
  },
  {
    id: 5,
    icon: Zap,
    iconColor: "text-[#4CAF50]",
    iconBg: "bg-[#4CAF50]/10",
    message: "All stations operational — Network health 98%",
    time: "2 days ago",
  },
];

export function NotificationBell() {
  const { t } = useT();
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleBellClick = () => {
    setIsOpen((prev) => !prev);
    setUnreadCount(0);
  };

  const handleMarkAllRead = () => {
    setUnreadCount(0);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={handleBellClick}
        className="relative inline-flex items-center justify-center rounded-lg p-2 text-[#757575] hover:bg-[#F5A623]/10 hover:text-[#F5A623] transition-all"
        aria-label={t("notifications.title")}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white leading-none">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 max-h-96 overflow-y-auto rounded-xl bg-white shadow-lg border border-[#81C784]/20 z-50">
          <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-[#81C784]/10">
            <h3 className="text-sm font-semibold text-[#1C1C1C]">
              {t("notifications.title")}
            </h3>
          </div>

          <div className="py-1">
            {alerts.map((alert) => {
              const IconComponent = alert.icon;
              return (
                <div
                  key={alert.id}
                  className="flex items-start gap-3 px-4 py-2.5 hover:bg-[#FFFDF5] transition-colors"
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${alert.iconBg}`}
                  >
                    <IconComponent className={`h-4 w-4 ${alert.iconColor}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#1C1C1C] leading-snug">
                      {alert.message}
                    </p>
                    <span className="text-[10px] text-[#757575] mt-0.5 block">
                      {alert.time}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-[#81C784]/10 px-4 py-2">
            <button
              onClick={handleMarkAllRead}
              className="w-full rounded-lg py-1.5 text-xs font-medium text-[#F5A623] hover:bg-[#F5A623]/10 transition-colors"
            >
              {t("notifications.markAllRead")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
