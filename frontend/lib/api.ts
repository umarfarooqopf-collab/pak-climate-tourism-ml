/**
 * API client and TypeScript definitions for the Climate and Tourism Risk Prediction model.
 * 
 * Supports both:
 * 1. Built-in Next.js Serverless API routes (/api/places and /api/predict) for instant zero-config Vercel deployment.
 * 2. External Python FastAPI server when NEXT_PUBLIC_API_URL is configured.
 */

export type RiskLevel = "Low" | "Medium" | "High";

export interface Probabilities {
  Low: number;
  Medium: number;
  High: number;
}

export interface OverallRisk {
  level: RiskLevel;
  probabilities: Probabilities;
}

export interface RiskComponents {
  skin: RiskLevel;
  altitude: RiskLevel;
  temperature: RiskLevel;
  air: RiskLevel;
}

export interface TripFacts {
  temperature_change_c: number;
  altitude_gain_m: number;
  destination_temp_c: number;
  destination_uv: number;
  destination_humidity_pct: number;
  destination_pm25: number;
  destination_altitude_m: number;
}

export interface PredictionResult {
  overall: OverallRisk;
  components: RiskComponents;
  facts: TripFacts;
  advice: string[];
}

export interface TripRequest {
  origin: string;
  destination: string;
  month: number; // 1 to 12
}

export interface PlacesResponse {
  places: string[];
}

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL?.trim();
const API_BASE_URL = RAW_API_URL ? RAW_API_URL.replace(/\/+$/, "") : "";

async function fetchFromApi(endpoint: string, options?: RequestInit): Promise<Response> {
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

  // If an external backend is configured (e.g. Render / Railway)
  if (API_BASE_URL && !API_BASE_URL.includes("localhost")) {
    try {
      const res = await fetch(`${API_BASE_URL}${cleanEndpoint}`, options);
      if (res.ok) return res;
    } catch {
      // Fall back to built-in Next.js route
    }
  }

  // Try Next.js built-in serverless route (/api/places or /api/predict)
  try {
    const internalRes = await fetch(`/api${cleanEndpoint}`, options);
    if (internalRes.ok) return internalRes;
  } catch {
    // If running in an environment where relative fetch fails, fall back to localhost
  }

  // Local development fallback
  return fetch(`http://localhost:8000${cleanEndpoint}`, options);
}

/**
 * Fetch the list of available tourist and origin destinations.
 */
export async function getPlaces(): Promise<string[]> {
  try {
    const res = await fetchFromApi("/places", {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      let detail = `Error ${res.status}: ${res.statusText}`;
      try {
        const errorData = await res.json();
        if (errorData?.detail) detail = errorData.detail;
      } catch {
        // use default detail
      }
      throw new Error(detail);
    }

    const data: PlacesResponse = await res.json();
    return data.places;
  } catch (error: any) {
    throw new Error(error?.message || "Failed to load destinations.");
  }
}

/**
 * Request ML health risk prediction for a specific origin, destination, and month.
 */
export async function predict(trip: TripRequest): Promise<PredictionResult> {
  try {
    const res = await fetchFromApi("/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(trip),
    });

    if (!res.ok) {
      let detail = `Request failed with status ${res.status}`;
      try {
        const errorData = await res.json();
        if (errorData?.detail) detail = errorData.detail;
      } catch {
        // use default detail
      }
      throw new Error(detail);
    }

    const data: PredictionResult = await res.json();
    return data;
  } catch (error: any) {
    throw new Error(error?.message || "Failed to calculate prediction.");
  }
}
