import { NextResponse } from "next/server";
import modelCache from "@/lib/model_cache.json";

export async function GET() {
  return NextResponse.json({
    places: modelCache.places,
  });
}

