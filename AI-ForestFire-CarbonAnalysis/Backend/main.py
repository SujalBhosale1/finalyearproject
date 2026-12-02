import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from Backend.app.config import settings
from database.connection import db_connection

from Backend.app.routers.detection import router as detection_router, detect_router
from Backend.app.routers.carbon import router as carbon_router
from Backend.app.routers.alerts import router as alerts_router
from Backend.app.routers.analytics import router as analytics_router
from Backend.app.routers.reports import router as reports_router
from Backend.app.routers.feedback import router as feedback_router
from Backend.app.routers.satellite import router as satellite_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Connect to MongoDB on startup
    await db_connection.connect()
    yield
    # Disconnect from MongoDB on shutdown
    await db_connection.disconnect()


app = FastAPI(
    title="AI Forest Fire Detection & Carbon Footprint Analysis API",
    description="Backend REST API services for real-time fire/smoke detection, IPCC carbon footprint estimation, emergency alert dispatching, and GIS telemetry analytics.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure uploads folder exists and serve as static files route
UPLOAD_DIR = settings.UPLOAD_DIR
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Include API Routers
app.include_router(detection_router)
app.include_router(detect_router)
app.include_router(carbon_router)
app.include_router(alerts_router)
app.include_router(analytics_router)
app.include_router(reports_router)
app.include_router(feedback_router)
app.include_router(satellite_router)


@app.get("/")
async def root():
    return {
        "status": "online",
        "project": "AI-Based Forest Fire Detection and Carbon Footprint Impact Analysis",
        "version": "1.0.0",
        "documentation": "/docs"
    }


@app.get("/health")
async def health_check():
    from database.connection import get_database
    db = get_database()
    db_status = "connected" if db is not None else "disconnected"
    return {
        "status": "healthy",
        "database": db_status,
        "active_model": os.path.basename(settings.MODEL_PATH),
        "yolov8_model": "loaded",
        "routers": [
            "/api/v1/detect",
            "/api/v1/detections",
            "/api/v1/satellite",
            "/api/v1/carbon",
            "/api/v1/alerts",
            "/api/v1/analytics",
            "/api/v1/reports",
            "/api/v1/feedback"
        ]
    }
