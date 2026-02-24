# GhostTap Fraud Detection System

A real-time fraud detection system using Isolation Forest ML model with FastAPI backend and React frontend.

## Project Structure

```
GhostTapProject/
├── backend/          # FastAPI backend
├── frontend/         # React + Vite frontend
├── model/           # ML model training and inference
└── data/            # Data storage
```

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS
- **Backend**: FastAPI, Python 3.9+
- **ML Model**: Isolation Forest (scikit-learn)
- **Data Processing**: Pandas

## Getting Started

### Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Model Training

```bash
cd model
python train_model.py
```

## Features

- Real-time transaction monitoring
- Anomaly detection using Isolation Forest
- Interactive dashboard with live alerts
- Data ingestion and processing
- Velocity-based fraud detection

## License

MIT
