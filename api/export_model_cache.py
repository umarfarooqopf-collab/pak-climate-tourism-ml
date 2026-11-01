import json
import os
from pathlib import Path
import pandas as pd
import joblib

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "results" / "random_forest_overall.joblib"
DATA_PATH = BASE_DIR / "data" / "climate_daily.csv"
OUTPUT_PATH = BASE_DIR.parent / "frontend" / "lib" / "model_cache.json"

bundle = joblib.load(MODEL_PATH)
model, features, levels = bundle["model"], bundle["features"], bundle["levels"]

raw = pd.read_csv(DATA_PATH, parse_dates=["date"]).dropna()
raw["month"] = raw["date"].dt.month

COLS = [
    "temp_max", "temp_min", "temp_mean", "humidity_mean", "wind_max",
    "precip_sum", "uv_max", "pm25_mean", "pm10_mean", "altitude_m"
]
profile = raw.groupby(["location", "month"])[COLS].mean()
places = sorted(raw["location"].unique())

def band(v, low, high):
    return 0 if v < low else (1 if v < high else 2)

def component_levels(o, d, alt_gain, temp_change):
    skin = band(d["uv_max"], 3, 8)
    if d["humidity_mean"] < 30 and skin < 2:
        skin += 1
    if d["altitude_m"] > 2500 and alt_gain > 1000:
        altitude = 2
    elif d["altitude_m"] > 1500 and alt_gain > 500:
        altitude = 1
    else:
        altitude = 0
    shock = band(abs(temp_change), 8, 15)
    if d["temp_max"] >= 40 or d["temp_min"] < 0:
        stress = 2
    elif d["temp_max"] >= 35 or d["temp_min"] < 5:
        stress = 1
    else:
        stress = 0
    return {
        "skin": skin,
        "altitude": altitude,
        "temperature": max(shock, stress),
        "air": band(d["pm25_mean"], 15, 55),
    }

ADVICE = {
    "skin": {
        1: "Use sunscreen (SPF 30+) and lip balm. Wear a hat.",
        2: "Strong UV or very dry air: use SPF 50+, sunglasses, a moisturiser, and cover your skin.",
    },
    "altitude": {
        1: "Moderate altitude gain. Drink water and avoid heavy effort on the first day.",
        2: "High altitude reached quickly. Go up slowly, rest on day one, drink plenty of water, and go down if you get headache, nausea or dizziness.",
    },
    "temperature": {
        1: "The temperature differs from home. Pack suitable clothes and layer up.",
        2: "Big or extreme temperature difference. Carry warm (or light) clothing, protect yourself from heat or cold, and allow time to adjust.",
    },
    "air": {
        1: "Air quality is moderate. People with asthma or allergies should carry their medicine.",
        2: "Air pollution is high. Consider a mask, and limit outdoor exercise.",
    },
}

rows = []
keys = []
meta = []

for o_name in places:
    for d_name in places:
        if o_name == d_name:
            continue
        for month in range(1, 13):
            o = profile.loc[(o_name, month)]
            d = profile.loc[(d_name, month)]
            alt_gain = d["altitude_m"] - o["altitude_m"]
            temp_change = d["temp_mean"] - o["temp_mean"]
            
            row = {
                "temp_max_dest": d["temp_max"], "temp_min_dest": d["temp_min"],
                "temp_mean_dest": d["temp_mean"], "humidity_mean_dest": d["humidity_mean"],
                "wind_max_dest": d["wind_max"], "precip_sum_dest": d["precip_sum"],
                "uv_max_dest": d["uv_max"], "pm25_mean_dest": d["pm25_mean"],
                "pm10_mean_dest": d["pm10_mean"], "altitude_m_dest": d["altitude_m"],
                "altitude_m_orig": o["altitude_m"], "alt_gain": alt_gain,
                "temp_change": temp_change,
                "humidity_change": d["humidity_mean"] - o["humidity_mean"],
                "uv_change": d["uv_max"] - o["uv_max"],
                "pm25_change": d["pm25_mean"] - o["pm25_mean"],
                "month": month,
            }
            rows.append(row)
            keys.append(f"{o_name}|{d_name}|{month}")
            meta.append((o, d, alt_gain, temp_change))

df_all = pd.DataFrame(rows)[features]
preds = model.predict(df_all)
probs_all = model.predict_proba(df_all)

predictions = {}
for i, key in enumerate(keys):
    level = int(preds[i])
    probs = probs_all[i]
    probabilities = {levels[int(c)]: round(float(p), 3) for c, p in zip(model.classes_, probs)}
    
    o, d, alt_gain, temp_change = meta[i]
    comps = component_levels(o, d, alt_gain, temp_change)
    advice = [ADVICE[k][v] for k, v in comps.items() if v > 0]
    if not advice:
        advice = ["Conditions are similar to home. Normal travel precautions are enough."]
        
    predictions[key] = {
        "overall": {"level": levels[level], "probabilities": probabilities},
        "components": {k: levels[v] for k, v in comps.items()},
        "facts": {
            "temperature_change_c": round(float(temp_change), 1),
            "altitude_gain_m": round(float(alt_gain)),
            "destination_temp_c": round(float(d["temp_mean"]), 1),
            "destination_uv": round(float(d["uv_max"]), 1),
            "destination_humidity_pct": round(float(d["humidity_mean"])),
            "destination_pm25": round(float(d["pm25_mean"]), 1),
            "destination_altitude_m": round(float(d["altitude_m"])),
        },
        "advice": advice,
    }

OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
    json.dump({"places": places, "predictions": predictions}, f)

print(f"Successfully generated cache for {len(predictions)} combinations at {OUTPUT_PATH}")

