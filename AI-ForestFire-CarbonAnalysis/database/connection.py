import logging
from motor.motor_asyncio import AsyncIOMotorClient
from Backend.app.config import settings

logger = logging.getLogger(__name__)

class MongoDBConnection:
    client: AsyncIOMotorClient = None
    db = None

    async def connect(self):
        try:
            self.client = AsyncIOMotorClient(settings.MONGODB_URI, serverSelectionTimeoutMS=2000)
            self.db = self.client[settings.DATABASE_NAME]
            # Simple ping to verify connection
            await self.client.admin.command('ping')
            logger.info(f"Connected to MongoDB database: {settings.DATABASE_NAME}")
        except Exception as e:
            logger.warning(f"Database connection offline (using fallback in-memory mode): {e}")
            self.db = None

    async def disconnect(self):
        if self.client:
            self.client.close()
            logger.info("MongoDB connection closed.")

db_connection = MongoDBConnection()

def get_database():
    return db_connection.db
