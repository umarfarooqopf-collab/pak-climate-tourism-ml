import React from "react";
import { RiskLevel } from "@/lib/api";

interface RiskBadgeProps {
  level: RiskLevel | string;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
}

/**
 * Visual badge for displaying Low, Medium, or High risk levels
 * with accessible color contrasts and status icons.
 */
export default function RiskBadge({
  level,
  size = "md",
  showIcon = false,
}: RiskBadgeProps) {
  const normalizedLevel = (level || "Low") as RiskLevel;

  const styleMap: Record<
    RiskLevel,
    { bg: string; text: string; border: string; icon: string }
  > = {
    Low: {
      bg: "bg-emerald-50",
      text: "text-emerald-800",
      border: "border-emerald-200",
      icon: "✓",
    },
    Medium: {
      bg: "bg-amber-50",
      text: "text-amber-800",
      border: "border-amber-200",
      icon: "⚠",
    },
    High: {
      bg: "bg-rose-50",
      text: "text-rose-800",
      border: "border-rose-200",
      icon: "✕",
    },
  };

  const currentStyle = styleMap[normalizedLevel] || styleMap.Low;

  const sizeStyles = {
    sm: "text-xs px-2.5 py-0.5",
    md: "text-sm px-3.5 py-1",
    lg: "text-base md:text-lg px-5 py-2 font-bold tracking-wide shadow-xs",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full border ${currentStyle.bg} ${currentStyle.text} ${currentStyle.border} ${sizeStyles[size]}`}
      role="status"
      aria-label={`Risk level: ${normalizedLevel}`}
    >
      {showIcon && (
        <span aria-hidden="true" className="font-mono text-xs">
          {currentStyle.icon}
        </span>
      )}
      {normalizedLevel} Risk
    </span>
  );
}

