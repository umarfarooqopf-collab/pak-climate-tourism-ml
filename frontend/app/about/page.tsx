import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Methodology & Research | Climate and Tourism in Pakistan",
  description:
    "Scientific methodology, data sources, WHO risk threshold rules, and ML model performance metrics for climate-related tourist health risk prediction.",
};

const LOCATIONS = [
  { name: "Fairy Meadows", type: "Alpine Wilderness", altitude: "3,300 m", highlight: "Extreme UV, Altitude Hypoxia" },
  { name: "Hunza", type: "Northern Mountain Valley", altitude: "2,450 m", highlight: "Rapid elevation gain, dry air" },
  { name: "Skardu", type: "High-Altitude Basin", altitude: "2,230 m", highlight: "Cold winters, intense radiation" },
  { name: "Murree", type: "Sub-Himalayan Hill Station", altitude: "2,291 m", highlight: "Rapid ascent from lowlands" },
  { name: "Naran", type: "Upper Kaghan Valley", altitude: "2,409 m", highlight: "Seasonal thermal transition" },
  { name: "Quetta", type: "Western High Plateau", altitude: "1,680 m", highlight: "Arid continental climate" },
  { name: "Islamabad", type: "Potohar Foothills", altitude: "540 m", highlight: "Intermediate transit zone" },
  { name: "Peshawar", type: "Khyber Basin", altitude: "360 m", highlight: "Hot summers, moderate elevation" },
  { name: "Lahore", type: "Indus Alluvial Plains", altitude: "217 m", highlight: "Seasonal smog & heat stress" },
  { name: "Karachi", type: "Arabian Sea Coast", altitude: "10 m", highlight: "High coastal humidity, heat index" },
];

const MODEL_RESULTS = [
  {
    model: "Logistic Regression",
    f1: "0.4700",
    accuracy: "62.4%",
    safety: "Struggled with complex non-linear threshold interactions",
    badge: "Baseline",
    badgeColor: "bg-slate-100 text-slate-700",
  },
  {
    model: "Decision Tree",
    f1: "0.9680",
    accuracy: "96.8%",
    safety: "Accurate boundary capture; sensitive to variance",
    badge: "Strong",
    badgeColor: "bg-teal-100 text-teal-800",
  },
  {
    model: "Random Forest (Selected)",
    f1: "0.9655",
    accuracy: "97.0%",
    safety: "Never predicted High risk as Low risk (0 critical false negatives)",
    badge: "Optimal & Deployed",
    badgeColor: "bg-emerald-100 text-emerald-800 font-bold",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
      {/* Title & Introduction */}
      <div className="text-center mb-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-100 text-teal-800 mb-3">
          Research Methodology & Paper Context
        </span>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
          Methodology & Machine Learning Framework
        </h1>
        <p className="mt-3 text-slate-600 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
          Predicting climate-related tourist health vulnerability across distinct geographical
          zones in Pakistan using Open-Meteo reanalysis and ensemble machine learning.
        </p>
      </div>

      <div className="space-y-8">
        {/* 1. Problem Statement */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
            <span className="w-2 h-5 rounded-full bg-teal-600 inline-block" />
            1. Problem Statement & Research Objective
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Pakistan possesses one of the world&apos;s most ecologically varied landscapes, spanning from the
            sea-level tropical coast of Karachi to the Karakoram high-altitude plateaus above 3,000 meters.
            Domestic and international tourists frequently travel across these diverse zones within hours.
          </p>
          <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
            Rapid environmental transitions subject tourists to acute health stressors: acute altitude sickness
            (hypoxia), intense ultraviolet radiation in thin atmospheres, dramatic temperature differentials (up to 25°C swings),
            and fluctuating particulate matter (PM2.5) exposure. This research establishes an automated, data-driven
            predictive system to assess trip-specific health risks and recommend proactive preventative measures.
          </p>
        </section>

        {/* 2. Secondary Data Sources */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
            <span className="w-2 h-5 rounded-full bg-teal-600 inline-block" />
            2. Secondary Data Sources
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed mb-4">
            The system utilizes 3-year historical climate records (2023–2025) obtained from high-resolution global reanalysis models:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h3 className="font-semibold text-slate-800 text-sm mb-1">
                Open-Meteo ERA5 Reanalysis
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Provides comprehensive surface meteorology: daily maximum, minimum, and mean temperatures (°C),
                relative humidity (%), maximum wind speeds, precipitation totals (mm), and elevation topography (m).
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h3 className="font-semibold text-slate-800 text-sm mb-1">
                Copernicus Atmosphere Service (CAMS)
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Supplies atmospheric composition and radiation measurements: daily peak Ultraviolet Index (UV max)
                and ambient fine particulate matter concentrations (PM2.5 and PM10 in µg/m³).
              </p>
            </div>
          </div>
        </section>

        {/* 3. The 10 Target Locations */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
            <span className="w-2 h-5 rounded-full bg-teal-600 inline-block" />
            3. Monitored Geographic Locations
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed mb-4">
            Ten diverse destinations were selected to encompass the full spectrum of Pakistan&apos;s climate zones:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LOCATIONS.map((loc) => (
              <div
                key={loc.name}
                className="p-3 rounded-lg border border-slate-100 bg-slate-50/70 flex items-start justify-between"
              >
                <div>
                  <div className="font-semibold text-slate-800 text-sm">{loc.name}</div>
                  <div className="text-xs text-slate-500">{loc.type}</div>
                  <div className="text-[11px] text-teal-700 font-medium mt-1">{loc.highlight}</div>
                </div>
                <span className="text-xs font-mono font-medium bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-600">
                  {loc.altitude}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 4. WHO-Style Risk Rules */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
            <span className="w-2 h-5 rounded-full bg-teal-600 inline-block" />
            4. Ground-Truth Risk Labeling (WHO-Standard Guidelines)
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed mb-4">
            Component risk labels are derived from established World Health Organization (WHO) and environmental medicine criteria:
          </p>
          <div className="space-y-3 text-xs sm:text-sm text-slate-700">
            <div className="p-3.5 rounded-lg bg-teal-50/60 border border-teal-100">
              <strong className="text-teal-900 block mb-1">Skin Health & UV Exposure:</strong>
              Classified using peak UV index: Low (&lt; 3), Medium (3–8), High (≥ 8). In addition, if relative humidity drops below 30% and UV is Moderate, dryness escalates the skin risk category to compensate for barrier dehydration.
            </div>
            <div className="p-3.5 rounded-lg bg-teal-50/60 border border-teal-100">
              <strong className="text-teal-900 block mb-1">Altitude Sickness (Hypoxia):</strong>
              High risk is assigned when destination altitude exceeds 2,500 m and altitude gain from origin exceeds 1,000 m. Medium risk occurs if destination &gt; 1,500 m with &gt; 500 m gain; otherwise Low.
            </div>
            <div className="p-3.5 rounded-lg bg-teal-50/60 border border-teal-100">
              <strong className="text-teal-900 block mb-1">Thermal Stress & Climate Shock:</strong>
              Accounts for rapid temperature shock (change &lt; 8°C Low, 8–15°C Medium, ≥ 15°C High) and absolute destination thermal extremes (maximum temperature ≥ 40°C or minimum temperature &lt; 0°C → High; maximum temperature ≥ 35°C or minimum temperature &lt; 5°C → Medium). The dimension is taken as the maximum of shock and stress.
            </div>
            <div className="p-3.5 rounded-lg bg-teal-50/60 border border-teal-100">
              <strong className="text-teal-900 block mb-1">Air Quality (PM2.5):</strong>
              WHO guideline thresholds: Low (&lt; 15 µg/m³), Medium (15–55 µg/m³), High (&gt; 55 µg/m³).
            </div>
          </div>

          <div className="mt-4 p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 leading-relaxed">
            <strong>Methodological Note on Classification Accuracy:</strong> Because ground-truth risk classifications
            are generated systematically using established physiological thresholds, machine learning models are tasked with learning
            and generalizing these multi-dimensional boundary rules. Consequently, high classification accuracy is expected and reflects
            faithful reproduction of the clinical decision thresholds.
          </div>
        </section>

        {/* 5. Machine Learning Models & Results Table */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
            <span className="w-2 h-5 rounded-full bg-teal-600 inline-block" />
            5. Machine Learning Models & Evaluation Results
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed mb-4">
            Three distinct classifier architectures were evaluated on multi-class overall trip risk:
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs font-semibold uppercase">
                  <th className="py-3 px-4">Model Architecture</th>
                  <th className="py-3 px-4">Overall F1-Score</th>
                  <th className="py-3 px-4">Overall Accuracy</th>
                  <th className="py-3 px-4">Safety Performance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {MODEL_RESULTS.map((row) => (
                  <tr key={row.model} className="hover:bg-slate-50/50">
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      <div>{row.model}</div>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[11px] ${row.badgeColor}`}>
                        {row.badge}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-medium text-slate-700">
                      {row.f1}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-medium text-slate-700">
                      {row.accuracy}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 text-xs leading-normal">
                      {row.safety}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 leading-relaxed">
            <strong className="block mb-0.5">Clinical Safety Validation:</strong>
            The Random Forest ensemble classifier achieved an overall accuracy of <strong>0.97 (97%)</strong> and an
            overall risk F1-score of <strong>0.9655</strong> (Logistic Regression: 0.47, Decision Tree: 0.968). Crucially for traveler safety, the confusion matrix confirmed that the model
            <strong> never predicted a High-risk scenario as Low-risk (zero critical false negatives)</strong>, ensuring tourists
            are never given dangerously false reassurance.
          </div>
        </section>

        {/* 6. Limitations */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
            <span className="w-2 h-5 rounded-full bg-teal-600 inline-block" />
            6. Limitations & Future Work
          </h2>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-600 list-disc pl-5 leading-relaxed">
            <li>
              <strong>Climatological Averages:</strong> Predictions currently rely on monthly multi-year mean profiles rather than real-time synoptic weather forecasts. Day-to-day weather spikes (e.g., flash storms or unseasonal cold fronts) may vary.
            </li>
            <li>
              <strong>Individual Physiological Susceptibility:</strong> The model evaluates baseline environmental risk. Individual factors such as pre-existing chronic conditions (asthma, hypertension), age, and personal acclimatization rate are not currently factored into the input features.
            </li>
            <li>
              <strong>Geographic Resolution:</strong> Mountain microclimates can differ within several kilometers of a weather station. Continued spatial refinement with localized sensors will further enhance precision.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
