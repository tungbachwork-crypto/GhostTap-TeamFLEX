from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api import predict

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(predict.router, prefix=f"{settings.API_V1_STR}/predict", tags=["predict"])

@app.get("/")
async def root():
    return {"message": "GhostTap Fraud Detection API", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
