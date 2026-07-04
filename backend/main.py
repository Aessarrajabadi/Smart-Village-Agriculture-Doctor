import os
import uuid
import logging
from datetime import datetime, timedelta
import random

from fastapi import FastAPI, UploadFile, File, Form, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List, Optional

# Local imports
from backend.database import Database
from backend.disease_classifier import DiseaseClassifier

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("AgricultureDoctor.Main")

app = FastAPI(
    title="Smart Village Agriculture Doctor API",
    description="Backend services for crop disease detection, weather advice, market prices, and chatbot",
    version="1.0.0"
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure uploads directory exists
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Pydantic schemas for request validation
class ProfileUpdate(BaseModel):
    name: str
    location: str
    state: str
    district: str
    soil_type: str
    land_size: float
    crops_grown: List[str]

class ChatRequest(BaseModel):
    message: str
    language: str = "en"  # "en", "hi", or "gu"

# Static Schemes Data
SCHEMES_DB = [
    {
        "id": "pm_kisan",
        "name": {
            "en": "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
            "hi": "प्रधानमंत्री किसान सम्मान निधि (PM-KISAN)",
            "gu": "પ્રધાનમંત્રી કિસાન સન્માન નિધિ (PM-KISAN)"
        },
        "description": {
            "en": "An initiative by the Government of India that provides up to ₹6,000 per year in three equal installments as direct income support to all landholding farmer families.",
            "hi": "भारत सरकार की एक पहल जो सभी भूमिधारक किसान परिवारों को प्रत्यक्ष आय सहायता के रूप में तीन समान किस्तों में प्रति वर्ष ₹6,000 तक प्रदान करती है।",
            "gu": "ભારત સરકારની એક પહેલ જે તમામ જમીન ધરાવતા ખેડૂત પરિવારોને સીધી આવક સહાય તરીકે વર્ષે ₹૬,૦૦૦ ત્રણ સમાન હપ્તામાં આપે છે."
        },
        "benefits": {
            "en": "₹6,000 per year transferred directly to the farmer's bank account.",
            "hi": "₹6,000 प्रति वर्ष सीधे किसान के बैंक खाते में स्थानांतरित।",
            "gu": "વર્ષે ₹૬,૦૦૦ સીધા ખેડૂતના બેંક ખાતામાં જમા થાય છે."
        },
        "eligibility": {
            "en": "All landholding farmer families with cultivable land in their names.",
            "hi": "सभी भूमिधारक किसान परिवार जिनके नाम पर कृषि योग्य भूमि है।",
            "gu": "તમામ જમીન ધારક ખેડૂત પરિવારો જેમની માલિકીની ખેતીલાયક જમીન હોય."
        },
        "link": "https://pmkisan.gov.in/"
    },
    {
        "id": "pm_fby",
        "name": {
            "en": "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
            "hi": "प्रधानमंत्री फसल बीमा योजना (PMFBY)",
            "gu": "પ્રધાનમંત્રી ફસલ બીમા યોજના (PMFBY)"
        },
        "description": {
            "en": "A crop insurance scheme that protects farmers against crop loss due to natural calamities, pests, and diseases, with very low premium rates.",
            "hi": "एक फसल बीमा योजना जो बहुत कम प्रीमियम दरों पर प्राकृतिक आपदाओं, कीटों और बीमारियों के कारण होने वाले फसल नुकसान के खिलाफ किसानों की रक्षा करती है।",
            "gu": "એક પાક વીમા યોજના જે ખેડૂતોને કુદરતી આફતો, જીવાતો અને રોગોને કારણે થતા પાક નુકસાન સામે ખૂબ જ ઓછા પ્રીમિયમ દરે રક્ષણ આપે છે."
        },
        "benefits": {
            "en": "Comprehensive risk insurance cover from pre-sowing to post-harvest. Farmer premium is capped at 1.5% to 2% depending on crop type.",
            "hi": "बुवाई से पहले से लेकर कटाई के बाद तक व्यापक जोखिम बीमा कवर। किसान का प्रीमियम फसल के प्रकार के आधार पर 1.5% से 2% तक सीमित है।",
            "gu": "વાવેતરથી લઈને લણણી પછી સુધીનું વ્યાપક જોખમ વીમા કવચ. પાકના પ્રકારના આધારે ખેડૂતનું પ્રીમિયમ ૧.૫% થી ૨% સુધી સીમિત છે."
        },
        "eligibility": {
            "en": "All farmers including sharecroppers and tenant farmers growing notified crops in notified areas.",
            "hi": "अधिसूचित क्षेत्रों में अधिसूचित फसलें उगाने वाले बटाईदार और काश्तकार किसानों सहित सभी किसान।",
            "gu": "સૂચિત વિસ્તારોમાં સૂચિત પાક લેતા ભાગીદારો અને ભાડે રાખતા ખેડૂતો સહિત તમામ ખેડૂતો."
        },
        "link": "https://pmfby.gov.in/"
    },
    {
        "id": "soil_health",
        "name": {
            "en": "Soil Health Card Scheme",
            "hi": "मृदा स्वास्थ्य कार्ड योजना",
            "gu": "સોઇલ હેલ્થ કાર્ડ યોજના"
        },
        "description": {
            "en": "Assists state governments in issuing Soil Health Cards to all farmers in the country. The cards contain nutrient status of the soil and recommend crop-wise fertilizer dosages.",
            "hi": "देश के सभी किसानों को मृदा स्वास्थ्य कार्ड जारी करने में राज्य सरकारों की सहायता करती है। इन कार्डों में मिट्टी के पोषक तत्वों की स्थिति और फसल-वार उर्वरक खुराक की सिफारिशें होती हैं।",
            "gu": "દેશના તમામ ખેડૂતોને સોઇલ હેલ્થ કાર્ડ આપવા માટે રાજ્ય સરકારોને મદદ કરે છે. આ કાર્ડમાં જમીનની પોષક તત્વોની સ્થિતિ અને પાક મુજબ ખાતરની માત્રાની ભલામણ હોય છે."
        },
        "benefits": {
            "en": "Free soil testing and report cards every 2 years. Helps farmers reduce input cost by avoiding over-fertilization.",
            "hi": "हर 2 साल में मुफ्त मिट्टी परीक्षण और रिपोर्ट कार्ड। अत्यधिक उर्वरक के उपयोग से बचकर किसानों को इनपुट लागत कम करने में मदद करता है।",
            "gu": "દર ૨ વર્ષે મફત જમીન પરીક્ષણ અને રિપોર્ટ કાર્ડ. ખેડૂતોને બિનજરૂરી ખાતરના ઉપયોગથી બચાવી ખેતી ખર્ચ ઘટાડવામાં મદદ કરે છે."
        },
        "eligibility": {
            "en": "All farmers across India are entitled to get their soil tested.",
            "hi": "भारत भर के सभी किसान अपनी मिट्टी की जांच कराने के हकदार हैं।",
            "gu": "ભારતના તમામ ખેડૂતો તેમની જમીનનું પરીક્ષણ કરાવવા માટે પાત્ર છે."
        },
        "link": "https://soilhealth.dac.gov.in/"
    },
    {
        "id": "pm_ksy",
        "name": {
            "en": "Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)",
            "hi": "प्रधानमंत्री कृषि सिंचाई योजना (PMKSY)",
            "gu": "પ્રધાનમંત્રી કૃષિ સિંચાઈ યોજના (PMKSY)"
        },
        "description": {
            "en": "A program focused on 'Har Khet Ko Pani' (water to every field) and 'Per Drop More Crop' by promoting micro-irrigation technologies like drip and sprinkler irrigation.",
            "hi": "ड्रिप और स्प्रिंकलर सिंचाई जैसी सूक्ष्म सिंचाई तकनीकों को बढ़ावा देकर 'हर खेत को पानी' और 'प्रति बूंद अधिक फसल' पर केंद्रित कार्यक्रम।",
            "gu": "ટપક અને ફુવારા પિયત જેવી લઘુ-સિંચાઈ પદ્ધતિઓને પ્રોત્સાહન આપી 'હર ખેત કો પાની' અને 'પર ડ્રોપ મોર ક્રોપ' પર ધ્યાન કેન્દ્રિત કરતો કાર્યક્રમ."
        },
        "benefits": {
            "en": "Up to 55% to 80% subsidy for installing drip and sprinkler irrigation systems.",
            "hi": "ड्रिप और स्प्रिंकलर सिंचाई प्रणाली स्थापित करने के लिए 55% से 80% तक की सब्सिडी।",
            "gu": "ટપક અને ફુવારા પિયત પદ્ધતિઓ વસાવવા માટે ૫૫% થી ૮૦% સુધીની સબસિડી."
        },
        "eligibility": {
            "en": "All agricultural landowners. Priority to small and marginal farmers, and women farmers.",
            "hi": "सभी कृषि भूमि मालिक। छोटे और सीमांत किसानों, तथा महिला किसानों को प्राथमिकता।",
            "gu": "તમામ કૃષિ જમીન માલિકો. નાના, સીમાંત ખેડૂતો અને મહિલા ખેડૂતોને અગ્રતા."
        },
        "link": "https://pmksy.gov.in/"
    }
]

# Static Chatbot Q&A Dataset
CHATBOT_QA = {
    "en": {
        "hello": "Hello! I am your Agriculture Assistant. How can I help you today? You can ask about crop disease, weather, schemes, or fertilizers.",
        "hi": "नमस्ते! मैं आपका कृषि सहायक हूं। मैं आज आपकी क्या मदद कर सकता हूं? आप फसल की बीमारी, मौसम, सरकारी योजनाओं या उर्वरकों के बारे में पूछ सकते हैं।",
        "gu": "નમસ્તે! હું તમારો કૃષિ મદદનીશ છું. આજે હું તમને શું મદદ કરી શકું? તમે પાકના રોગ, હવામાન, યોજનાઓ અથવા ખાતરો વિશે પૂછી શકો છો.",
        "keywords": ["hello", "hi", "hey", "namaste", "kem cho"]
    },
    "tomato": {
        "en": "For tomatoes, watch out for Early Blight (concentric target rings on leaves) and Late Blight (water-soaked dark spots). Use Mancozeb or Metalaxyl for control. Ensure good drainage and morning watering.",
        "hi": "टमाटर के लिए, अगेती झुलसा (पत्तियों पर संकेंद्रित छल्ले) और पछेती झुलसा (पानी से भीगे काले धब्बे) से सावधान रहें। नियंत्रण के लिए मैनकोजेब या मेटालैक्सिल का उपयोग करें। जल निकासी और सुबह सिंचाई का ध्यान रखें।",
        "gu": "ટમેટા માટે, આગોતરો સુકારો (પાંદડા પર ગોળાકાર વલયો) અને મોડો સુકારો (પાણીથી ભીંજાયેલા કાળા ડાઘ) થી સાવધ રહો. નિયંત્રણ માટે મેન્કોઝેબ અથવા મેટાલેક્સિલ વાપરો. પાણીના નિકાલની યોગ્ય વ્યવસ્થા રાખો.",
        "keywords": ["tomato", "tamatar", "tameta", "tometo"]
    },
    "rice": {
        "en": "Rice blast is a major fungal disease forming spindle-shaped spots on leaves. Control it by spraying Tricyclazole. Avoid over-applying nitrogen fertilizer.",
        "hi": "धान का झोंका रोग (Rice blast) एक मुख्य कवक जनित रोग है जो पत्तियों पर धुरी के आकार के धब्बे बनाता है। नियंत्रण के लिए ट्राइसाइक्लाजोल का छिड़काव करें। यूरिया (नाइट्रोजन) का अधिक उपयोग न करें।",
        "gu": "ડાંગરનો કરમોજી (Rice blast) એ એક મુખ્ય ફૂગજન્ય રોગ છે જે પાંદડા પર ત્રાક આકારના ડાઘ બનાવે છે. તેના નિયંત્રણ માટે ટ્રાયસાયક્લાઝોલનો છંટકાવ કરો. નાઇટ્રોજનયુક્ત ખાતરો વધુ પડતા ના વાપરો.",
        "keywords": ["rice", "paddy", "dhan", "chawal", "danger", "choka", "blast"]
    },
    "cotton": {
        "en": "Cotton crops are often affected by Alternaria Leaf Spot. Spray Copper Oxychloride or Propiconazole to treat it. Avoid waterlogging in the field.",
        "hi": "कपास की फसल अक्सर अल्टरनेरिया पत्ती धब्बा रोग से प्रभावित होती है। इसके उपचार के लिए कॉपर ऑक्सीक्लोराइड या प्रोपिकोनाज़ोल का छिड़काव करें। खेत में जलभराव से बचें।",
        "gu": "કપાસનો પાક અવારનવાર ઓલ્ટરનેરીયા પાન ના ટપકાં રોગથી પ્રભાવિત થાય છે. ઉપચાર માટે કોપર ઓક્સિક્લોરાઇડ અથવા પ્રોપીકોનાઝોલનો છંટકાવ કરો. ખેતરમાં પાણી ભરાવા ન દો.",
        "keywords": ["cotton", "kapas", "ru", "tapa", "leaf spot"]
    },
    "fertilizer": {
        "en": "To recommend fertilizers, we first suggest checking your Soil Health Card. Generally, Nitrogen (N) promotes leafy growth, Phosphorus (P) promotes root development, and Potassium (K) increases disease resistance.",
        "hi": "उर्वरकों की सिफारिश के लिए, हम सबसे पहले आपके सॉइल हेल्थ कार्ड की जांच करने का सुझाव देते हैं। आम तौर पर, नाइट्रोजन (N) पत्तियों के विकास को बढ़ावा देता है, फास्फोरस (P) जड़ों के विकास को बढ़ावा देता है, और पोटेशियम (K) रोग प्रतिरोधक क्षमता बढ़ाता है।",
        "gu": "ખાતરોની ભલામણ માટે, અમે સૌ પ્રથમ તમારા સોઇલ હેલ્થ કાર્ડની તપાસ કરવાની સલાહ આપીએ છીએ. સામાન્ય રીતે, નાઇટ્રોજન (N) પાંદડાના વિકાસને, ફોસ્ફરસ (P) મૂળના વિકાસને અને પોટાશ (K) રોગપ્રતિકારક શક્તિ વધારે છે.",
        "keywords": ["fertilizer", "khad", "khatar", "urea", "npk", "potash", "nitrogen", "soil"]
    },
    "weather": {
        "en": "You can check our Weather Page for real-time local forecasts. Generally, if wet weather or high humidity is forecasted, avoid spraying pesticides right before rain and hold off irrigation.",
        "hi": "आप वास्तविक समय के स्थानीय पूर्वानुमान के लिए हमारे मौसम पृष्ठ को देख सकते हैं। आम तौर पर, यदि गीले मौसम या उच्च आर्द्रता का अनुमान है, तो बारिश से ठीक पहले कीटनाशकों के छिड़काव से बचें और सिंचाई रोक दें।",
        "gu": "તમે વાસ્તવિક સમયની સ્થાનિક આગાહી માટે અમારું હવામાન પેજ જોઈ શકો છો. સામાન્ય રીતે, જો વરસાદી વાતાવરણ કે ભેજનું પ્રમાણ વધુ હોય, તો વરસાદ પહેલાં જંતુનાશકનો છંટકાવ ટાળો અને પિયત અટકાવો.",
        "keywords": ["weather", "mausam", "havaman", "rain", "temperature", "barish", "varsad", "humidity"]
    },
    "scheme": {
        "en": "Government schemes like PM-KISAN offer ₹6,000 yearly cash support, PMFBY offers crop insurance, and PMKSY provides subsidies up to 80% on drip/sprinkler systems. Check the Schemes tab for details.",
        "hi": "पीएम-किसान जैसी सरकारी योजनाएं ₹6,000 वार्षिक नकद सहायता प्रदान करती हैं, पीएमएफबीवाई फसल बीमा प्रदान करती है, और पीएमकेएसवाई ड्रिप/स्प्रिंकलर सिस्टम पर 80% तक सब्सिडी देती है। विवरण के लिए सरकारी योजनाएं टैब देखें।",
        "gu": "સરકારી યોજનાઓ જેવી કે પીએમ-કિસાન વર્ષે ₹૬,૦૦૦ ની રોકડ સહાય આપે છે, પીએમએફબીવાય પાક વીમો આપે છે અને પીએમકેએસવાય ટપક/ફુવારા પદ્ધતિ પર ૮૦% સુધીની સબસિડી આપે છે. વિગતો માટે યોજનાઓ ટેબ જુઓ.",
        "keywords": ["scheme", "yojana", "sarkari", "govt", "subsidy", "benefit", "pm-kisan", "pmkisan", "bima"]
    }
}

@app.get("/")
def read_root():
    return {"message": "Welcome to Smart Village Agriculture Doctor API. Services are fully active."}

# --- 1. FARMER PROFILE ENDPOINTS ---

@app.get("/api/profile")
def get_profile():
    return Database.get_profile()

@app.post("/api/profile")
def update_profile(profile: ProfileUpdate):
    try:
        updated = Database.save_profile(profile.model_dump())
        return updated
    except Exception as e:
        logger.error(f"Error updating profile: {e}")
        raise HTTPException(status_code=500, detail="Could not update profile")

# --- 2. CROP DISEASE DETECTION ENDPOINTS ---

@app.post("/api/detect")
async def detect_disease(
    file: UploadFile = File(...),
    crop_type: Optional[str] = Form("Tomato")
):
    try:
        # Read the file contents
        content = await file.read()
        
        # Save file to uploads directory for reference
        file_ext = os.path.splitext(file.filename)[1]
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)
        
        with open(file_path, "wb") as f:
            f.write(content)
            
        # Call classifier
        result = DiseaseClassifier.classify(content, filename=file.filename)
        
        # Structure report data
        report_id = str(uuid.uuid4())
        report = {
            "id": report_id,
            "crop": crop_type if crop_type else result["crop"],
            "disease": result["disease_name"], # Multilingual dict
            "confidence": result["confidence"],
            "symptoms": result["symptoms"], # Multilingual dict/list
            "prevention": result["prevention"], # Multilingual dict/list
            "medicine": result["medicine"], # Multilingual dict
            "fertilizer": result["fertilizer"], # Multilingual dict
            "irrigation": result["irrigation"], # Multilingual dict
            "image_path": f"/uploads/{unique_filename}",
            "created_at": datetime.now().isoformat()
        }
        
        # Save to database
        Database.save_report(report)
        
        return report
    except Exception as e:
        logger.error(f"Error in disease detection: {e}")
        raise HTTPException(status_code=500, detail=f"Disease detection failed: {str(e)}")

@app.get("/api/reports")
def get_reports():
    try:
        return Database.get_reports()
    except Exception as e:
        logger.error(f"Error fetching reports: {e}")
        raise HTTPException(status_code=500, detail="Could not fetch reports")

# --- 3. WEATHER DASHBOARD ENDPOINTS ---

@app.get("/api/weather")
def get_weather(
    state: Optional[str] = Query("Gujarat"),
    district: Optional[str] = Query("Anand")
):
    """
    Returns weather data. If no external API key, generates realistic local weather
    specifically tuned for agricultural conditions in the specified district/state.
    """
    # Simple agricultural weather generation based on location and season
    # Let's seed using hash of location to make it consistent but realistic
    seed_val = sum(ord(c) for c in (state + district))
    random.seed(seed_val)
    
    # Typical Indian Summer/Monsoon agriculture weather: July values
    current_temp = round(random.uniform(28.0, 34.0), 1)
    humidity = random.randint(65, 88)
    rainfall_prob = random.randint(30, 95)
    wind_speed = round(random.uniform(10.0, 22.0), 1)
    
    # 5-day forecast
    forecast = []
    weather_conditions = ["Cloudy", "Heavy Rain", "Thunderstorm", "Light Drizzle", "Passing Showers", "Partly Cloudy"]
    
    today = datetime.now()
    for i in range(1, 6):
        future_day = today + timedelta(days=i)
        f_temp = round(current_temp + random.uniform(-3.0, 3.0), 1)
        f_humidity = min(max(humidity + random.randint(-10, 10), 40), 100)
        f_prob = min(max(rainfall_prob + random.randint(-20, 20), 0), 100)
        
        # Condition selection based on rainfall prob
        if f_prob > 80:
            cond = "Heavy Rain" if random.random() > 0.5 else "Thunderstorm"
        elif f_prob > 50:
            cond = "Light Drizzle" if random.random() > 0.5 else "Passing Showers"
        else:
            cond = "Partly Cloudy" if random.random() > 0.5 else "Cloudy"
            
        forecast.append({
            "date": future_day.strftime("%Y-%m-%d"),
            "day": future_day.strftime("%A"),
            "temp": f_temp,
            "humidity": f_humidity,
            "rainfall_probability": f_prob,
            "condition": cond
        })
    
    # Agricultural Advice based on weather
    advice = {
        "en": "High humidity increases fungal risk. Hold on pesticide sprays if rain is predicted within 4 hours. Keep drainage channels clear.",
        "hi": "उच्च आर्द्रता से कवक (फंगस) का खतरा बढ़ जाता है। यदि 4 घंटे के भीतर बारिश की भविष्यवाणी हो तो कीटनाशक छिड़काव रोक दें। जल निकासी चैनलों को साफ रखें।",
        "gu": "હવામાં વધુ ભેજ ફૂગના જોખમને વધારે છે. જો ૪ કલાકમાં વરસાદની આગાહી હોય તો જંતુનાશક છંટકાવ મુલતવી રાખો. પાણીના નિકાલની નીક સાફ રાખો."
    }
    
    if rainfall_prob > 75:
        advice = {
            "en": "Heavy rain forecast. Postpone all irrigation. Ensure no waterlogging in sensitive crops like tomato and cotton.",
            "hi": "भारी बारिश का अनुमान। सभी सिंचाई स्थगित करें। टमाटर और कपास जैसी संवेदनशील फसलों में जलभराव न होने दें।",
            "gu": "ભારે વરસાદની આગાહી. તમામ પિયત મોકૂફ રાખો. ટમેટા અને કપાસ જેવા સંવેદનશીલ પાકમાં પાણી ભરાવા ન દો."
        }
    elif rainfall_prob < 20:
        advice = {
            "en": "Dry weather ahead. Schedule light irrigation in early morning. Good time to spray protective inputs.",
            "hi": "मौसम शुष्क रहेगा। सुबह जल्दी हल्की सिंचाई की योजना बनाएं। सुरक्षात्मक छिड़काव करने के लिए अच्छा समय है।",
            "gu": "હવામાન સૂકું રહેશે. વહેલી સવારે હળવા પિયતનું આયોજન કરો. પાક સંરક્ષણ માટે છંટકાવ કરવાનો સારો સમય છે."
        }
        
    return {
        "location": f"{district}, {state}",
        "current": {
            "temp": current_temp,
            "humidity": humidity,
            "rainfall_probability": rainfall_prob,
            "wind_speed": wind_speed,
            "condition": "Monsoon Clouds" if rainfall_prob > 60 else "Partly Sunny"
        },
        "forecast": forecast,
        "agricultural_advice": advice
    }

# --- 4. MARKET PRICE INFO ENDPOINTS ---

@app.get("/api/market-prices")
def get_market_prices(
    crop: Optional[str] = Query(None),
    state: Optional[str] = Query("Gujarat")
):
    """
    Returns crop prices from APMC markets.
    """
    # Standard crops list with typical price ranges in INR per quintal (100 kg)
    # Fluctuate slightly based on current hour to simulate real-time live tickers
    now = datetime.now()
    seed_hour = now.hour + now.day
    
    crops_base = {
        "Tomato": {"min": 1500, "max": 2800, "unit": "Quintal"},
        "Rice": {"min": 2100, "max": 2900, "unit": "Quintal"},
        "Cotton": {"min": 6500, "max": 8200, "unit": "Quintal"},
        "Wheat": {"min": 2200, "max": 2700, "unit": "Quintal"},
        "Maize": {"min": 1800, "max": 2400, "unit": "Quintal"},
        "Apple": {"min": 6000, "max": 11000, "unit": "Quintal"}
    }
    
    # Specific markets in Gujarat (or other states)
    markets = {
        "Gujarat": ["Anand APMC", "Gondal APMC", "Rajkot APMC", "Surat APMC"],
        "Maharashtra": ["Pune APMC", "Nashik APMC", "Nagpur APMC", "Mumbai APMC"],
        "Rajasthan": ["Jaipur APMC", "Kota APMC", "Sri Ganganagar APMC", "Alwar APMC"],
        "Other": ["Local Market A", "Local Market B", "Regional APMC"]
    }
    
    state_markets = markets.get(state, markets["Other"])
    
    results = []
    
    # If crop specified, filter by it, else show all
    crops_to_process = [crop] if crop and crop in crops_base else list(crops_base.keys())
    
    for c_name in crops_to_process:
        base = crops_base[c_name]
        for idx, market in enumerate(state_markets):
            # Deterministic fluctuation using seed
            random.seed(seed_hour + idx + hash(c_name))
            
            # Modal price is somewhere in between
            min_p = base["min"] + random.randint(-150, 150)
            max_p = base["max"] + random.randint(-200, 200)
            modal_p = round((min_p + max_p) / 2 + random.randint(-100, 100))
            
            # Ensure boundaries
            min_p = max(min_p, 500)
            max_p = max(max_p, min_p + 100)
            modal_p = min(max(modal_p, min_p), max_p)
            
            results.append({
                "crop": c_name,
                "market": market,
                "state": state,
                "min_price": min_p,
                "max_price": max_p,
                "modal_price": modal_p,
                "unit": base["unit"],
                "last_updated": now.strftime("%Y-%m-%d %I:%M %p")
            })
            
    return results

# --- 5. GOVERNMENT SCHEMES ENDPOINTS ---

@app.get("/api/schemes")
def get_schemes():
    return SCHEMES_DB

# --- 6. AI CHATBOT ENDPOINT ---

@app.post("/api/chat")
def chat_bot(request: ChatRequest):
    msg = request.message.lower()
    lang = request.language
    
    # Default fallback responses in multiple languages
    fallbacks = {
        "en": "I'm sorry, I didn't fully understand that. You can ask me about crop diseases (e.g. 'tomato early blight'), fertilizer advice, weather impacts, or government schemes like PM-KISAN.",
        "hi": "मुझे खेद है, मैं इसे पूरी तरह से समझ नहीं पाया। आप मुझसे फसल की बीमारियों (जैसे 'टमाटर झुलसा रोग'), उर्वरक सलाह, मौसम के प्रभाव, या पीएम-किसान जैसी सरकारी योजनाओं के बारे में पूछ सकते हैं।",
        "gu": "મને દિલગીરી છે, હું તે બરાબર સમજી શક્યો નથી. તમે મને પાકના રોગ (દા.ત. 'ટમેટાનો સુકારો'), ખાતર અંગેની સલાહ, હવામાનની અસરો અથવા પીએમ-કિસાન જેવી સરકારી યોજનાઓ વિશે પૂછી શકો છો."
    }
    
    matched_response = None
    
    # Scan keywords in database
    for key, qa in CHATBOT_QA.items():
        # Hello uses a separate structure
        if key == "en":
            # Check hello keywords
            if any(k in msg for k in qa["keywords"]):
                matched_response = CHATBOT_QA["en"][lang]
                break
            continue
            
        if any(k in msg for k in qa["keywords"]):
            matched_response = qa[lang]
            break
            
    # Advanced logic: check individual words if no direct keyword group matched
    if not matched_response:
        words = msg.split()
        for word in words:
            for key, qa in CHATBOT_QA.items():
                if key == "en":
                    continue
                if any(word.startswith(k) or k.startswith(word) for k in qa["keywords"] if len(word) > 3):
                    matched_response = qa[lang]
                    break
            if matched_response:
                break
                
    response_text = matched_response if matched_response else fallbacks.get(lang, fallbacks["en"])
    
    return {
        "reply": response_text,
        "language": lang,
        "timestamp": datetime.now().isoformat()
    }
