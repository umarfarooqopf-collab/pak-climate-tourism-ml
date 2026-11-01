"""
Step 2: Make risk labels (from rules), train ML models, evaluate.

Run:   python 02_label_and_train.py
Needs: data/climate_daily.csv  (from 01_collect_data.py)

Outputs (folder results/):
  model_scores.csv          accuracy and F1 of every model for every risk type
  confusion_matrix.png      Random Forest, overall risk
  feature_importance.png    which climate factors matter most
  random_forest_overall.joblib   saved model for the web interface
"""
import os
from pathlib import Path

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (ConfusionMatrixDisplay, accuracy_score,
                             classification_report, f1_score)
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

LEVELS = ["Low", "Medium", "High"]

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "climate_daily.csv"
RESULTS_DIR = BASE_DIR / "results"
RESULTS_DIR.mkdir(parents=True, exist_ok=True)

# ----------------------------------------------------------------------
# 1. Build tourist trips: every (origin, destination) pair, same date
# ----------------------------------------------------------------------
df = pd.read_csv(DATA_PATH, parse_dates=["date"])
df = df.dropna().reset_index(drop=True)

pairs = df.merge(df, on="date", suffixes=("_dest", "_orig"))
pairs = pairs[pairs["location_dest"] != pairs["location_orig"]].copy()

pairs["alt_gain"] = pairs["altitude_m_dest"] - pairs["altitude_m_orig"]
pairs["temp_change"] = pairs["temp_mean_dest"] - pairs["temp_mean_orig"]
pairs["humidity_change"] = pairs["humidity_mean_dest"] - pairs["humidity_mean_orig"]
pairs["uv_change"] = pairs["uv_max_dest"] - pairs["uv_max_orig"]
pairs["pm25_change"] = pairs["pm25_mean_dest"] - pairs["pm25_mean_orig"]
pairs["month"] = pairs["date"].dt.month

# ----------------------------------------------------------------------
# 2. Risk labels from RULES (0 = Low, 1 = Medium, 2 = High)
#    Thresholds follow WHO / common guidelines. Change them here and cite
#    your sources in the paper.
# ----------------------------------------------------------------------
def band(series, low_edge, high_edge):
    """<low_edge -> 0, low_edge..<high_edge -> 1, >=high_edge -> 2"""
    return pd.cut(series, [-np.inf, low_edge, high_edge, np.inf],
                  labels=[0, 1, 2], right=False).astype(int)

# Skin risk: WHO UV index (3-7 moderate/high, 8+ very high/extreme).
# Dry air (humidity under 30 %) raises it by one level.
skin = band(pairs["uv_max_dest"], 3, 8)
skin = np.where((pairs["humidity_mean_dest"] < 30) & (skin < 2), skin + 1, skin)
pairs["skin_risk"] = skin

# Altitude risk: altitude sickness mostly above 2,500 m, worse when
# going up fast (large altitude gain).
pairs["altitude_risk"] = np.select(
    [(pairs["altitude_m_dest"] > 2500) & (pairs["alt_gain"] > 1000),
     (pairs["altitude_m_dest"] > 1500) & (pairs["alt_gain"] > 500)],
    [2, 1], default=0)

# Temperature risk: big change from home + heat / cold extremes at destination.
shock = band(pairs["temp_change"].abs(), 8, 15)
stress = np.select(
    [(pairs["temp_max_dest"] >= 40) | (pairs["temp_min_dest"] < 0),
     (pairs["temp_max_dest"] >= 35) | (pairs["temp_min_dest"] < 5)],
    [2, 1], default=0)
pairs["temp_risk"] = np.maximum(shock, stress)

# Air risk: PM2.5 daily mean (WHO 24h guideline = 15 ug/m3).
pairs["air_risk"] = band(pairs["pm25_mean_dest"], 15, 55)

# Overall: add the four scores (0 to 8).
points = pairs[["skin_risk", "altitude_risk", "temp_risk", "air_risk"]].sum(axis=1)
pairs["overall_risk"] = band(points, 3, 5)

TARGETS = ["skin_risk", "altitude_risk", "temp_risk", "air_risk", "overall_risk"]
for t in TARGETS:
    pairs[t] = pairs[t].astype(int)

print("Label balance (how many rows per level):")
print(pairs[TARGETS].apply(lambda s: s.value_counts().sort_index()).fillna(0).astype(int)
      .rename(index=dict(enumerate(LEVELS))))

# ----------------------------------------------------------------------
# 3. Features and a fair split: train on EARLIER dates, test on LATER dates
# ----------------------------------------------------------------------
FEATURES = [
    "temp_max_dest", "temp_min_dest", "temp_mean_dest", "humidity_mean_dest",
    "wind_max_dest", "precip_sum_dest", "uv_max_dest", "pm25_mean_dest",
    "pm10_mean_dest", "altitude_m_dest", "altitude_m_orig",
    "alt_gain", "temp_change", "humidity_change", "uv_change", "pm25_change",
    "month",
]

pairs = pairs.sort_values("date")
cutoff = pairs["date"].quantile(0.8)
train = pairs[pairs["date"] <= cutoff]
test = pairs[pairs["date"] > cutoff]
print(f"\nTrain rows: {len(train)} (until {cutoff.date()})   Test rows: {len(test)}")

X_train, X_test = train[FEATURES], test[FEATURES]

MODELS = {
    "Logistic Regression": make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000)),
    "Decision Tree": DecisionTreeClassifier(max_depth=8, class_weight="balanced", random_state=42),
    "Random Forest": RandomForestClassifier(n_estimators=200, max_depth=12, class_weight="balanced",
                                            n_jobs=-1, random_state=42),
}

# ----------------------------------------------------------------------
# 4. Train every model for every risk type
# ----------------------------------------------------------------------
os.makedirs("results", exist_ok=True)
rows = []
fitted = {}
for target in TARGETS:
    y_train, y_test = train[target], test[target]
    for name, model in MODELS.items():
        model.fit(X_train, y_train)
        pred = model.predict(X_test)
        rows.append({
            "risk_type": target,
            "model": name,
            "accuracy": round(accuracy_score(y_test, pred), 4),
            "f1_macro": round(f1_score(y_test, pred, average="macro"), 4),
        })
        fitted[(target, name)] = (model, pred)

scores = pd.DataFrame(rows)
scores.to_csv(RESULTS_DIR / "model_scores.csv", index=False)
print("\nModel comparison:")
print(scores.pivot(index="risk_type", columns="model", values="f1_macro"))

# ----------------------------------------------------------------------
# 5. Detailed results for the main model: Random Forest, overall risk
# ----------------------------------------------------------------------
rf, rf_pred = fitted[("overall_risk", "Random Forest")]
y_test = test["overall_risk"]
present = sorted(set(y_test) | set(rf_pred))
print("\nRandom Forest, overall risk:")
print(classification_report(y_test, rf_pred, labels=present,
                            target_names=[LEVELS[i] for i in present], zero_division=0))

fig, ax = plt.subplots(figsize=(5, 4))
ConfusionMatrixDisplay.from_predictions(
    y_test, rf_pred, labels=present, display_labels=[LEVELS[i] for i in present],
    cmap="Blues", ax=ax)
ax.set_title("Random Forest: overall risk")
fig.tight_layout()
fig.savefig(RESULTS_DIR / "confusion_matrix.png", dpi=200)

imp = pd.Series(rf.feature_importances_, index=FEATURES).sort_values()
fig, ax = plt.subplots(figsize=(6, 5))
imp.plot.barh(ax=ax, color="#2a6f97")
ax.set_title("Which factors matter most (Random Forest, overall risk)")
ax.set_xlabel("Importance")
fig.tight_layout()
fig.savefig(RESULTS_DIR / "feature_importance.png", dpi=200)

joblib.dump({"model": rf, "features": FEATURES, "levels": LEVELS},
            RESULTS_DIR / "random_forest_overall.joblib")
print(f"Saved everything in {RESULTS_DIR} folder.")
