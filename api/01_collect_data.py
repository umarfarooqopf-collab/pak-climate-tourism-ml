"""
Step 1: Collect SECONDARY data (data already collected by others).

Sources (free, no API key):
  - Open-Meteo Archive API (ERA5 reanalysis): temperature, humidity, rain, wind, radiation
  - Open-Meteo Air Quality API (CAMS): PM2.5, PM10, UV index

Run:   python 01_collect_data.py
Output: data/climate_daily.csv  (one row per place per day)

Needs internet. Takes about 2 to 5 minutes.
"""
import os
import time

import pandas as pd
import requests

# ----------------------------------------------------------------------
# Places. Altitude is approximate (metres above sea level), so you can
# correct it from official sources before the final paper.
# name: (latitude, longitude, altitude_m)
# ----------------------------------------------------------------------
LOCATIONS = {
    "Karachi":       (24.8607, 67.0011,   10),
    "Lahore":        (31.5497, 74.3436,  217),
    "Peshawar":      (34.0151, 71.5249,  331),
    "Islamabad":     (33.6844, 73.0479,  540),
    "Quetta":        (30.1798, 66.9750, 1680),
    "Murree":        (33.9070, 73.3943, 2300),
    "Skardu":        (35.2971, 75.6337, 2230),
    "Naran":         (34.9068, 73.6511, 2400),
    "Hunza":         (36.3167, 74.6500, 2450),
    "Fairy Meadows": (35.3876, 74.5753, 3300),
}

# Air quality (CAMS) data on Open-Meteo is available from mid 2022.
START_DATE = "2023-01-01"
END_DATE = "2025-12-31"

ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive"
AIR_URL = "https://air-quality-api.open-meteo.com/v1/air-quality"
TIMEZONE = "Asia/Karachi"

ARCHIVE_DAILY = [
    "temperature_2m_max",
    "temperature_2m_min",
    "temperature_2m_mean",
    "relative_humidity_2m_mean",
    "precipitation_sum",
    "wind_speed_10m_max",
    "shortwave_radiation_sum",
]
AIR_HOURLY = ["pm2_5", "pm10", "uv_index"]


def get_json(url, params, retries=4):
    """GET with simple retry, so one bad moment does not stop everything."""
    for attempt in range(1, retries + 1):
        try:
            r = requests.get(url, params=params, timeout=60)
            if r.status_code == 200:
                return r.json()
            print(f"   HTTP {r.status_code}: {r.text[:200]}")
        except requests.RequestException as e:
            print(f"   network problem: {e}")
        time.sleep(3 * attempt)
    raise RuntimeError(f"Failed after {retries} tries: {url}")


def get_weather(lat, lon):
    data = get_json(ARCHIVE_URL, {
        "latitude": lat, "longitude": lon,
        "start_date": START_DATE, "end_date": END_DATE,
        "daily": ",".join(ARCHIVE_DAILY),
        "timezone": TIMEZONE,
    })
    df = pd.DataFrame(data["daily"]).rename(columns={"time": "date"})
    return df


def get_air(lat, lon):
    """Hourly air data, requested one year at a time, then made daily."""
    parts = []
    for year in range(int(START_DATE[:4]), int(END_DATE[:4]) + 1):
        data = get_json(AIR_URL, {
            "latitude": lat, "longitude": lon,
            "start_date": f"{year}-01-01", "end_date": f"{year}-12-31",
            "hourly": ",".join(AIR_HOURLY),
            "timezone": TIMEZONE,
        })
        parts.append(pd.DataFrame(data["hourly"]))
        time.sleep(1)
    hourly = pd.concat(parts, ignore_index=True)
    hourly["date"] = pd.to_datetime(hourly["time"]).dt.strftime("%Y-%m-%d")
    daily = hourly.groupby("date").agg(
        pm25_mean=("pm2_5", "mean"),
        pm10_mean=("pm10", "mean"),
        uv_max=("uv_index", "max"),
    ).reset_index()
    return daily


def main():
    os.makedirs("data", exist_ok=True)
    frames = []
    for name, (lat, lon, alt) in LOCATIONS.items():
        print(f"Downloading {name} ...")
        weather = get_weather(lat, lon)
        air = get_air(lat, lon)
        df = weather.merge(air, on="date", how="left")
        df.insert(0, "location", name)
        df["latitude"], df["longitude"], df["altitude_m"] = lat, lon, alt
        frames.append(df)
        time.sleep(1)

    out = pd.concat(frames, ignore_index=True)
    out = out.rename(columns={
        "temperature_2m_max": "temp_max",
        "temperature_2m_min": "temp_min",
        "temperature_2m_mean": "temp_mean",
        "relative_humidity_2m_mean": "humidity_mean",
        "precipitation_sum": "precip_sum",
        "wind_speed_10m_max": "wind_max",
        "shortwave_radiation_sum": "radiation_sum",
    })
    data_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
    os.makedirs(data_dir, exist_ok=True)
    out_path = os.path.join(data_dir, "climate_daily.csv")
    out.to_csv(out_path, index=False)
    print(f"\nSaved {out_path}  ({len(out)} rows, {out['location'].nunique()} places)")
    print(out.groupby("location")[["temp_mean", "humidity_mean", "uv_max", "pm25_mean"]].mean().round(1))


if __name__ == "__main__":
    main()
