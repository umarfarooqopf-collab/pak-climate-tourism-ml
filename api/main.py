"""
Climate and Tourism Risk Prediction - FastAPI Backend

Replaces api.py for production readiness and Vercel/Render deployment.

Local execution:
    cd api
    pip install -r requirements.txt
    uvicorn main:app --reload --port 8000

Documentation:
    Interactive Swagger docs at http://localhost:8000/docs
"""
from pathlib import Path
import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "results" / "random_forest_overall.joblib"
DATA_PATH = BASE_DIR / "data" / "climate_daily.csv"

# ----------------------------------------------------------------------
# Load model and climate data
# ----------------------------------------------------------------------
if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Model file not found at {MODEL_PATH}. Run 02_label_and_train.py first.")

if not DATA_PATH.exists():
    raise FileNotFoundError(f"Dataset not found at {DATA_PATH}. Run 01_collect_data.py first.")

bundle = joblib.load(MODEL_PATH)
MODEL, FEATURES, LEVELS = bundle["model"], bundle["features"], bundle["levels"]

raw = pd.read_csv(DATA_PATH, parse_dates=["date"]).dropna()
raw["month"] = raw["date"].dt.month

# Typical climate of every place for every month (average of 3 years)
COLS = [
    "temp_max", "temp_min", "temp_mean", "humidity_mean", "wind_max",
    "precip_sum", "uv_max", "pm25_mean", "pm10_mean", "altitude_m"
]
PROFILE = raw.groupby(["location", "month"])[COLS].mean()
PLACES = sorted(raw["location"].unique())

app = FastAPI(
    title="Climate and Tourism Risk API",
    description="API for predicting climate health risks for travelers across destinations in Pakistan.",
    version="1.0.0"
)

# Allow requests from local Next.js dev server, Vercel deployments, or custom domains
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Trip(BaseModel):
    origin: str
    destination: str
    month: int  # 1 to 12


# ----------------------------------------------------------------------
# Same thresholds as 02_label_and_train.py (used to explain each risk type)
# ----------------------------------------------------------------------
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
        2: "High altitude reached quickly. Go up slowly, rest on day one, drink plenty of water, "
           "and go down if you get headache, nausea or dizziness.",
    },
    "temperature": {
        1: "The temperature differs from home. Pack suitable clothes and layer up.",
        2: "Big or extreme temperature difference. Carry warm (or light) clothing, protect "
           "yourself from heat or cold, and allow time to adjust.",
    },
    "air": {
        1: "Air quality is moderate. People with asthma or allergies should carry their medicine.",
        2: "Air pollution is high. Consider a mask, and limit outdoor exercise.",
    },
}


@app.get("/")
def root():
    return {
        "message": "Climate and Tourism Risk API is running.",
        "docs": "/docs",
        "endpoints": ["/places", "/predict", "/health"]
    }


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/places")
def places():
    return {"places": PLACES}


@app.post("/predict")
def predict(trip: Trip):
    if trip.origin == trip.destination:
        raise HTTPException(400, "Origin and destination must be different.")
    if not 1 <= trip.month <= 12:
        raise HTTPException(400, "Month must be between 1 and 12.")
    try:
        o = PROFILE.loc[(trip.origin, trip.month)]
        d = PROFILE.loc[(trip.destination, trip.month)]
    except KeyError:
        raise HTTPException(404, "Place or month not found in the data.")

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
        "month": trip.month,
    }
    X = pd.DataFrame([row])[FEATURES]
    level = int(MODEL.predict(X)[0])
    probs = MODEL.predict_proba(X)[0]
    probabilities = {LEVELS[int(c)]: round(float(p), 3) for c, p in zip(MODEL.classes_, probs)}

    comps = component_levels(o, d, alt_gain, temp_change)
    advice = [ADVICE[k][v] for k, v in comps.items() if v > 0]
    if not advice:
        advice = ["Conditions are similar to home. Normal travel precautions are enough."]

    return {
        "overall": {"level": LEVELS[level], "probabilities": probabilities},
        "components": {k: LEVELS[v] for k, v in comps.items()},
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

