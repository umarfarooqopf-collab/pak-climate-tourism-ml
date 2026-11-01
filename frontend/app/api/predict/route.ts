import { NextRequest, NextResponse } from "next/server";
import modelCache from "@/lib/model_cache.json";

interface CacheData {
  places: string[];
  predictions: Record<
    string,
    {
      overall: { level: string; probabilities: Record<string, number> };
      components: Record<string, string>;
      facts: Record<string, number>;
      advice: string[];
    }
  >;
}

const cache = modelCache as unknown as CacheData;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { origin, destination, month } = body;

    if (!origin || !destination || month === undefined) {
      return NextResponse.json(
        { detail: "Origin, destination, and month are required." },
        { status: 400 }
      );
    }

    if (origin === destination) {
      return NextResponse.json(
        { detail: "Origin and destination must be different." },
        { status: 400 }
      );
    }

    const m = Number(month);
    if (!Number.isInteger(m) || m < 1 || m > 12) {
      return NextResponse.json(
        { detail: "Month must be an integer between 1 and 12." },
        { status: 400 }
      );
    }

    const key = `${origin}|${destination}|${m}`;
    const result = cache.predictions[key];

    if (!result) {
      return NextResponse.json(
        { detail: "Selected place combination or month not found in model data." },
        { status: 404 }
      );
    }

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { detail: error?.message || "Failed to process prediction request." },
      { status: 500 }
    );
  }
}

