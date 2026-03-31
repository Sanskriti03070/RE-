
import pandas as pd
import numpy as np
import json
import os

from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.model_selection import GridSearchCV, RepeatedKFold
from sklearn.mixture import GaussianMixture

from xgboost import XGBRegressor
import shap

# ── 1. LOAD DATA ─────────────────────────────────────────────────
SHEET_URL = "https://docs.google.com/spreadsheets/d/1JQDtNgysbS2_j9iOMC9epSILj8QB7Xvf3WqRAbDi0Vg/export?format=csv&gid=1558707366"

LOCAL_CSV = "output/survey_cache.csv"
os.makedirs("output", exist_ok=True)

print("📥 Loading data...")
try:
    df = pd.read_csv(SHEET_URL)
    df.columns = df.columns.str.strip()
    df.to_csv(LOCAL_CSV, index=False)
    print(f"✅ Loaded {len(df)} rows")
except:
    df = pd.read_csv(LOCAL_CSV)
    df.columns = df.columns.str.strip()
    print(f"✅ Loaded cached data {len(df)} rows")

# ── 2. COLUMN SHORTCUTS ───────────────────────────────────────────
COL_WELLBEING   = "How would you rate your current mental well-being as a student?"
COL_STRESS      = "What stresses you the most right now?"
COL_PRODUCTIVE  = "How productive do you feel during a typical day? (try to be honest)"
COL_TIME        = "How well are you managing your time between studies, social life, and rest?"
COL_CAREER      = "How clear are you about your career goals?"
COL_CONFIDENT   = "How confident are you that you will achieve your desired future?"
COL_FAMILY_COM  = "How comfortable are you sharing your problems with your family?"
COL_FAMILY_UND  = "My family understands my goals and ambitions."
COL_STRENGTHS   = "How well do you understand your own strengths and weaknesses?"
COL_VALUES      = "How clear are you about your personal values?"
COL_NAME        = "Name"

# ── 3. ENCODING ──────────────────────────────────────────────────
STRENGTH_MAP = {"Not at all":1,"Slightly":2,"Moderately":3,"Well":4,"Extremely well":5}
CAREER_MAP   = {"Not clear at all":1,"Slightly Unclear":2,"Somewhat clear":3,"Clear":4,"Very clear":5}

def safe(series):
    return pd.to_numeric(series, errors="coerce").fillna(3)

df["_wellbeing"]  = safe(df[COL_WELLBEING])
df["_productive"] = safe(df[COL_PRODUCTIVE])
df["_time"]       = safe(df[COL_TIME])
df["_confident"]  = safe(df[COL_CONFIDENT])
df["_family_com"] = safe(df[COL_FAMILY_COM])
df["_family_und"] = safe(df[COL_FAMILY_UND])
df["_values"]     = safe(df[COL_VALUES])
df["_strengths"]  = df[COL_STRENGTHS].map(STRENGTH_MAP).fillna(3)
df["_career"]     = df[COL_CAREER].map(CAREER_MAP).fillna(3)

# ── 4. FEATURES ──────────────────────────────────────────────────
FEATURES = [
    "_strengths","_values","_family_com","_family_und",
    "_productive","_time","_career","_confident"
]

X = df[FEATURES]
y = df["_wellbeing"]   # 🔥 REGRESSION (better than classification)

# ── 5. PIPELINE (Scaler + PCA) ───────────────────────────────────
print("⚙️ Preprocessing...")

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

pca = PCA(n_components=5)
X_pca = pca.fit_transform(X_scaled)

# ── 6. HEAVY MODEL (XGBoost + GridSearch + Repeated CV) ─────────
print("🔥 Training XGBoost with heavy tuning...")

param_grid = {
    "n_estimators": [200, 300, 500],
    "max_depth": [3, 5, 7],
    "learning_rate": [0.01, 0.05, 0.1],
}

cv = RepeatedKFold(n_splits=5, n_repeats=2, random_state=42)

model = XGBRegressor(objective="reg:squarederror", random_state=42)

grid = GridSearchCV(
    model,
    param_grid,
    cv=cv,
    scoring="neg_mean_squared_error",
    n_jobs=-1
)

grid.fit(X_pca, y)

best_model = grid.best_estimator_

print("✅ Best params:", grid.best_params_)

# ── 7. PREDICTIONS ───────────────────────────────────────────────
print("📊 Generating predictions...")

preds = best_model.predict(X_pca)

# ── 8. SHAP EXPLANATIONS ────────────────────────────────────────
print("🧠 Computing SHAP explanations...")

explainer = shap.Explainer(best_model)
shap_values = explainer(X_pca)

# ── 9. STUDENT OUTPUT ───────────────────────────────────────────
student_data = []

for i, row in df.iterrows():
    name = str(row.get(COL_NAME, "")).strip() or "Anonymous"

    # top contributing features
    shap_row = shap_values.values[i]
    top_idx = np.argsort(np.abs(shap_row))[-2:]

    reasons = [FEATURES[j].replace("_","") for j in top_idx]

    student_data.append({
        "name": name,
        "actual_score": float(row["_wellbeing"]),
        "predicted_score": round(float(preds[i]), 2),
        "risk_level": "High" if preds[i] < 2.5 else "Medium" if preds[i] < 3.5 else "Low",
        "top_factors": reasons
    })

with open("output/predictions.json", "w") as f:
    json.dump(student_data, f, indent=2)

print("✅ Predictions saved")

# ── 10. CLUSTERING (Gaussian Mixture) ───────────────────────────
print("🔵 Running advanced clustering...")

gmm = GaussianMixture(n_components=3, random_state=42)
clusters = gmm.fit_predict(X_pca)

df["_cluster"] = clusters

cluster_info = []

for c in range(3):
    subset = df[df["_cluster"] == c]

    cluster_info.append({
        "cluster": int(c),
        "size": len(subset),
        "avg_wellbeing": round(subset["_wellbeing"].mean(),2),
        "label": (
            "High Risk Group" if subset["_wellbeing"].mean() < 3 else
            "Moderate Group" if subset["_wellbeing"].mean() < 4 else
            "Healthy Group"
        )
    })

with open("output/clusters.json", "w") as f:
    json.dump(cluster_info, f, indent=2)

print("✅ Clusters saved")

# ── 11. SUMMARY ─────────────────────────────────────────────────
summary = {
    "total_students": len(df),
    "avg_wellbeing": round(df["_wellbeing"].mean(),2),
    "best_model_params": grid.best_params_
}

with open("output/summary.json", "w") as f:
    json.dump(summary, f, indent=2)

print("✅ Summary saved")

print("\n🎉 DONE — Advanced ML Pipeline Complete")
