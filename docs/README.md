# GhostTap Documentation

This directory contains project documentation and architecture diagrams.

## Contents

- `architecture.md` - System architecture overview
- `api-reference.md` - Backend API documentation (auto-generated)
- `deployment.md` - Deployment instructions

## Quick Links

- [Project README](../README.md)
- [Backend API Docs](http://localhost:8000/docs) (when running locally)

## Architecture Overview

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│  React Frontend │────▶│  FastAPI Backend│────▶│ Isolation Forest│
│     (Vite)      │     │                 │     │     Model       │
│                 │     │                 │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                       │                       │
        ▼                       ▼                       ▼
  ┌───────────┐          ┌───────────┐          ┌───────────┐
  │  Leaflet  │          │ Velocity  │          │ Anomaly   │
  │    Map    │          │  Service  │          │ Detection │
  └───────────┘          └───────────┘          └───────────┘
```

## Critical Path (from Planning Document)

The implementation follows this critical path to ensure MVP delivery:

1. **Data Layer** (Week 1)
   - Velocity calculation service
   - Haversine distance formula
   - Transaction data models

2. **ML Core** (Week 2)
   - Isolation Forest training
   - Model serialization
   - Prediction API

3. **API Layer** (Week 3)
   - FastAPI endpoints
   - Request/Response models
   - CORS configuration

4. **Frontend** (Week 4)
   - Dashboard layout
   - Live map visualization
   - Alert system

This structure ensures that each layer can be developed independently while maintaining clear interfaces between components.
