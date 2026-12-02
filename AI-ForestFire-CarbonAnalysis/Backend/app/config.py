import os
from pydantic import ConfigDict
from pydantic_settings import BaseSettings
from typing import List

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DEFAULT_MODEL_PATH = os.path.join(ROOT_DIR, "ai-model", "models", "yolo11n_fire.pt")
DEFAULT_UPLOAD_DIR = os.path.join(ROOT_DIR, "uploads")

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI-ForestFire-CarbonAnalysis"
    MONGODB_URI: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "forest_fire_db"
    UPLOAD_DIR: str = DEFAULT_UPLOAD_DIR
    
    # CORS settings (allows connections from frontend Vite React dashboard)
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ]
    
    # AI configuration
    MODEL_PATH: str = DEFAULT_MODEL_PATH
    CONFIDENCE_THRESHOLD: float = 0.25
    
    # External services & Live Satellites
    OPENWEATHER_API_KEY: str = "placeholder_key"
    NASA_MAP_KEY: str = "53f389956050eb9177b84e24a79c6828"
    
    # Notifications
    ALERT_EMAIL_SENDER: str = "alerts@forestfireanalysis.org"
    ALERT_EMAIL_RECEIVER: str = "admin@forestfireanalysis.org"
    
    model_config = ConfigDict(env_file=".env", extra="ignore")

settings = Settings()

