"use client";

import React, { useEffect, useState } from "react";
import {
  getPlaces,
  predict,
  PredictionResult,
  MONTH_NAMES,
} from "@/lib/api";
import RiskBadge from "@/components/RiskBadge";
import ProbabilityBar from "@/components/ProbabilityBar";
import RiskCard from "@/components/RiskCard";
import FactsCard from "@/components/FactsCard";
import AdviceCard from "@/components/AdviceCard";

const DEFAULT_PLACES = [
  "Fairy Meadows",
  "Hunza",
  "Islamabad",
  "Karachi",
  "Lahore",
  "Murree",
  "Naran",
  "Peshawar",
  "Quetta",
  "Skardu",
];

export default function PlannerPage() {
  const [places, setPlaces] = useState<string[]>(DEFAULT_PLACES);

  // Form states
  const [origin, setOrigin] = useState<string>("Peshawar");
  const [destination, setDestination] = useState<string>("Hunza");
  const [month, setMonth] = useState<number>(7);

  // Submission & Prediction states
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);

  // Last submitted query to display in results card
  const [lastSubmitted, setLastSubmitted] = useState<{
    origin: string;
    destination: string;
    month: number;
  } | null>(null);

  // Fetch available places on component mount
  useEffect(() => {
    let isMounted = true;
    async function loadPlaces() {
      // Set default month to current month on the client
      const currentMonth = new Date().getMonth() + 1;
      try {
        const fetchedPlaces = await getPlaces();
        if (isMounted && fetchedPlaces && fetchedPlaces.length > 0) {
          setPlaces(fetchedPlaces);
          setOrigin((prev) =>
            fetchedPlaces.includes(prev) ? prev : fetchedPlaces[0]
          );
          setDestination((prev) =>
            fetchedPlaces.includes(prev)
              ? prev
              : (fetchedPlaces[1] ?? fetchedPlaces[0])
          );
          setMonth(currentMonth);
        }
      } catch (err: unknown) {
        // Keep default places if API connection fails initially
        console.warn("Could not load places from API:", err);
        if (isMounted) {
          setMonth(currentMonth);
        }
      }
    }

    loadPlaces();
    return () => {
      isMounted = false;
    };
  }, []);

  // Validation: Origin and destination cannot be identical
  const validationError =
    origin === destination
      ? "Origin and destination cannot be the same place. Please choose two different locations."
      : null;

  async function handleCheckRisk(e: React.FormEvent) {
    e.preventDefault();

    if (origin === destination) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await predict({
        origin,
        destination,
        month,
      });
      setResult(response);
      setLastSubmitted({ origin, destination, month });
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
      {/* Page Header */}
      <div className="text-center mb-8 sm:mb-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-100 text-teal-800 mb-3">
          <span className="w-2 h-2 rounded-full bg-teal-600 animate-pulse" />
          Master&apos;s Research Project
        </span>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
          Climate and Tourism in Pakistan
        </h1>
        <p className="mt-3 text-slate-600 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
          An ML-based tool predicting climate-related health risks
          (skin, altitude, thermal stress, and air quality) for domestic and international tourists.
        </p>
      </div>

      {/* Trip Planner Form Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 mb-8 transition-shadow">
        <form onSubmit={handleCheckRisk} noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {/* Travelling From (Origin) */}
            <div>
              <label
                htmlFor="origin-select"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Travelling From
              </label>
              <div className="relative">
                <select
                  id="origin-select"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  disabled={loading}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-medium focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white transition-all text-sm appearance-none cursor-pointer disabled:opacity-50"
                >
                  {places.map((place) => (
                    <option key={`origin-${place}`} value={place}>
                      {place}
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

            {/* Travelling To (Destination) */}
            <div>
              <label
                htmlFor="destination-select"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Travelling To
              </label>
              <div className="relative">
                <select
                  id="destination-select"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  disabled={loading}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-medium focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white transition-all text-sm appearance-none cursor-pointer disabled:opacity-50"
                >
                  {places.map((place) => (
                    <option key={`dest-${place}`} value={place}>
                      {place}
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

            {/* Month of Travel */}
            <div>
              <label
                htmlFor="month-select"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Month of Travel
              </label>
              <div className="relative">
                <select
                  id="month-select"
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  disabled={loading}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-800 font-medium focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white transition-all text-sm appearance-none cursor-pointer disabled:opacity-50"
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
          </div>

          {/* Validation Warning when From = To */}
          {validationError && (
            <div
              className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-2"
              role="alert"
            >
              <svg
                width="20"
                height="20"
                className="w-5 h-5 text-amber-600 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span>{validationError}</span>
            </div>
          )}

          {/* Submit Button */}
          <div className="mt-6">
            <button
              type="submit"
              disabled={loading || Boolean(validationError)}
              className="w-full py-3.5 px-6 rounded-xl font-semibold text-white bg-teal-600 hover:bg-teal-700 active:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow flex items-center justify-center gap-2 text-base cursor-pointer"
            >
              {loading ? (
                <>
                  <svg
                    width="20"
                    height="20"
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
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
                  <span>Evaluating Risk Factors...</span>
                </>
              ) : (
                <>
                  <svg
                    width="20"
                    height="20"
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>Check my risk</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Error notification banner */}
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
          <div className="flex-1">
            <h3 className="font-semibold text-rose-900">Prediction Error</h3>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Prediction Results Section */}
      {result && lastSubmitted && (
        <div className="space-y-6 animate-fadeIn">
          {/* Card A: Big Overall Risk Badge & Model Confidence */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
              <div>
                <span className="text-xs uppercase font-semibold text-slate-500 tracking-wider">
                  Predicted Trip Evaluation
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                  Trip to {lastSubmitted.destination} in{" "}
                  {MONTH_NAMES[lastSubmitted.month - 1]}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Departing from {lastSubmitted.origin}
                </p>
              </div>

              {/* Big Overall Risk Badge */}
              <div className="self-start sm:self-auto">
                <RiskBadge level={result.overall.level} size="lg" showIcon />
              </div>
            </div>

            {/* Model Confidence Progress Bar */}
            <div className="pt-6">
              <ProbabilityBar probabilities={result.overall.probabilities} />
            </div>
          </div>

          {/* Card B: Four Component Cards (Skin, Altitude, Temperature, Air) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <RiskCard
              type="skin"
              level={result.components.skin}
              customDescription="UV index & skin protection"
            />
            <RiskCard
              type="altitude"
              level={result.components.altitude}
              customDescription="Elevation gain & hypoxia"
            />
            <RiskCard
              type="temperature"
              level={result.components.temperature}
              customDescription="Temperature shift & shock"
            />
            <RiskCard
              type="air"
              level={result.components.air}
              customDescription="PM2.5 particulate matter"
            />
          </div>

          {/* Card C: Climate at Destination */}
          <FactsCard
            facts={result.facts}
            origin={lastSubmitted.origin}
            destination={lastSubmitted.destination}
            monthName={MONTH_NAMES[lastSubmitted.month - 1]}
          />

          {/* Card D: What You Should Do (Advice Checklist) */}
          <AdviceCard advice={result.advice} />

          {/* Card E: Disclaimer */}
          <div className="bg-slate-100/80 rounded-xl p-4 text-center border border-slate-200">
            <p className="text-xs text-slate-600 leading-relaxed">
              <span className="font-semibold text-slate-700">Medical Disclaimer:</span>{" "}
              General guidance only, not medical advice. Based on average climate data (Open-Meteo, 2023-2025).
              Consult a healthcare provider before travelling if you have pre-existing cardiovascular, respiratory, or dermatological conditions.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
