import asyncio
import logging
from datetime import datetime, timedelta, timezone
from motor.motor_asyncio import AsyncIOMotorClient
from Backend.app.config import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("seed_db")

SAMPLE_DETECTIONS = [
    {
        "image_url": "/uploads/sample_fire_01.jpg",
        "detections": [
            {
                "class_name": "fire",
                "confidence": 0.94,
                "box": {"x_min": 120.5, "y_min": 85.0, "x_max": 340.2, "y_max": 290.8}
            },
            {
                "class_name": "smoke",
                "confidence": 0.88,
                "box": {"x_min": 80.0, "y_min": 20.0, "x_max": 410.0, "y_max": 200.0}
            }
        ],
        "timestamp": datetime.now(timezone.utc) - timedelta(hours=2),
        "location": {"latitude": 37.7749, "longitude": -122.4194},
        "weather_info": {
            "temperature_c": 34.2,
            "humidity_percent": 14.5,
            "wind_speed_kmh": 28.0,
            "condition": "Critical Fire Risk"
        },
        "status": "active"
    },
    {
        "image_url": "/uploads/sample_fire_02.jpg",
        "detections": [
            {
                "class_name": "fire",
                "confidence": 0.82,
                "box": {"x_min": 200.0, "y_min": 150.0, "x_max": 380.0, "y_max": 310.0}
            }
        ],
        "timestamp": datetime.now(timezone.utc) - timedelta(hours=6),
        "location": {"latitude": 37.8044, "longitude": -122.2712},
        "weather_info": {
            "temperature_c": 31.0,
            "humidity_percent": 22.0,
            "wind_speed_kmh": 19.5,
            "condition": "Dry Warm"
        },
        "status": "active"
    },
    {
        "image_url": "/uploads/sample_fire_03.jpg",
        "detections": [
            {
                "class_name": "smoke",
                "confidence": 0.76,
                "box": {"x_min": 50.0, "y_min": 40.0, "x_max": 220.0, "y_max": 180.0}
            }
        ],
        "timestamp": datetime.now(timezone.utc) - timedelta(days=1),
        "location": {"latitude": 37.6879, "longitude": -122.4702},
        "weather_info": {
            "temperature_c": 26.5,
            "humidity_percent": 35.0,
            "wind_speed_kmh": 12.0,
            "condition": "Moderate Wind"
        },
        "status": "contained"
    }
]


async def seed_database():
    logger.info(f"Connecting to MongoDB at {settings.MONGODB_URI}...")
    client = AsyncIOMotorClient(settings.MONGODB_URI)
    db = client[settings.DATABASE_NAME]

    try:
        await client.admin.command('ping')
        logger.info("MongoDB ping successful!")

        # Clear existing collections for a clean seed environment
        await db["detections"].delete_many({})
        await db["carbon_estimations"].delete_many({})
        await db["alerts"].delete_many({})
        logger.info("Cleared existing records from collections.")

        inserted_detections = []
        for det_data in SAMPLE_DETECTIONS:
            res = await db["detections"].insert_one(det_data)
            det_id_str = str(res.inserted_id)
            inserted_detections.append(det_id_str)

        logger.info(f"Seeded {len(inserted_detections)} detection records.")

        # Seed corresponding carbon estimations
        carbon_records = [
            {
                "detection_id": inserted_detections[0],
                "burned_area_hectares": 18.5,
                "biomass_density": 150.0,
                "combustion_factor": 0.45,
                "emission_factor": 1560.0,
                "co2_emissions_tonnes": 1948.3125,
                "timestamp": datetime.now(timezone.utc) - timedelta(hours=2)
            },
            {
                "detection_id": inserted_detections[1],
                "burned_area_hectares": 8.2,
                "biomass_density": 250.0,
                "combustion_factor": 0.50,
                "emission_factor": 1580.0,
                "co2_emissions_tonnes": 1619.5,
                "timestamp": datetime.now(timezone.utc) - timedelta(hours=6)
            },
            {
                "detection_id": inserted_detections[2],
                "burned_area_hectares": 3.1,
                "biomass_density": 90.0,
                "combustion_factor": 0.40,
                "emission_factor": 1560.0,
                "co2_emissions_tonnes": 174.096,
                "timestamp": datetime.now(timezone.utc) - timedelta(days=1)
            }
        ]

        await db["carbon_estimations"].insert_many(carbon_records)
        logger.info("Seeded carbon footprint estimation records.")

        # Seed corresponding alerts
        alert_records = [
            {
                "detection_id": inserted_detections[0],
                "severity": "Critical",
                "channels_sent": ["dashboard", "email", "sms"],
                "message": "CRITICAL: Active wildfire rapidly expanding at Lat: 37.7749, Lon: -122.4194. Estimated CO2: 1948.31 tonnes.",
                "timestamp": datetime.now(timezone.utc) - timedelta(hours=2),
                "resolved": False
            },
            {
                "detection_id": inserted_detections[1],
                "severity": "High",
                "channels_sent": ["dashboard", "email", "sms"],
                "message": "HIGH: Thermal fire anomaly detected at Lat: 37.8044, Lon: -122.2712.",
                "timestamp": datetime.now(timezone.utc) - timedelta(hours=6),
                "resolved": False
            },
            {
                "detection_id": inserted_detections[2],
                "severity": "Medium",
                "channels_sent": ["dashboard", "email"],
                "message": "MEDIUM: Smoke plume detected at Lat: 37.6879, Lon: -122.4702.",
                "timestamp": datetime.now(timezone.utc) - timedelta(days=1),
                "resolved": True
            }
        ]

        await db["alerts"].insert_many(alert_records)
        logger.info("Seeded emergency alert records.")

        logger.info("Database seeding completed successfully!")

    except Exception as e:
        logger.error(f"Error seeding database: {e}")
    finally:
        client.close()


if __name__ == "__main__":
    asyncio.run(seed_database())
