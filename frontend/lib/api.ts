/**
 * API client and TypeScript definitions for the Climate and Tourism Risk Prediction model.
 * 
 * Communicates with the FastAPI backend (running by default at http://localhost:8000).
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

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const FALLBACK_ERROR_MSG =
  "Cannot reach the API. Please start the Python server on port 8000.";

/**
 * Fetch the list of available tourist and origin destinations from the API.
 */
export async function getPlaces(): Promise<string[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/places`, {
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
        // use default statusText
      }
      throw new Error(detail);
    }

    const data: PlacesResponse = await res.json();
    return data.places;
  } catch (error: unknown) {
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new Error(FALLBACK_ERROR_MSG);
    }
    if (error instanceof Error) {
      // If it failed to connect at all (e.g. Failed to fetch or ECONNREFUSED)
      if (
        error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError") ||
        error.message.includes("ECONNREFUSED")
      ) {
        throw new Error(FALLBACK_ERROR_MSG);
      }
      throw error;
    }
    throw new Error(FALLBACK_ERROR_MSG);
  }
}

/**
 * Request ML health risk prediction for a specific origin, destination, and month.
 */
export async function predict(trip: TripRequest): Promise<PredictionResult> {
  try {
    const res = await fetch(`${API_BASE_URL}/predict`, {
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
        // use fallback detail
      }
      throw new Error(detail);
    }

    const data: PredictionResult = await res.json();
    return data;
  } catch (error: unknown) {
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new Error(FALLBACK_ERROR_MSG);
    }
    if (error instanceof Error) {
      if (
        error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError") ||
        error.message.includes("ECONNREFUSED")
      ) {
        throw new Error(FALLBACK_ERROR_MSG);
      }
      throw error;
    }
    throw new Error(FALLBACK_ERROR_MSG);
  }
}

