import os
import sqlite3
import json
import logging
from datetime import datetime

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("AgricultureDoctor.Database")

# Check for MongoDB availability
MONGO_AVAILABLE = False
mongo_client = None
db = None

# Try importing pymongo
try:
    from pymongo import MongoClient
    from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
    
    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
    # Try connecting with a 2-second timeout to avoid blocking startup
    mongo_client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000)
    # Trigger connection check
    mongo_client.admin.command('ping')
    db = mongo_client["agriculture_doctor"]
    MONGO_AVAILABLE = True
    logger.info("Successfully connected to MongoDB.")
except (ImportError, ConnectionFailure, ServerSelectionTimeoutError) as e:
    logger.warning(f"MongoDB not available or connection failed: {e}. Falling back to SQLite.")

# SQLite Fallback Implementation
SQLITE_DB_PATH = os.path.join(os.path.dirname(__file__), "agriculture_doctor.db")

def init_sqlite():
    """Initialize SQLite tables if they do not exist."""
    conn = sqlite3.connect(SQLITE_DB_PATH)
    cursor = conn.cursor()
    
    # Profile table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS profile (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        location TEXT,
        state TEXT,
        district TEXT,
        soil_type TEXT,
        land_size REAL,
        crops_grown TEXT,
        created_at TEXT
    )
    """)
    
    # Reports table (for disease detection history)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS reports (
        id TEXT PRIMARY KEY,
        crop TEXT,
        disease TEXT,
        confidence REAL,
        symptoms TEXT,
        prevention TEXT,
        medicine TEXT,
        fertilizer TEXT,
        irrigation TEXT,
        image_path TEXT,
        created_at TEXT
    )
    """)
    
    # Cache / general key-value storage
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
    )
    """)
    
    conn.commit()
    conn.close()

# Initialize SQLite database schema
init_sqlite()

class Database:
    @staticmethod
    def get_profile():
        """Retrieve the farmer's profile. Returns default profile if none exists."""
        if MONGO_AVAILABLE:
            try:
                profile = db.profile.find_one({}, {"_id": 0})
                if profile:
                    return profile
            except Exception as e:
                logger.error(f"MongoDB profile fetch failed: {e}")
        
        # SQLite fallback
        conn = sqlite3.connect(SQLITE_DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM profile ORDER BY id DESC LIMIT 1")
        row = cursor.fetchone()
        conn.close()
        
        if row:
            profile = dict(row)
            # Parse list of crops
            if profile.get("crops_grown"):
                profile["crops_grown"] = json.loads(profile["crops_grown"])
            else:
                profile["crops_grown"] = []
            return profile
        
        # Default Profile
        return {
            "name": "Rajesh Kumar",
            "location": "Anand",
            "state": "Gujarat",
            "district": "Anand",
            "soil_type": "Loamy Soil",
            "land_size": 2.5,
            "crops_grown": ["Tomato", "Rice", "Cotton"],
            "created_at": datetime.now().isoformat()
        }

    @staticmethod
    def save_profile(profile_data: dict):
        """Save/Update the farmer's profile."""
        profile_data["created_at"] = profile_data.get("created_at", datetime.now().isoformat())
        
        if MONGO_AVAILABLE:
            try:
                db.profile.delete_many({}) # Keep only single profile for this demo
                db.profile.insert_one(profile_data.copy())
                # Return without MongoDB specific ObjectId
                res = profile_data.copy()
                if "_id" in res:
                    del res["_id"]
                return res
            except Exception as e:
                logger.error(f"MongoDB profile save failed: {e}")
        
        # SQLite fallback
        conn = sqlite3.connect(SQLITE_DB_PATH)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM profile") # Clear previous profile
        cursor.execute("""
        INSERT INTO profile (name, location, state, district, soil_type, land_size, crops_grown, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            profile_data.get("name"),
            profile_data.get("location"),
            profile_data.get("state"),
            profile_data.get("district"),
            profile_data.get("soil_type"),
            profile_data.get("land_size"),
            json.dumps(profile_data.get("crops_grown", [])),
            profile_data.get("created_at")
        ))
        conn.commit()
        conn.close()
        return profile_data

    @staticmethod
    def save_report(report_data: dict):
        """Save a new crop disease report."""
        if MONGO_AVAILABLE:
            try:
                db.reports.insert_one(report_data.copy())
                res = report_data.copy()
                if "_id" in res:
                    del res["_id"]
                return res
            except Exception as e:
                logger.error(f"MongoDB report save failed: {e}")
        
        # SQLite fallback
        conn = sqlite3.connect(SQLITE_DB_PATH)
        cursor = conn.cursor()
        cursor.execute("""
        INSERT INTO reports (id, crop, disease, confidence, symptoms, prevention, medicine, fertilizer, irrigation, image_path, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            report_data.get("id"),
            report_data.get("crop"),
            json.dumps(report_data.get("disease", {})),
            report_data.get("confidence"),
            json.dumps(report_data.get("symptoms", [])),
            json.dumps(report_data.get("prevention", [])),
            json.dumps(report_data.get("medicine", {})),
            json.dumps(report_data.get("fertilizer", {})),
            json.dumps(report_data.get("irrigation", {})),
            report_data.get("image_path", ""),
            report_data.get("created_at", datetime.now().isoformat())
        ))
        conn.commit()
        conn.close()
        return report_data

    @staticmethod
    def get_reports():
        """Retrieve all historical reports."""
        if MONGO_AVAILABLE:
            try:
                reports = list(db.reports.find({}, {"_id": 0}).sort("created_at", -1))
                return reports
            except Exception as e:
                logger.error(f"MongoDB reports fetch failed: {e}")
        
        # SQLite fallback
        conn = sqlite3.connect(SQLITE_DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM reports ORDER BY created_at DESC")
        rows = cursor.fetchall()
        conn.close()
        
        reports = []
        for row in rows:
            report = dict(row)
            # Parse JSON strings
            report["disease"] = json.loads(report["disease"])
            report["symptoms"] = json.loads(report["symptoms"])
            report["prevention"] = json.loads(report["prevention"])
            report["medicine"] = json.loads(report["medicine"])
            report["fertilizer"] = json.loads(report["fertilizer"])
            report["irrigation"] = json.loads(report["irrigation"])
            reports.append(report)
        return reports
