import React from "react";
import { TripFacts } from "@/lib/api";

interface FactsCardProps {
  facts: TripFacts;
  origin: string;
  destination: string;
  monthName: string;
}

/**
 * Visual card displaying climate metrics at destination alongside
 * contextual differentials (temperature change and altitude gain from origin).
 */
export default function FactsCard({
  facts,
  origin,
  destination,
  monthName,
}: FactsCardProps) {
  const tempDiffFormatted =
    facts.temperature_change_c > 0
      ? `+${facts.temperature_change_c} °C`
      : `${facts.temperature_change_c} °C`;

  const altGainFormatted =
    facts.altitude_gain_m > 0
      ? `+${facts.altitude_gain_m.toLocaleString()} m`
      : `${facts.altitude_gain_m.toLocaleString()} m`;

  const getUvCategory = (uv: number) => {
    if (uv < 3) return "Low";
    if (uv < 6) return "Moderate";
    if (uv < 8) return "High";
    if (uv < 11) return "Very High";
    return "Extreme";
  };

  const getPm25Category = (pm25: number) => {
    if (pm25 <= 15) return "Good (WHO target)";
    if (pm25 <= 35) return "Moderate";
    if (pm25 <= 55) return "Unhealthy for Sensitive Groups";
    return "High Pollution";
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-5 border-b border-slate-100 gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Climate at Destination
          </h2>
          <p className="text-sm text-slate-500">
            Expected conditions in <span className="font-semibold text-teal-700">{destination}</span> during {monthName}
          </p>
        </div>
        <div className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-medium self-start sm:self-auto">
          Compared to origin: {origin}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Temperature */}
        <div className="bg-slate-50/80 rounded-lg p-4 border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Mean Temperature</span>
            <span className="text-slate-400">Thermometer</span>
          </div>
          <div className="text-2xl font-bold text-slate-800 my-1">
            {facts.destination_temp_c} <span className="text-base font-normal text-slate-600">°C</span>
          </div>
          <div className="text-xs text-slate-600 font-medium pt-1 border-t border-slate-200/60 mt-1">
            Thermal shift:{" "}
            <span
              className={`font-semibold ${
                Math.abs(facts.temperature_change_c) >= 8
                  ? "text-amber-700"
                  : "text-slate-700"
              }`}
            >
              {tempDiffFormatted}
            </span>{" "}
            vs {origin}
          </div>
        </div>

        {/* Altitude */}
        <div className="bg-slate-50/80 rounded-lg p-4 border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Altitude Elevation</span>
            <span className="text-slate-400">Elevation</span>
          </div>
          <div className="text-2xl font-bold text-slate-800 my-1">
            {facts.destination_altitude_m.toLocaleString()}{" "}
            <span className="text-base font-normal text-slate-600">m</span>
          </div>
          <div className="text-xs text-slate-600 font-medium pt-1 border-t border-slate-200/60 mt-1">
            Elevation change:{" "}
            <span
              className={`font-semibold ${
                facts.altitude_gain_m >= 500
                  ? "text-amber-700"
                  : "text-slate-700"
              }`}
            >
              {altGainFormatted}
            </span>{" "}
            gain
          </div>
        </div>

        {/* UV Index */}
        <div className="bg-slate-50/80 rounded-lg p-4 border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>UV Index (Peak)</span>
            <span className="text-slate-400">Radiation</span>
          </div>
          <div className="text-2xl font-bold text-slate-800 my-1">
            {facts.destination_uv}{" "}
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 ml-1">
              {getUvCategory(facts.destination_uv)}
            </span>
          </div>
          <div className="text-xs text-slate-600 font-medium pt-1 border-t border-slate-200/60 mt-1">
            WHO Category: {facts.destination_uv >= 8 ? "Extreme Protection" : "Normal to High"}
          </div>
        </div>

        {/* Humidity */}
        <div className="bg-slate-50/80 rounded-lg p-4 border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Relative Humidity</span>
            <span className="text-slate-400">Moisture</span>
          </div>
          <div className="text-2xl font-bold text-slate-800 my-1">
            {facts.destination_humidity_pct}{" "}
            <span className="text-base font-normal text-slate-600">%</span>
          </div>
          <div className="text-xs text-slate-600 font-medium pt-1 border-t border-slate-200/60 mt-1">
            {facts.destination_humidity_pct < 30
              ? "Very dry air (dehydration risk)"
              : facts.destination_humidity_pct > 70
              ? "High humidity (stifling heat)"
              : "Comfortable range"}
          </div>
        </div>

        {/* Air Quality (PM2.5) */}
        <div className="bg-slate-50/80 rounded-lg p-4 border border-slate-100 flex flex-col justify-between sm:col-span-2 lg:col-span-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Particulate Matter (PM2.5)</span>
            <span className="text-slate-400">CAMS Reanalysis</span>
          </div>
          <div className="flex items-baseline gap-2 my-1">
            <span className="text-2xl font-bold text-slate-800">
              {facts.destination_pm25}
            </span>
            <span className="text-sm font-medium text-slate-600">µg/m³</span>
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-200 text-slate-700 ml-2">
              {getPm25Category(facts.destination_pm25)}
            </span>
          </div>
          <div className="text-xs text-slate-600 font-medium pt-1 border-t border-slate-200/60 mt-1">
            Airborne fine particles that affect respiratory health and breathing comfort.
          </div>
        </div>
      </div>
    </div>
  );
}

