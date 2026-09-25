from pydantic import ConfigDict
from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI-ForestFire-CarbonAnalysis"
    MONGODB_URI: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "forest_fire_db"
    
    # CORS settings (allows connections from frontend Vite React dashboard)
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ]
    
    # AI configuration
    MODEL_PATH: str = "ai-model/models/yolov8n_fire.pt"
    CONFIDENCE_THRESHOLD: float = 0.25
    
    # External services
    OPENWEATHER_API_KEY: str = "placeholder_key"
    
    # Notifications
    ALERT_EMAIL_SENDER: str = "alerts@forestfireanalysis.org"
    ALERT_EMAIL_RECEIVER: str = "admin@forestfireanalysis.org"
    
    model_config = ConfigDict(env_file=".env", extra="ignore")

settings = Settings()

