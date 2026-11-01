import React from "react";
import { Probabilities } from "@/lib/api";

interface ProbabilityBarProps {
  probabilities: Probabilities;
}

/**
 * 3-segment progress bar visualizing model confidence across
 * Low, Medium, and High risk classifications.
 */
export default function ProbabilityBar({ probabilities }: ProbabilityBarProps) {
  const lowPct = Math.round((probabilities.Low || 0) * 100);
  const medPct = Math.round((probabilities.Medium || 0) * 100);
  const highPct = Math.round((probabilities.High || 0) * 100);

  // Normalize so that visual widths match if rounding causes > 100% or 0%
  const lowWidth = (probabilities.Low || 0) * 100;
  const medWidth = (probabilities.Medium || 0) * 100;
  const highWidth = (probabilities.High || 0) * 100;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5 font-medium">
        <span>Model Confidence Distribution</span>
        <span className="text-slate-500">ML Random Forest</span>
      </div>

      {/* 3-segment progress bar */}
      <div
        className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden flex shadow-inner border border-slate-200"
        role="progressbar"
        aria-label="Confidence distribution"
        aria-valuenow={Math.max(lowPct, medPct, highPct)}
      >
        {lowWidth > 0 && (
          <div
            style={{ width: `${lowWidth}%` }}
            className="bg-emerald-500 transition-all duration-500 hover:opacity-90"
            title={`Low: ${(probabilities.Low * 100).toFixed(1)}%`}
          />
        )}
        {medWidth > 0 && (
          <div
            style={{ width: `${medWidth}%` }}
            className="bg-amber-400 transition-all duration-500 hover:opacity-90"
            title={`Medium: ${(probabilities.Medium * 100).toFixed(1)}%`}
          />
        )}
        {highWidth > 0 && (
          <div
            style={{ width: `${highWidth}%` }}
            className="bg-rose-500 transition-all duration-500 hover:opacity-90"
            title={`High: ${(probabilities.High * 100).toFixed(1)}%`}
          />
        )}
      </div>

      {/* Legend with percentages */}
      <div className="flex items-center justify-between text-xs mt-2 text-slate-600">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
          <span>
            Low: <strong className="text-slate-800">{(probabilities.Low * 100).toFixed(1)}%</strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
          <span>
            Medium: <strong className="text-slate-800">{(probabilities.Medium * 100).toFixed(1)}%</strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
          <span>
            High: <strong className="text-slate-800">{(probabilities.High * 100).toFixed(1)}%</strong>
          </span>
        </div>
      </div>
    </div>
  );
}

