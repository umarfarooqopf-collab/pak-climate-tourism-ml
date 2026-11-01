"use client";

import React, { useState } from "react";

interface AdviceCardProps {
  advice: string[];
}

/**
 * Checklist card presenting actionable health guidance generated for the tourist.
 * Users can interactively check off items as they pack or prepare.
 */
export default function AdviceCard({ advice }: AdviceCardProps) {
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  const toggleCheck = (index: number) => {
    setCheckedItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-xs">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <svg
              width="20"
              height="20"
              className="w-5 h-5 text-teal-600 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
            What You Should Do
          </h2>
          <p className="text-sm text-slate-500">
            Actionable health recommendations and preparation checklist
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-100">
          {Object.values(checkedItems).filter(Boolean).length}/{advice.length} Done
        </span>
      </div>

      <ul className="space-y-3" role="list">
        {advice.map((item, index) => {
          const isDone = Boolean(checkedItems[index]);
          return (
            <li
              key={index}
              onClick={() => toggleCheck(index)}
              className={`p-3.5 rounded-lg border transition-all cursor-pointer flex items-start gap-3 ${
                isDone
                  ? "bg-slate-50/70 border-slate-200 text-slate-400"
                  : "bg-teal-50/30 border-teal-100/80 text-slate-700 hover:border-teal-200"
              }`}
            >
              <input
                type="checkbox"
                id={`advice-${index}`}
                checked={isDone}
                onChange={() => toggleCheck(index)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
                aria-label={item}
              />
              <label
                htmlFor={`advice-${index}`}
                className={`text-sm leading-relaxed cursor-pointer select-none flex-1 ${
                  isDone ? "line-through text-slate-400" : "text-slate-700 font-medium"
                }`}
              >
                {item}
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

