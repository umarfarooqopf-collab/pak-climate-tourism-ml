import React from "react";
import { RiskLevel } from "@/lib/api";
import RiskBadge from "./RiskBadge";

export type ComponentRiskType = "skin" | "altitude" | "temperature" | "air";

interface RiskCardProps {
  type: ComponentRiskType;
  level: RiskLevel;
  customDescription?: string;
}

const META: Record<
  ComponentRiskType,
  {
    title: string;
    subtitle: string;
    icon: (className?: string) => React.ReactNode;
  }
> = {
  skin: {
    title: "Skin Health",
    subtitle: "UV index exposure & atmospheric dryness",
    icon: (className = "w-6 h-6") => (
      <svg
        width="24"
        height="24"
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" />
        <path d="m19.07 4.93-1.41 1.41" />
      </svg>
    ),
  },
  altitude: {
    title: "Altitude & Hypoxia",
    subtitle: "Elevation gain & acute mountain sickness risk",
    icon: (className = "w-6 h-6") => (
      <svg
        width="24"
        height="24"
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m8 3 4 8 5-5 5 15H2L8 3z" />
        <path d="m4.14 15 .86-1.5" />
        <path d="m14 11 2 4" />
      </svg>
    ),
  },
  temperature: {
    title: "Thermal Stress",
    subtitle: "Temperature shock & heat/cold stress",
    icon: (className = "w-6 h-6") => (
      <svg
        width="24"
        height="24"
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" />
        <path d="M10 10h4" />
      </svg>
    ),
  },
  air: {
    title: "Air Quality",
    subtitle: "Particulate matter (PM2.5) concentration",
    icon: (className = "w-6 h-6") => (
      <svg
        width="24"
        height="24"
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
        <path d="M8 12a3 3 0 0 0 6 0" />
      </svg>
    ),
  },
};

/**
 * Reusable card displaying an individual risk component (Skin, Altitude, Temperature, Air)
 * with dedicated SVG icons and a status badge.
 */
export default function RiskCard({
  type,
  level,
  customDescription,
}: RiskCardProps) {
  const meta = META[type] || META.skin;

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-teal-50 text-teal-700 border border-teal-100 flex items-center justify-center">
            {meta.icon("w-5 h-5")}
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-base leading-tight">
              {meta.title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {customDescription || meta.subtitle}
            </p>
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
          Assessment
        </span>
        <RiskBadge level={level} size="sm" showIcon />
      </div>
    </div>
  );
}

