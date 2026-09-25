from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

# 1. Detection Model
class BoundingBox(BaseModel):
    x_min: float
    y_min: float
    x_max: float
    y_max: float

class DetectionItem(BaseModel):
    class_name: str = Field(..., description="Either 'fire' or 'smoke'")
    confidence: float = Field(..., description="YOLO detection confidence score (0 to 1)")
    box: BoundingBox

class FireDetection(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    image_url: Optional[str] = Field(None, description="URL/Path to the captured frame")
    detections: List[DetectionItem] = []
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    location: Optional[dict] = Field(None, description="GeoJSON coordinates (latitude, longitude)")
    weather_info: Optional[dict] = Field(None, description="Moisture, temperature, wind speed")
    status: str = Field("active", description="Status of the fire: active, contained, extinguished")

# 2. Carbon Footprint Model
class CarbonFootprintEstimation(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    detection_id: str = Field(..., description="Reference to the fire detection record")
    burned_area_hectares: float = Field(..., description="Estimated burned area in hectares")
    biomass_density: float = Field(..., description="Biomass density in tonnes per hectare (dry matter)")
    combustion_factor: float = Field(..., description="Combustion factor (fraction of biomass consumed)")
    emission_factor: float = Field(..., description="Emission factor (g CO2 per kg dry matter consumed)")
    co2_emissions_tonnes: float = Field(..., description="Calculated CO2 emission in metric tonnes")
    timestamp: datetime = Field(default_factory=datetime.utcnow)

# 3. Alert System Model
class AlertNotification(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    detection_id: str
    severity: str = Field("Low", description="Low, Medium, High, Critical")
    channels_sent: List[str] = Field(default_factory=list, description="Email, SMS, Webhook, Dashboard")
    message: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    resolved: bool = Field(False)
