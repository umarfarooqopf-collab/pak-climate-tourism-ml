# Climate and Tourism in Pakistan: ML Risk Prediction

A full-stack machine learning application predicting climate-related health risks (UV/skin, altitude sickness, thermal stress, air pollution) for domestic and international travelers across 10 major destinations in Pakistan.

---

## Project Structure

```
climate/
├── .gitignore                   # Ignores node_modules, build cache, virtualenvs
├── README.md                    # Project documentation & deployment guide
├── frontend/                    # Next.js 16 (React 19, Tailwind CSS, Recharts)
│   ├── app/                     # Next.js App Router (pages & layouts)
│   ├── components/              # Interactive UI components & charts
│   ├── lib/                     # API client & TypeScript interfaces
│   ├── public/                  # Static assets & SVG icons
│   ├── .env.example             # Environment variable template
│   ├── package.json             # Frontend dependencies & scripts
│   └── tsconfig.json            # TypeScript configuration
└── api/                         # FastAPI Python ML backend
    ├── main.py                  # Production FastAPI service (replaces api.py)
    ├── index.py                 # Serverless entrypoint helper
    ├── requirements.txt         # Production runtime dependencies (FastAPI, Scikit-learn, Pandas)
    ├── requirements-training.txt# Offline training dependencies (Matplotlib, Requests, etc.)
    ├── 01_collect_data.py       # Data collection script (Open-Meteo ERA5 & CAMS APIs)
    ├── 02_label_and_train.py    # Training & evaluation pipeline (RF, DT, Logistic Regression)
    ├── data/
    │   └── climate_daily.csv    # 3-year daily climate dataset
    └── results/
        ├── random_forest_overall.joblib  # Trained model weights & features
        ├── model_scores.csv              # Benchmark accuracy & F1 scores
        ├── confusion_matrix.png          # Evaluation matrix
        └── feature_importance.png        # Feature importance plot
```

---

## Local Development

### 1. Run the FastAPI Backend

Open a terminal and navigate to `api`:

```bash
cd api
python -m venv venv

# Windows:
venv\Scripts\activate
# Mac/Linux:
# source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

- API health check: [http://localhost:8000/health](http://localhost:8000/health)
- Interactive API documentation (Swagger UI): [http://localhost:8000/docs](http://localhost:8000/docs)

### 2. Run the Next.js Frontend

In a separate terminal, navigate to `frontend`:

```bash
cd frontend
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

---

## Model Training & Data Collection Pipeline (Optional)

If you want to re-collect data or retrain models from scratch:

```bash
cd api
pip install -r requirements-training.txt

# 1. Download fresh ERA5 weather & CAMS air quality data (2023-2025):
python 01_collect_data.py

# 2. Generate risk labels, train 3 ML models, and output evaluation charts:
python 02_label_and_train.py
```

### Notes for the Research Paper
- **Thresholds**: Risk labels are computed from established WHO / meteorological guidelines (defined in `api/02_label_and_train.py`).
- **Performance**: High accuracy reflects rule-derived labels based on multi-variate climate factors. Discuss this methodology in your paper's Limitations section.
- **Altitudes**: Altitude coordinates are calibrated for main tourist hubs in northern and southern Pakistan.

---

## How to Push to GitHub

From the project root (`climate/`):

```bash
# 1. Initialize git repository
git init

# 2. Stage all files (respecting .gitignore)
git add .

# 3. Commit the changes
git commit -m "Organize project into frontend and api with production FastAPI"

# 4. Set main branch
git branch -M main

# 5. Link your GitHub remote repository (replace with your repo URL)
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPOSITORY_NAME>.git

# 6. Push to GitHub
git push -u origin main
```

---

## How to Deploy on Vercel

### Deploying the Next.js Frontend (Recommended Architecture)

1. Go to [Vercel](https://vercel.com) and click **"Add New Project"**.
2. Select your imported GitHub repository.
3. In the configuration screen:
   - **Framework Preset**: Next.js
   - **Root Directory**: Click *Edit* and select **`frontend`**.
4. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_API_URL`: The public URL of your deployed Python API (e.g., `https://your-api.onrender.com` or custom domain).
5. Click **Deploy**.

### Deploying the Python FastAPI Backend

Because machine learning libraries (`scikit-learn`, `pandas`, `numpy`, `joblib`) have binary dependencies and load a ~30MB model into memory, running the backend on a dedicated Python platform provides optimal latency:
- **Render.com / Railway / Fly.io**:
  - Connect the same GitHub repository.
  - Set Root Directory to `api`.
  - Build Command: `pip install -r requirements.txt`
  - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
  - Copy the resulting URL and paste it into Vercel's `NEXT_PUBLIC_API_URL` environment variable.
