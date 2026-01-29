# 👻 GhostTap - NFC Relay Attack Detection System

A real-time fraud detection system designed to identify and prevent NFC relay attacks in banking applications using velocity-based anomaly detection powered by Isolation Forest.

![Status](https://img.shields.io/badge/Status-In%20Development-yellow)
![Python](https://img.shields.io/badge/Python-3.10+-blue)
![React](https://img.shields.io/badge/React-18+-61DAFB)

---

## 🎯 Project Overview

**GhostTap** detects suspicious NFC transactions by analyzing the **velocity** (Distance / Time) between consecutive transactions. When a transaction exhibits physically impossible travel speeds (e.g., transactions in two cities within seconds), the system flags it as a potential relay attack.

### Core Detection Logic
```
Velocity = Distance(Transaction₁, Transaction₂) / TimeDelta
If Velocity > Threshold → Flag as Anomaly
```

---

## 🏗️ Architecture

```
GhostTap_Project/
├── backend/          # FastAPI REST API
├── frontend/         # React + Vite Dashboard
├── model/            # Isolation Forest ML Model
└── docs/             # Documentation
```

---

## 🚀 Quick Start

### Backend (FastAPI)
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

---

## 📊 Key Features

| Feature | Description |
|---------|-------------|
| **Live Monitor** | Real-time map visualization of transactions |
| **Velocity Analysis** | Detects physically impossible transaction patterns |
| **Alert System** | Instant notifications for detected threats |
| **Data Ingestion** | CSV upload for batch analysis |

---

## 🎨 Design System

- **Theme:** Cybersecurity SOC Dark Mode
- **Primary:** Deep Navy (#0B1437)
- **Threat Indicator:** Neon Red (#E31A1A)
- **Safe Indicator:** Emerald (#01B574)

---

## 📄 License

This project is part of the Capstone Project for academic purposes.
