"use client";

import React, { useEffect, useState } from "react";
import {
  getPlaces,
  predict,
  PredictionResult,
  RiskLevel,
  MONTH_NAMES,
} from "@/lib/api";
import RiskBadge from "@/components/RiskBadge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const FIXED_ORIGIN = "Peshawar";

const DEFAULT_SELECTED = ["Hunza", "Skardu", "Karachi"];

interface ComparisonRow {
  destination: string;
  result: PredictionResult;
}

// Convert qualitative risk levels to numeric score for chart visualization
const RISK_NUMERIC_MAP: Record<RiskLevel, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
};

const NUMERIC_TO_LABEL: Record<number, string> = {
  1: "Low",
  2: "Medium",
  3: "High",
};

export default function ComparePage() {
  const [places, setPlaces] = useState<string[]>([]);
  const [selectedPlaces, setSelectedPlaces] = useState<string[]>(DEFAULT_SELECTED);
  const [month, setMonth] = useState<number>(7);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [comparisonData, setComparisonData] = useState<ComparisonRow[] | null>(null);

  // Load places and initialize current month on mount
  useEffect(() => {
    let isMounted = true;
    async function load() {
      const currentMonth = new Date().getMonth() + 1;
      try {
        const fetched = await getPlaces();
        // Exclude FIXED_ORIGIN because destination cannot equal origin in the model
        const validDests = fetched.filter((p) => p !== FIXED_ORIGIN);
        if (isMounted) {
          setPlaces(validDests);
          setMonth(currentMonth);
        }
      } catch {
        // Fallback list excluding Peshawar
        const fallback = [
          "Fairy Meadows",
          "Hunza",
          "Islamabad",
          "Karachi",
          "Lahore",
          "Murree",
          "Naran",
          "Quetta",
          "Skardu",
        ];
        if (isMounted) {
          setPlaces(fallback);
          setMonth(currentMonth);
        }
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  // Toggle selection of a destination
  const handleTogglePlace = (place: string) => {
    if (selectedPlaces.includes(place)) {
      if (selectedPlaces.length <= 2) {
        return; // maintain minimum of 2
      }
      setSelectedPlaces(selectedPlaces.filter((p) => p !== place));
    } else {
      if (selectedPlaces.length >= 4) {
        return; // maximum of 4
      }
      setSelectedPlaces([...selectedPlaces, place]);
    }
  };

  // Run batch predictions for selected places
  const runComparison = async () => {
    if (selectedPlaces.length < 2 || selectedPlaces.length > 4) {
      setError("Please select between 2 and 4 places to compare.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const results = await Promise.all(
        selectedPlaces.map(async (destination) => {
          const res = await predict({
            origin: FIXED_ORIGIN,
            destination,
            month,
          });
          return {
            destination,
            result: res,
          };
        })
      );

      setComparisonData(results);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to fetch comparative risk data.");
      }
      setComparisonData(null);
    } finally {
      setLoading(false);
    }
  };

  // Format chart data
  const chartData = comparisonData?.map((item) => ({
    name: item.destination,
    Overall: RISK_NUMERIC_MAP[item.result.overall.level],
    Skin: RISK_NUMERIC_MAP[item.result.components.skin],
    Altitude: RISK_NUMERIC_MAP[item.result.components.altitude],
    Temperature: RISK_NUMERIC_MAP[item.result.components.temperature],
    Air: RISK_NUMERIC_MAP[item.result.components.air],
  }));

  // Cell color helper based on risk level
  const getCellColorClass = (level: RiskLevel) => {
    switch (level) {
      case "High":
        return "bg-rose-50 text-rose-800 font-semibold";
      case "Medium":
        return "bg-amber-50 text-amber-800 font-semibold";
      case "Low":
      default:
        return "bg-emerald-50 text-emerald-800 font-semibold";
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
      {/* Header */}
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-100 text-teal-800 mb-3">
          Multi-Destination Comparison
        </span>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
          Compare Tourist Destinations
        </h1>
        <p className="mt-2 text-slate-600 max-w-2xl mx-auto text-sm sm:text-base">
          Analyze relative health risks side-by-side for 2 to 4 destinations,
          measured against a standard departure from <strong className="text-slate-800">{FIXED_ORIGIN}</strong>.
        </p>
      </div>

      {/* Control Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 mb-8">
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <label className="text-sm font-semibold text-slate-800">
              Select Destinations ({selectedPlaces.length} of 2–4 chosen)
            </label>
            <span className="text-xs text-slate-500">
              Departure: <strong className="text-teal-700">{FIXED_ORIGIN}</strong>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {places.map((place) => {
              const isSelected = selectedPlaces.includes(place);
              const isDisabled =
                !isSelected && selectedPlaces.length >= 4;

              return (
                <button
                  key={place}
                  type="button"
                  onClick={() => handleTogglePlace(place)}
                  disabled={isDisabled || loading}
                  className={`px-3 py-2.5 rounded-xl text-sm font-medium border text-left transition-all flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? "bg-teal-600 border-teal-600 text-white shadow-xs"
                      : isDisabled
                      ? "bg-slate-50 border-slate-200 text-slate-400 opacity-60 cursor-not-allowed"
                      : "bg-white border-slate-200 text-slate-700 hover:border-teal-300 hover:bg-teal-50/40"
                  }`}
                >
                  <span className="truncate">{place}</span>
                  {isSelected && (
                    <span className="text-white text-xs font-bold shrink-0 ml-1">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Month selector & Action Button */}
        <div className="flex flex-col sm:flex-row items-end gap-4 pt-4 border-t border-slate-100">
          <div className="w-full sm:w-64">
            <label
              htmlFor="compare-month"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >
              Month of Travel
            </label>
            <div className="relative">
              <select
                id="compare-month"
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                disabled={loading}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-medium focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white text-sm appearance-none cursor-pointer"
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx + 1}>
                    {name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                <svg width="16" height="16" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={runComparison}
            disabled={loading || selectedPlaces.length < 2}
            className="w-full sm:flex-1 py-2.5 px-6 rounded-xl font-semibold text-white bg-teal-600 hover:bg-teal-700 active:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer text-sm sm:text-base h-[42px]"
          >
            {loading ? (
              <>
                <svg
                  width="16"
                  height="16"
                  className="animate-spin h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  />
                </svg>
                <span>Evaluating Places...</span>
              </>
            ) : (
              <span>Compare Selected Places</span>
            )}
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div
          className="mb-8 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3 shadow-xs"
          role="alert"
        >
          <svg
            width="20"
            height="20"
            className="w-5 h-5 text-rose-600 shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <div>
            <h3 className="font-semibold text-rose-900">API Connection Issue</h3>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Comparison Results */}
      {comparisonData && comparisonData.length > 0 && (
        <div className="space-y-8 animate-fadeIn">
          {/* Table of Comparative Risks */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Risk Assessment Matrix ({MONTH_NAMES[month - 1]})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Origin reference point: {FIXED_ORIGIN}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-medium">Low</span>
                <span className="inline-block px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-medium">Medium</span>
                <span className="inline-block px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-medium">High</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-semibold tracking-wider">
                    <th className="py-3.5 px-4">Destination</th>
                    <th className="py-3.5 px-4 text-center">Overall Risk</th>
                    <th className="py-3.5 px-4 text-center">Skin (UV)</th>
                    <th className="py-3.5 px-4 text-center">Altitude</th>
                    <th className="py-3.5 px-4 text-center">Thermal</th>
                    <th className="py-3.5 px-4 text-center">Air (PM2.5)</th>
                    <th className="py-3.5 px-4 text-right">Destination Temp</th>
                    <th className="py-3.5 px-4 text-right">Altitude Gain</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {comparisonData.map(({ destination, result }) => {
                    return (
                      <tr key={destination} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 px-4 font-bold text-slate-900 whitespace-nowrap">
                          {destination}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <RiskBadge level={result.overall.level} size="sm" showIcon />
                        </td>
                        <td className={`py-4 px-4 text-center rounded-sm ${getCellColorClass(result.components.skin)}`}>
                          {result.components.skin}
                        </td>
                        <td className={`py-4 px-4 text-center rounded-sm ${getCellColorClass(result.components.altitude)}`}>
                          {result.components.altitude}
                        </td>
                        <td className={`py-4 px-4 text-center rounded-sm ${getCellColorClass(result.components.temperature)}`}>
                          {result.components.temperature}
                        </td>
                        <td className={`py-4 px-4 text-center rounded-sm ${getCellColorClass(result.components.air)}`}>
                          {result.components.air}
                        </td>
                        <td className="py-4 px-4 text-right text-slate-700 whitespace-nowrap font-medium">
                          {result.facts.destination_temp_c} °C{" "}
                          <span className="text-xs text-slate-500">
                            ({result.facts.temperature_change_c > 0 ? "+" : ""}
                            {result.facts.temperature_change_c} °C)
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right text-slate-700 whitespace-nowrap font-medium">
                          {result.facts.destination_altitude_m.toLocaleString()} m{" "}
                          <span className="text-xs text-slate-500">
                            ({result.facts.altitude_gain_m > 0 ? "+" : ""}
                            {result.facts.altitude_gain_m.toLocaleString()} m)
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bar Chart Section */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                Risk Levels by Dimension (Recharts)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Comparative levels categorized as Low (1), Medium (2), and High (3)
              </p>
            </div>

            <div className="w-full h-80 sm:h-96">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    stroke="#64748b"
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 3.2]}
                    ticks={[1, 2, 3]}
                    tickFormatter={(val: number) => NUMERIC_TO_LABEL[val] || ""}
                    stroke="#64748b"
                    fontSize={12}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value: unknown, name: unknown) => {
                      const num = Number(value);
                      const label = NUMERIC_TO_LABEL[num] || String(value);
                      return [label, String(name)];
                    }}
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      borderColor: "#e2e8f0",
                      borderRadius: "0.5rem",
                      fontSize: "12px",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }} />
                  <Bar dataKey="Overall" fill="#0f766e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Skin" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Altitude" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Temperature" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Air" fill="#0284c7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
