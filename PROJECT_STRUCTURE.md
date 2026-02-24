# GhostTap Project Structure

This document outlines the complete file structure for the GhostTap Fraud Detection System.

## Directory Tree

```
GhostTapProject/
├── .gitignore                          ✅ FULLY IMPLEMENTED
├── README.md                           ✅ FULLY IMPLEMENTED
├── planning.pdf                        📄 Existing file
│
├── backend/                            🔧 Backend (FastAPI + Python)
│   ├── .env.example                    ✅ FULLY IMPLEMENTED
│   ├── requirements.txt                ✅ FULLY IMPLEMENTED
│   └── app/
│       ├── __init__.py                 ✅ FULLY IMPLEMENTED
│       ├── main.py                     ✅ FULLY IMPLEMENTED (FastAPI app with CORS)
│       ├── core/
│       │   ├── __init__.py             ✅ FULLY IMPLEMENTED
│       │   └── config.py               ✅ FULLY IMPLEMENTED (Pydantic Settings)
│       ├── models/
│       │   ├── __init__.py             ✅ FULLY IMPLEMENTED
│       │   └── transaction.py          🔨 SKELETON (TODO: Define Transaction model)
│       ├── api/
│       │   ├── __init__.py             ✅ FULLY IMPLEMENTED
│       │   └── predict.py              🔨 SKELETON (TODO: Implement prediction logic)
│       └── services/
│           ├── __init__.py             ✅ FULLY IMPLEMENTED
│           └── velocity.py             🔨 SKELETON (TODO: Implement velocity calculations)
│
├── frontend/                           ⚛️ Frontend (React + Vite + Tailwind)
│   ├── package.json                    ✅ FULLY IMPLEMENTED
│   ├── vite.config.js                  ✅ FULLY IMPLEMENTED
│   ├── tailwind.config.js              ✅ FULLY IMPLEMENTED
│   ├── postcss.config.js               ✅ FULLY IMPLEMENTED
│   ├── index.html                      ✅ FULLY IMPLEMENTED
│   └── src/
│       ├── main.jsx                    ✅ FULLY IMPLEMENTED (React entry point)
│       ├── App.jsx                     ✅ FULLY IMPLEMENTED (Router setup)
│       ├── index.css                   ✅ FULLY IMPLEMENTED (Tailwind imports)
│       ├── services/
│       │   └── api.js                  🔨 SKELETON (TODO: Setup Axios instance)
│       ├── pages/
│       │   └── Dashboard.jsx           🔨 SKELETON (TODO: Assemble components)
│       └── components/
│           ├── LiveMonitor.jsx         🔨 SKELETON (TODO: Implement Leaflet Map)
│           ├── DataIngestion.jsx       🔨 SKELETON (TODO: Implement Drag & Drop)
│           └── AlertModal.jsx          🔨 SKELETON (TODO: Implement Alert Popup)
│
├── model/                              🤖 ML Model (Isolation Forest)
│   ├── __init__.py                     ✅ FULLY IMPLEMENTED
│   ├── train_model.py                  🔨 SKELETON (TODO: Train Isolation Forest)
│   ├── predict.py                      🔨 SKELETON (TODO: Model inference utilities)
│   └── trained_models/
│       └── .gitkeep                    ✅ FULLY IMPLEMENTED
│
└── data/                               📊 Data Storage
    ├── raw/
    │   └── .gitkeep                    ✅ FULLY IMPLEMENTED
    └── processed/
        └── .gitkeep                    ✅ FULLY IMPLEMENTED
```

## Legend

- ✅ **FULLY IMPLEMENTED**: Complete, working file
- 🔨 **SKELETON**: File structure with TODO comments
- 📄 **EXISTING**: File already present

## File Categories

### 1. FULLY IMPLEMENTED FILES

These files are complete and ready to use:

**Root:**
- `.gitignore` - Standard Python/Node gitignore
- `README.md` - Project documentation

**Backend:**
- `requirements.txt` - All Python dependencies
- `.env.example` - Environment variables template
- `app/main.py` - FastAPI app with CORS middleware and routers
- `app/core/config.py` - Pydantic Settings class
- All `__init__.py` files

**Frontend:**
- `package.json` - All Node dependencies
- `vite.config.js` - Vite configuration with API proxy
- `tailwind.config.js` - Tailwind CSS configuration
- `postcss.config.js` - PostCSS configuration
- `index.html` - HTML entry point
- `src/main.jsx` - React entry point
- `src/App.jsx` - App component with React Router
- `src/index.css` - Tailwind directives

### 2. SKELETON FILES (With TODOs)

These files have structure but need implementation:

**Frontend Components (UI Logic):**
- `src/components/LiveMonitor.jsx` - TODO: Implement Leaflet Map
- `src/components/DataIngestion.jsx` - TODO: Implement Drag & Drop Zone
- `src/components/AlertModal.jsx` - TODO: Implement Threat Alert Popup
- `src/pages/Dashboard.jsx` - TODO: Assemble components
- `src/services/api.js` - TODO: Setup Axios instance

**Backend Logic:**
- `app/api/predict.py` - TODO: Implement fraud prediction endpoint
- `app/services/velocity.py` - TODO: Implement velocity calculations
- `app/models/transaction.py` - TODO: Define Transaction model

**AI Model:**
- `model/train_model.py` - TODO: Train Isolation Forest
- `model/predict.py` - TODO: Model inference utilities

## Technology Stack

### Backend
- **Framework**: FastAPI
- **Server**: Uvicorn
- **Data Processing**: Pandas
- **ML Library**: scikit-learn (Isolation Forest)
- **Configuration**: Pydantic Settings
- **Environment**: Python 3.9+

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Maps**: Leaflet + React Leaflet
- **Charts**: Recharts
- **Icons**: Lucide React

### ML Model
- **Algorithm**: Isolation Forest
- **Library**: scikit-learn
- **Data Processing**: Pandas, NumPy
- **Model Persistence**: joblib

## Next Steps

### Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate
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
# Add training data to ../data/raw/
python train_model.py
```

## Implementation Priority

1. **Backend Models** - Define Transaction and Response models
2. **Velocity Service** - Implement velocity calculations
3. **Model Training** - Train Isolation Forest on sample data
4. **Prediction API** - Connect model to API endpoint
5. **Frontend API Service** - Setup Axios with endpoints
6. **Dashboard Components** - Implement UI components
7. **Real-time Features** - Add WebSocket for live updates

## Notes

- All configuration files are fully set up
- All skeleton files have detailed TODO comments
- The project follows a clean monorepo structure
- Backend and frontend can be developed independently
- Model can be trained separately and integrated later
