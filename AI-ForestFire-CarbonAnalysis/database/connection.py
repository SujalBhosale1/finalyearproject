import logging
import os
from motor.motor_asyncio import AsyncIOMotorClient
from Backend.app.config import settings
from database.local_store import LocalPersistentDatabase

logger = logging.getLogger(__name__)

_PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_LOCAL_DB_PATH = os.path.join(_PROJECT_ROOT, "data", "local_database.json")


class MongoDBConnection:
    client: AsyncIOMotorClient = None
    db = None
    local_db: LocalPersistentDatabase = LocalPersistentDatabase(_LOCAL_DB_PATH)

    async def connect(self):
        try:
            self.client = AsyncIOMotorClient(settings.MONGODB_URI, serverSelectionTimeoutMS=2000)
            self.db = self.client[settings.DATABASE_NAME]
            # Simple ping to verify connection
            await self.client.admin.command('ping')
            logger.info(f"Connected to MongoDB database: {settings.DATABASE_NAME}")
        except Exception as e:
            logger.warning(f"MongoDB offline (using persistent local JSON database store): {e}")
            self.db = None

    async def disconnect(self):
        if self.client:
            self.client.close()
            logger.info("MongoDB connection closed.")


db_connection = MongoDBConnection()


def get_database():
    return db_connection.db if db_connection.db is not None else db_connection.local_db
