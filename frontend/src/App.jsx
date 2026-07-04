import React, { useState, useEffect, useRef } from 'react';
import { 
  Sprout, 
  CloudSun, 
  LayoutDashboard, 
  MessageSquare, 
  BookOpen, 
  User, 
  Volume2, 
  Mic, 
  MicOff, 
  Upload, 
  Search, 
  MapPin, 
  IndianRupee, 
  Sun, 
  Moon, 
  Sparkles, 
  Printer, 
  ChevronRight, 
  Activity, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';

// API Base URL (FastAPI backend runs on port 8000)
const API_BASE = 'http://localhost:8000';

// Translation dictionary for English, Hindi, Gujarati
const T = {
  en: {
    title: "Krishi Doctor",
    subtitle: "Smart Village Agriculture Assistant",
    dashboard: "Dashboard",
    diseaseDoctor: "Disease Doctor",
    weather: "Weather Forecast",
    marketPrices: "Market Prices",
    schemes: "Govt Schemes",
    chatbot: "AI Chatbot",
    profile: "Farmer Profile",
    soilType: "Soil Type",
    landSize: "Land Size",
    cropsGrown: "Crops Grown",
    recentReports: "Recent Diagnostic Reports",
    noReports: "No diagnostic reports found. Go to Disease Doctor to scan a leaf.",
    weatherAdvice: "Agricultural Weather Advice",
    temp: "Temperature",
    humidity: "Humidity",
    rainfallProb: "Rainfall Probability",
    wind: "Wind Speed",
    confidence: "Confidence",
    pathogen: "Pathogen",
    symptoms: "Symptoms",
    prevention: "Prevention / Control",
    medicine: "Recommended Pesticide/Medicine",
    dosage: "Dosage",
    instructions: "Application Instructions",
    fertilizer: "Fertilizer Adjustment",
    irrigation: "Smart Irrigation Advice",
    printReport: "Print Report",
    listenReport: "Listen to Recommendations",
    uploadTitle: "Scan Crop Leaf Image",
    uploadDesc: "Drag & drop a photo, or click to upload from camera/gallery",
    sampleCrops: "Click a Sample to Test Instantly",
    analyzing: "AI is analyzing crop health...",
    selectCrop: "Select Crop Type",
    apmcPrices: "APMC Market Prices",
    minPrice: "Min Price",
    maxPrice: "Max Price",
    modalPrice: "Modal Price",
    lastUpdated: "Last Updated",
    searchCrop: "Search Crop",
    viewDetails: "View Details",
    benefits: "Benefits",
    eligibility: "Eligibility",
    applyNow: "Apply Official Link",
    chatPlaceholder: "Ask Krishi Bot something... (e.g. Tomato early blight treatment)",
    send: "Send",
    speak: "Speak",
    speaking: "Speaking...",
    listening: "Listening...",
    saveProfile: "Save Farmer Profile",
    profileSuccess: "Profile saved successfully!",
    activeFarmers: "Active Village Farmers",
    averageYield: "Avg Healthy Yield",
    cropHealthIndex: "Crop Health Index",
    diagnoseNew: "Diagnose Leaf",
    voicePrompt: "Press mic to speak in your language",
    healthyLeaf: "Healthy Crop Leaf",
    earlyBlight: "Tomato Early Blight",
    lateBlight: "Tomato Late Blight",
    riceBlast: "Rice Blast",
    cottonSpot: "Cotton Leaf Spot",
    healthyDesc: "Green healthy plant leaf",
    blightDesc: "Brown/yellow rings",
    blastDesc: "Spindle-shaped grey spots",
    cottonDesc: "Purple ringed spots",
    warningBanner: "Please ensure your FastAPI backend is running on http://localhost:8000",
    state: "State",
    district: "District",
    taluka: "Village/Taluka",
    farmerName: "Farmer Name"
  },
  hi: {
    title: "कृषि डॉक्टर",
    subtitle: "स्मार्ट विलेज कृषि सहायक",
    dashboard: "डैशबोर्ड",
    diseaseDoctor: "रोग चिकित्सक",
    weather: "मौसम पूर्वानुमान",
    marketPrices: "बाजार भाव",
    schemes: "सरकारी योजनाएं",
    chatbot: "एआई चैटबॉट",
    profile: "किसान प्रोफ़ाइल",
    soilType: "मिट्टी का प्रकार",
    landSize: "भूमि का आकार",
    cropsGrown: "उगाई जाने वाली फसलें",
    recentReports: "हालिया नैदानिक रिपोर्ट",
    noReports: "कोई रिपोर्ट नहीं मिली। पत्ती की जांच के लिए रोग चिकित्सक पर जाएं।",
    weatherAdvice: "कृषि मौसम सलाह",
    temp: "तापमान",
    humidity: "आर्द्रता",
    rainfallProb: "बारिश की संभावना",
    wind: "हवा की गति",
    confidence: "विश्वास स्तर",
    pathogen: "रोगज़नक़",
    symptoms: "रोग के लक्षण",
    prevention: "रोकथाम / नियंत्रण",
    medicine: "अनुशंसित कीटनाशक/दवा",
    dosage: "खुराक की मात्रा",
    instructions: "प्रयोग के निर्देश",
    fertilizer: "उर्वरक समायोजन",
    irrigation: "स्मार्ट सिंचाई सलाह",
    printReport: "रिपोर्ट प्रिंट करें",
    listenReport: "सिफारिशें सुनें",
    uploadTitle: "फसल की पत्ती का फोटो स्कैन करें",
    uploadDesc: "फोटो खींचें, ड्रैग करें या गैलरी से अपलोड करने के लिए क्लिक करें",
    sampleCrops: "तुरंत परीक्षण के लिए एक नमूने पर क्लिक करें",
    analyzing: "एआई फसल के स्वास्थ्य का विश्लेषण कर रहा है...",
    selectCrop: "फसल का प्रकार चुनें",
    apmcPrices: "कृषि उपज मंडी (APMC) बाजार भाव",
    minPrice: "न्यूनतम भाव",
    maxPrice: "अधिकतम भाव",
    modalPrice: "औसत भाव",
    lastUpdated: "अंतिम अपडेट",
    searchCrop: "फसल खोजें",
    viewDetails: "विवरण देखें",
    benefits: "योजना के लाभ",
    eligibility: "पात्रता",
    applyNow: "आधिकारिक लिंक पर जाएं",
    chatPlaceholder: "कृषि बोट से पूछें... (जैसे टमाटर झुलसा रोग का उपचार)",
    send: "भेजें",
    speak: "बोलें",
    speaking: "बोल रहा है...",
    listening: "सुन रहा है...",
    saveProfile: "किसान प्रोफ़ाइल सहेजें",
    profileSuccess: "प्रोफ़ाइल सफलतापूर्वक सहेजी गई!",
    activeFarmers: "सक्रिय ग्राम किसान",
    averageYield: "औसत स्वस्थ उपज",
    cropHealthIndex: "फसल स्वास्थ्य सूचकांक",
    diagnoseNew: "पत्ती की जांच करें",
    voicePrompt: "अपनी भाषा में बोलने के लिए माइक दबाएं",
    healthyLeaf: "स्वस्थ फसल पत्ती",
    earlyBlight: "टमाटर का अगेती झुलसा",
    lateBlight: "टमाटर का पछेती झुलसा",
    riceBlast: "धान का झोंका रोग",
    cottonSpot: "कपास पत्ती धब्बा",
    healthyDesc: "हरी स्वस्थ फसल की पत्ती",
    blightDesc: "भूरे/पीले रंग के छल्ले",
    blastDesc: "धुरी के आकार के धब्बे",
    cottonDesc: "बैंगनी घेरे वाले धब्बे",
    warningBanner: "कृपया सुनिश्चित करें कि आपका फास्टएपीआई बैकएंड http://localhost:8000 पर चल रहा है",
    state: "राज्य",
    district: "जिला",
    taluka: "गांव/तहसील",
    farmerName: "किसान का नाम"
  },
  gu: {
    title: "કૃષિ ડૉક્ટર",
    subtitle: "સ્માર્ટ વિલેજ કૃષિ મદદનીશ",
    dashboard: "ડેશબોર્ડ",
    diseaseDoctor: "પાક ડૉક્ટર",
    weather: "હવામાન આગાહી",
    marketPrices: "બજાર ભાવો",
    schemes: "સરકારી યોજનાઓ",
    chatbot: "એઆઈ ચેટબોટ",
    profile: "ખેડૂત પ્રોફાઇલ",
    soilType: "જમીનનો પ્રકાર",
    landSize: "જમીનનું માપ",
    cropsGrown: "વાવેલા પાકો",
    recentReports: "તાજેતરના નિદાન અહેવાલો",
    noReports: "કોઈ અહેવાલ મળ્યા નથી. પાનની તપાસ કરવા માટે પાક ડૉક્ટર પર જાઓ.",
    weatherAdvice: "કૃષિ હવામાન સલાહ",
    temp: "તાપમાન",
    humidity: "ભેજનું પ્રમાણ",
    rainfallProb: "વરસાદની શક્યતા",
    wind: "પવનની ગતિ",
    confidence: "વિશ્વાસ સ્તર",
    pathogen: "રોગકારક ફૂગ/જીવાત",
    symptoms: "રોગના લક્ષણો",
    prevention: "અટકાવવાના પગલાં",
    medicine: "ભલામણ કરેલ દવા/જંતુનાશક",
    dosage: "દવાની માત્રા",
    instructions: "ઉપયોગ કરવાની રીત",
    fertilizer: "ખાતરમાં ફેરફારની સલાહ",
    irrigation: "સ્માર્ટ પિયત સલાહ",
    printReport: "રિપોર્ટ પ્રિન્ટ કરો",
    listenReport: "ભલામણો સાંભળો",
    uploadTitle: "પાકના પાનનો ફોટો સ્કેન કરો",
    uploadDesc: "ફોટો ખેંચો, ડ્રેગ કરો અથવા ગેલેરીમાંથી અપલોડ કરવા ક્લિક કરો",
    sampleCrops: "તરત જ તપાસ માટે નમૂના પર ક્લિક કરો",
    analyzing: "એઆઈ પાકની તંદુરસ્તી ચકાસી રહ્યું છે...",
    selectCrop: "પાકનો પ્રકાર પસંદ કરો",
    apmcPrices: "એપીએમસી (APMC) બજાર ભાવો",
    minPrice: "ન્યૂનતમ ભાવ",
    maxPrice: "મહત્તમ ભાવ",
    modalPrice: "સરેરાશ ભાવ",
    lastUpdated: "છેલ્લે અપડેટ",
    searchCrop: "પાક શોધો",
    viewDetails: "વિગત જુઓ",
    benefits: "યોજનાના લાભો",
    eligibility: "પાત્રતા / લાયકાત",
    applyNow: "અધિકૃત લિંક પર જાઓ",
    chatPlaceholder: "કૃષિ બોટને પૂછો... (દા.ત. ટામેટાના સુકારાની દવા)",
    send: "મોકલો",
    speak: "બોલો",
    speaking: "બોલી રહ્યું છે...",
    listening: "સાંભળી રહ્યું છે...",
    saveProfile: "ખેડૂત પ્રોફાઇલ સાચવો",
    profileSuccess: "પ્રોફાઇલ સફળતાપૂર્વક સાચવવામાં આવી!",
    activeFarmers: "ગામના સક્રિય ખેડૂતો",
    averageYield: "સરેરાશ તંદુરસ્ત ઉપજ",
    cropHealthIndex: "પાક તંદુરસ્તી સૂચકાંક",
    diagnoseNew: "પાન તપાસો",
    voicePrompt: "તમારી ભાષામાં બોલવા માટે માઇક દબાવો",
    healthyLeaf: "તંદુરસ્ત પાન",
    earlyBlight: "ટામેટાનો આગોતરો સુકારો",
    lateBlight: "ટામેટાનો મોડો સુકારો",
    riceBlast: "ડાંગરનો કરમોજી રોગ",
    cottonSpot: "કપાસના પાનના ટપકાં",
    healthyDesc: "લીલું તંદુરસ્ત પાન",
    blightDesc: "કથ્થઈ/પીળા ચક્રો વાળા ડાઘ",
    blastDesc: "ત્રાક આકારના રાખોડી ડાઘ",
    cottonDesc: "જાંબલી કિનારીવાળા ટપકાં",
    warningBanner: "કૃપા કરીને ખાતરી કરો કે તમારું ફાસ્ટએપીઆઈ બેકએન્ડ http://localhost:8000 પર ચાલુ છે",
    state: "રાજ્ય",
    district: "જિલ્લો",
    taluka: "ગામ/તાલુકો",
    farmerName: "ખેડૂતનું નામ"
  }
};

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [lang, setLang] = useState('en');
  const [darkMode, setDarkMode] = useState(false);
  const [backendError, setBackendError] = useState(false);
  
  // Farmer Profile State
  const [profile, setProfile] = useState({
    name: "Rajesh Kumar",
    location: "Anand",
    state: "Gujarat",
    district: "Anand",
    soil_type: "Loamy Soil",
    land_size: 2.5,
    crops_grown: ["Tomato", "Rice", "Cotton"]
  });
  const [profileSuccessMsg, setProfileSuccessMsg] = useState(false);

  // Agricultural Data States
  const [weather, setWeather] = useState(null);
  const [marketPrices, setMarketPrices] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [reports, setReports] = useState([]);
  const [priceSearch, setPriceSearch] = useState('');

  // Disease Detection States
  const [detectCrop, setDetectCrop] = useState('Tomato');
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [currentReport, setCurrentReport] = useState(null);

  // Chatbot States
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const chatEndRef = useRef(null);

  // Apply dark mode class to body
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Fetch initial profile, weather, prices, schemes, and reports on startup
  useEffect(() => {
    fetchProfile();
    fetchSchemes();
    fetchReports();
  }, []);

  // Fetch weather and market prices whenever profile location changes
  useEffect(() => {
    if (profile.state && profile.district) {
      fetchWeather();
      fetchMarketPrices();
    }
  }, [profile.state, profile.district]);

  // Scroll to bottom of chat when new message arrives
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/profile`);
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setBackendError(false);
      }
    } catch (e) {
      console.error("Failed to fetch profile. Backend offline?", e);
      setBackendError(true);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/api/profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setProfileSuccessMsg(true);
        setTimeout(() => setProfileSuccessMsg(false), 3000);
        setBackendError(false);
      }
    } catch (e) {
      console.error(e);
      setBackendError(true);
    }
  };

  const fetchWeather = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/weather?state=${profile.state}&district=${profile.district}`);
      if (res.ok) {
        const data = await res.json();
        setWeather(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchMarketPrices = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/market-prices?state=${profile.state}`);
      if (res.ok) {
        const data = await res.json();
        setMarketPrices(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchSchemes = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/schemes`);
      if (res.ok) {
        const data = await res.json();
        setSchemes(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchReports = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/reports`);
      if (res.ok) {
        const data = await res.json();
        setReports(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Handle Image Upload & Disease Detection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerDiseaseScan = async (fileToUpload, filename = "image.png") => {
    setIsDetecting(true);
    setCurrentReport(null);
    const formData = new FormData();
    formData.append('file', fileToUpload, filename);
    formData.append('crop_type', detectCrop);

    try {
      const res = await fetch(`${API_BASE}/api/detect`, {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentReport(data);
        fetchReports(); // Refresh history list
        setBackendError(false);
        // Automatically speak out the summary of the report
        speakRecommendation(data);
      } else {
        alert("Detection failed. Please check the image format.");
      }
    } catch (e) {
      console.error(e);
      setBackendError(true);
    } finally {
      setIsDetecting(false);
    }
  };

  const handleSubmitScan = (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    triggerDiseaseScan(selectedFile, selectedFile.name);
  };

  // Generate a mock canvas leaf blob and run detection instantly
  const testSampleCrop = (keyword, cropName) => {
    setDetectCrop(cropName);
    const canvas = document.createElement('canvas');
    canvas.width = 100;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    
    // Draw leaf shape based on sample
    ctx.fillStyle = '#2e7d32';
    ctx.beginPath();
    ctx.moveTo(50, 10);
    ctx.quadraticCurveTo(80, 40, 50, 90);
    ctx.quadraticCurveTo(20, 40, 50, 10);
    ctx.fill();

    if (keyword !== 'healthy') {
      // Draw diseased spots
      ctx.fillStyle = keyword === 'rice_blast' ? '#9e9e9e' : '#795548';
      ctx.beginPath();
      ctx.arc(50, 45, 8, 0, Math.PI * 2);
      ctx.arc(40, 60, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    canvas.toBlob((blob) => {
      const filename = `${cropName.toLowerCase()}_${keyword}.png`;
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(blob);
      triggerDiseaseScan(blob, filename);
    }, 'image/png');
  };

  // Text-To-Speech (TTS) Voice Synthesis
  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      // Stop any active speech first
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Select browser voice matching current language
      if (lang === 'hi') {
        utterance.lang = 'hi-IN';
      } else if (lang === 'gu') {
        utterance.lang = 'gu-IN';
      } else {
        utterance.lang = 'en-US';
      }
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text to speech is not supported in this browser.");
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const speakRecommendation = (report) => {
    const name = report.disease[lang];
    const crop = report.crop;
    const confidence = Math.round(report.confidence * 100);
    const symptoms = report.symptoms[lang].slice(0, 2).join(". ");
    const medicine = report.medicine.name[lang];
    const dosage = report.medicine.dosage[lang];

    let textToSpeak = "";
    if (lang === 'hi') {
      textToSpeak = `असिस्टेंट रिपोर्ट: आपकी ${crop} की पत्ती में ${name} का पता चला है, जिसकी विश्वसनीयता ${confidence} प्रतिशत है। मुख्य लक्षण हैं: ${symptoms}। हम ${medicine} की सिफारिश करते हैं। इसकी खुराक ${dosage} है।`;
    } else if (lang === 'gu') {
      textToSpeak = `અસિસ્ટન્ટ રિપોર્ટ: તમારા ${crop} ના પાનમાં ${name} હોવાનું જણાયું છે, જેની ચોકસાઈ ${confidence} ટકા છે. મુખ્ય લક્ષણો છે: ${symptoms}. અમે દવા ${medicine} ની ભલામણ કરીએ છીએ. તેની માત્રા ${dosage} છે.`;
    } else {
      textToSpeak = `Assistant report: We detected ${name} in your ${crop} leaf with a confidence of ${confidence} percent. The key symptoms are: ${symptoms}. We recommend applying ${medicine}. The dosage is ${dosage}.`;
    }
    speakText(textToSpeak);
  };

  // Speech-To-Text (STT) Voice Recognition for Chatbot
  const startListeningChat = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Try Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'hi' ? 'hi-IN' : lang === 'gu' ? 'gu-IN' : 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel(); // Stop talking while listening
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (e) => {
      console.error("Speech recognition error:", e);
      setIsListening(false);
    };

    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setChatInput(transcript);
      // Auto-send voice queries
      handleSendChatMessage(transcript);
    };

    recognition.start();
  };

  // Chat Bot Messaging
  const handleSendChatMessage = async (overrideMessage = null) => {
    const msg = overrideMessage || chatInput;
    if (!msg.trim()) return;

    // Append user message
    const userMsg = { sender: 'user', text: msg, time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, language: lang })
      });
      if (res.ok) {
        const data = await res.json();
        const assistantMsg = { 
          sender: 'assistant', 
          text: data.reply, 
          time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
        };
        setChatMessages(prev => [...prev, assistantMsg]);
        speakText(data.reply); // Read out chat reply
        setBackendError(false);
      }
    } catch (e) {
      console.error(e);
      setBackendError(true);
    }
  };

  const handleQuickReply = (text) => {
    handleSendChatMessage(text);
  };

  // Print friendly view
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={`app-container ${darkMode ? 'dark' : ''}`}>
      {/* Sidebar - Desktop */}
      <aside className="sidebar">
        <div className="logo-container">
          <Sprout className="logo-icon" />
          <h1 className="logo-text">
            {T[lang].title}
            <span>{T[lang].subtitle}</span>
          </h1>
        </div>
        
        <ul className="nav-links">
          <li>
            <div className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
              <LayoutDashboard /> {T[lang].dashboard}
            </div>
          </li>
          <li>
            <div className={`nav-item ${activeTab === 'disease' ? 'active' : ''}`} onClick={() => setActiveTab('disease')}>
              <Sprout /> {T[lang].diseaseDoctor}
            </div>
          </li>
          <li>
            <div className={`nav-item ${activeTab === 'weather' ? 'active' : ''}`} onClick={() => setActiveTab('weather')}>
              <CloudSun /> {T[lang].weather}
            </div>
          </li>
          <li>
            <div className={`nav-item ${activeTab === 'prices' ? 'active' : ''}`} onClick={() => setActiveTab('prices')}>
              <IndianRupee /> {T[lang].marketPrices}
            </div>
          </li>
          <li>
            <div className={`nav-item ${activeTab === 'schemes' ? 'active' : ''}`} onClick={() => setActiveTab('schemes')}>
              <BookOpen /> {T[lang].schemes}
            </div>
          </li>
          <li>
            <div className={`nav-item ${activeTab === 'chat' ? 'active' : ''}`} onClick={() => setActiveTab('chat')}>
              <MessageSquare /> {T[lang].chatbot}
            </div>
          </li>
          <li>
            <div className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
              <User /> {T[lang].profile}
            </div>
          </li>
        </ul>

        {/* Dark Mode toggle inside sidebar footer */}
        <div style={{ marginTop: 'auto', display: 'flex', gap: '0.5rem', justifyContent: 'space-between', alignItems: 'center' }}>
          <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <select className="lang-select" value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="gu">ગુજરાતી</option>
          </select>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sprout style={{ color: 'var(--primary)' }} />
          <h2 style={{ fontSize: '1.15rem' }}>{T[lang].title}</h2>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <select className="lang-select" value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="en">EN</option>
            <option value="hi">हिन्दी</option>
            <option value="gu">ગુજ</option>
          </select>
          <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav">
        <div className={`mobile-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
          <LayoutDashboard />
          <span>{T[lang].dashboard}</span>
        </div>
        <div className={`mobile-nav-item ${activeTab === 'disease' ? 'active' : ''}`} onClick={() => setActiveTab('disease')}>
          <Sprout />
          <span>Doctor</span>
        </div>
        <div className={`mobile-nav-item ${activeTab === 'weather' ? 'active' : ''}`} onClick={() => setActiveTab('weather')}>
          <CloudSun />
          <span>{T[lang].weather}</span>
        </div>
        <div className={`mobile-nav-item ${activeTab === 'chat' ? 'active' : ''}`} onClick={() => setActiveTab('chat')}>
          <MessageSquare />
          <span>Chat</span>
        </div>
        <div className={`mobile-nav-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
          <User />
          <span>Profile</span>
        </div>
      </nav>

      {/* Main Content Pane */}
      <main className="main-content">
        
        {/* Backend Warning Banner if offline */}
        {backendError && (
          <div className="no-print" style={{ 
            backgroundColor: 'rgba(211, 47, 47, 0.1)', 
            color: 'var(--danger)', 
            border: '1px solid var(--danger)', 
            borderRadius: 'var(--radius-sm)', 
            padding: '0.75rem 1rem', 
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 500,
            fontSize: '0.85rem'
          }}>
            <AlertTriangle size={18} />
            <span>{T[lang].warningBanner}</span>
          </div>
        )}

        {/* HEADER ACTIONS - Desktop */}
        <div className="header-actions">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginRight: 'auto' }}>
            <MapPin size={18} style={{ color: 'var(--primary)' }} />
            <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>
              {profile.location}, {profile.district}, {profile.state}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {isSpeaking ? (
              <button className="btn btn-secondary btn-icon" onClick={stopSpeaking} style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} title="Stop Audio">
                <Volume2 style={{ animation: 'pulseGlow 1s infinite ease-in-out' }} />
              </button>
            ) : null}
          </div>
        </div>

        {/* ==================== TAB: DASHBOARD ==================== */}
        {activeTab === 'dashboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Farmer Welcome banner */}
            <div className="card" style={{ 
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)', 
              color: 'var(--text-inverse)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{ zIndex: 2, position: 'relative' }}>
                <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff', marginBottom: '0.5rem' }}>
                  <Sparkles size={12} style={{ marginRight: '0.25rem' }} /> Smart Village Portal
                </span>
                <h2 style={{ color: '#ffffff', fontSize: '2rem', marginBottom: '0.5rem' }}>
                  {lang === 'hi' ? `राम राम, ${profile.name}!` : lang === 'gu' ? `રામ રામ, ${profile.name}!` : `Welcome Back, ${profile.name}!`}
                </h2>
                <p style={{ color: 'rgba(255, 255, 255, 0.8)', maxWidth: '600px', fontSize: '0.95rem' }}>
                  {lang === 'hi' ? 'अपने खेतों की देखरेख करें, बीमारियों को एआई से पहचानें, आज का मौसम जानें और सीधे फसल मंडियों के भाव ट्रैक करें।' : lang === 'gu' ? 'તમારા ખેતરોની સંભાળ રાખો, રોગોને એઆઈ થી ઓળખો, આજનું હવામાન જાણો અને સીધા પાકના બજાર ભાવો ટ્રેક કરો.' : 'Monitor your fields, diagnose plant diseases with AI, check current weather parameters, and track live APMC crop pricing.'}
                </p>
                <button className="btn btn-primary" style={{ backgroundColor: 'var(--secondary)', color: '#000', marginTop: '1.25rem' }} onClick={() => setActiveTab('disease')}>
                  {T[lang].diagnoseNew}
                </button>
              </div>
              <Sprout style={{ 
                position: 'absolute', 
                right: '-20px', 
                bottom: '-20px', 
                width: '180px', 
                height: '180px', 
                color: 'rgba(255,255,255,0.06)' 
              }} />
            </div>

            {/* Quick Stats Grid */}
            <div className="grid-3">
              <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ padding: '0.75rem', backgroundColor: 'var(--primary-glow)', borderRadius: 'var(--radius-sm)', color: 'var(--primary)' }}>
                  <User size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{T[lang].activeFarmers}</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>142</div>
                </div>
              </div>
              <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(245, 124, 0, 0.1)', borderRadius: 'var(--radius-sm)', color: 'var(--warning)' }}>
                  <Sprout size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{T[lang].averageYield}</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>88.4%</div>
                </div>
              </div>
              <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(2, 136, 209, 0.1)', borderRadius: 'var(--radius-sm)', color: 'var(--info)' }}>
                  <Activity size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{T[lang].cropHealthIndex}</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>9.2/10</div>
                </div>
              </div>
            </div>

            {/* Dashboard Content split */}
            <div className="grid-2">
              {/* Weather Widget */}
              {weather ? (
                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="card-title" style={{ justifyContent: 'space-between' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                      <CloudSun style={{ color: 'var(--primary)' }} /> {T[lang].weather}
                    </span>
                    <span className="badge badge-info">{weather.current.condition}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: '3rem', fontWeight: 800 }}>{weather.current.temp}°C</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{weather.location}</div>
                    </div>
                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <div>{T[lang].humidity}: <strong>{weather.current.humidity}%</strong></div>
                      <div>{T[lang].rainfallProb}: <strong>{weather.current.rainfall_probability}%</strong></div>
                      <div>{T[lang].wind}: <strong>{weather.current.wind_speed} km/h</strong></div>
                    </div>
                  </div>
                  <div style={{ 
                    padding: '0.75rem 1rem', 
                    backgroundColor: 'var(--primary-glow)', 
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.85rem',
                    borderLeft: '4px solid var(--primary)',
                    lineHeight: 1.4
                  }}>
                    <strong>{T[lang].weatherAdvice}:</strong> {weather.agricultural_advice[lang]}
                  </div>
                </div>
              ) : (
                <div className="card shimmer" style={{ height: '220px' }}></div>
              )}

              {/* Crop Price Ticker */}
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h3 className="card-title">
                  <IndianRupee style={{ color: 'var(--primary)' }} /> Live APMC Price Ticker ({profile.state})
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: '180px' }}>
                  {marketPrices.slice(0, 4).map((item, idx) => (
                    <div key={idx} style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      paddingBottom: '0.5rem', 
                      borderBottom: '1px solid var(--border)' 
                    }}>
                      <div>
                        <strong style={{ color: 'var(--text-main)' }}>{item.crop}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>{item.market}</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontWeight: 700, color: 'var(--primary)' }}>₹{item.modal_price}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>per {item.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Crop Health Analytics Chart */}
            <div className="card">
              <h3 className="card-title" style={{ marginBottom: '1.5rem' }}>
                <Activity style={{ color: 'var(--primary)' }} /> Crop Health Diagnosis Trends
              </h3>
              {/* Custom SVG Line Chart */}
              <div style={{ width: '100%', height: '200px', position: 'relative' }}>
                <svg viewBox="0 0 500 200" width="100%" height="100%">
                  {/* Grid Lines */}
                  <line x1="40" y1="20" x2="480" y2="20" stroke="var(--border)" strokeWidth="1" strokeDasharray="4" />
                  <line x1="40" y1="70" x2="480" y2="70" stroke="var(--border)" strokeWidth="1" strokeDasharray="4" />
                  <line x1="40" y1="120" x2="480" y2="120" stroke="var(--border)" strokeWidth="1" strokeDasharray="4" />
                  <line x1="40" y1="170" x2="480" y2="170" stroke="var(--border)" strokeWidth="1" />
                  
                  {/* Chart Path */}
                  <path 
                    d="M 40 160 Q 120 110 200 130 T 360 60 T 480 40" 
                    fill="none" 
                    stroke="var(--primary)" 
                    strokeWidth="3" 
                    strokeLinecap="round"
                  />
                  <path 
                    d="M 40 160 Q 120 110 200 130 T 360 60 T 480 40 L 480 170 L 40 170 Z" 
                    fill="var(--primary-glow)" 
                    opacity="0.3"
                  />
                  
                  {/* Points */}
                  <circle cx="40" cy="160" r="5" fill="var(--primary)" />
                  <circle cx="150" cy="120" r="5" fill="var(--primary)" />
                  <circle cx="270" cy="90" r="5" fill="var(--primary)" />
                  <circle cx="380" cy="55" r="5" fill="var(--primary)" />
                  <circle cx="480" cy="40" r="5" fill="var(--primary)" />

                  {/* Labels */}
                  <text x="40" y="190" fill="var(--text-muted)" fontSize="10" textAnchor="middle">Apr</text>
                  <text x="150" y="190" fill="var(--text-muted)" fontSize="10" textAnchor="middle">May</text>
                  <text x="270" y="190" fill="var(--text-muted)" fontSize="10" textAnchor="middle">Jun</text>
                  <text x="380" y="190" fill="var(--text-muted)" fontSize="10" textAnchor="middle">Jul</text>
                  <text x="480" y="190" fill="var(--text-muted)" fontSize="10" textAnchor="end">Aug</text>

                  {/* Y Axis Labels */}
                  <text x="30" y="24" fill="var(--text-muted)" fontSize="10" textAnchor="end">100%</text>
                  <text x="30" y="74" fill="var(--text-muted)" fontSize="10" textAnchor="end">75%</text>
                  <text x="30" y="124" fill="var(--text-muted)" fontSize="10" textAnchor="end">50%</text>
                  <text x="30" y="174" fill="var(--text-muted)" fontSize="10" textAnchor="end">25%</text>
                </svg>
              </div>
            </div>

            {/* Past Diagnosis List */}
            <div className="card">
              <h3 className="card-title">{T[lang].recentReports}</h3>
              {reports.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {reports.slice(0, 4).map((report, index) => (
                    <div key={index} style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between', 
                      padding: '0.75rem', 
                      backgroundColor: 'var(--bg-app)', 
                      border: '1px solid var(--border)', 
                      borderRadius: 'var(--radius-sm)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <img 
                          src={report.image_path.startsWith('/') ? `${API_BASE}${report.image_path}` : report.image_path} 
                          alt="Crop leaf" 
                          style={{ width: '45px', height: '45px', borderRadius: '4px', objectFit: 'cover', border: '1px solid var(--border)' }} 
                        />
                        <div>
                          <strong>{report.disease[lang]}</strong>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>
                            {report.crop} • {new Date(report.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span className={`badge ${report.disease.en.includes('Healthy') ? 'badge-success' : 'badge-danger'}`}>
                          {Math.round(report.confidence * 100)}% Match
                        </span>
                        <button className="btn btn-secondary btn-icon" style={{ padding: '0.25rem' }} onClick={() => {
                          setCurrentReport(report);
                          setActiveTab('disease');
                        }}>
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
                  {T[lang].noReports}
                </p>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB: DISEASE DETECTION ==================== */}
        {activeTab === 'disease' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="card">
              <h2 className="card-title">
                <Sprout style={{ color: 'var(--primary)' }} /> {T[lang].diseaseDoctor}
              </h2>
              
              <div className="grid-2" style={{ gap: '2rem', marginTop: '1rem' }}>
                {/* Form Upload Area */}
                <div>
                  <form onSubmit={handleSubmitScan} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div className="form-group">
                      <label className="form-label">{T[lang].selectCrop}</label>
                      <select 
                        className="input-field" 
                        value={detectCrop} 
                        onChange={(e) => setDetectCrop(e.target.value)}
                      >
                        <option value="Tomato">Tomato (टमाटर / ટામેટા)</option>
                        <option value="Rice">Rice (धान / ડાંગર)</option>
                        <option value="Cotton">Cotton (कपास / કપાસ)</option>
                        <option value="Apple">Apple (सेब / સફરજન)</option>
                      </select>
                    </div>

                    <div style={{
                      border: '2px dashed var(--border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '2rem 1.5rem',
                      textAlign: 'center',
                      cursor: 'pointer',
                      backgroundColor: 'var(--bg-app)',
                      position: 'relative'
                    }}>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          opacity: 0,
                          cursor: 'pointer'
                        }}
                      />
                      <Upload size={36} style={{ color: 'var(--primary)', marginBottom: '0.75rem' }} />
                      <h4 style={{ marginBottom: '0.25rem' }}>{T[lang].uploadTitle}</h4>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{T[lang].uploadDesc}</p>
                    </div>

                    {imagePreview && (
                      <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                        <img 
                          src={imagePreview} 
                          alt="Leaf preview" 
                          style={{ maxWidth: '100%', maxHeight: '180px', borderRadius: 'var(--radius-sm)', objectFit: 'contain', border: '1px solid var(--border)' }} 
                        />
                      </div>
                    )}

                    <button 
                      type="submit" 
                      className="btn btn-primary" 
                      disabled={!selectedFile || isDetecting}
                      style={{ width: '100%', marginTop: '1rem' }}
                    >
                      {isDetecting ? T[lang].analyzing : T[lang].detectDisease}
                    </button>
                  </form>
                </div>

                {/* Sample leaf presets */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <h4 style={{ fontWeight: 600 }}>{T[lang].sampleCrops}</h4>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div className="card" style={{ padding: '0.75rem 1rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} onClick={() => testSampleCrop('healthy', 'Tomato')}>
                      <div>
                        <strong>{T[lang].healthyLeaf}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>{T[lang].healthyDesc}</span>
                      </div>
                      <span className="badge badge-success">Healthy</span>
                    </div>

                    <div className="card" style={{ padding: '0.75rem 1rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} onClick={() => testSampleCrop('early_blight', 'Tomato')}>
                      <div>
                        <strong>{T[lang].earlyBlight}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>{T[lang].blightDesc}</span>
                      </div>
                      <span className="badge badge-danger">Blight</span>
                    </div>

                    <div className="card" style={{ padding: '0.75rem 1rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} onClick={() => testSampleCrop('rice_blast', 'Rice')}>
                      <div>
                        <strong>{T[lang].riceBlast}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>{T[lang].blastDesc}</span>
                      </div>
                      <span className="badge badge-danger">Blast</span>
                    </div>

                    <div className="card" style={{ padding: '0.75rem 1rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} onClick={() => testSampleCrop('cotton_spot', 'Cotton')}>
                      <div>
                        <strong>{T[lang].cottonSpot}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>{T[lang].cottonDesc}</span>
                      </div>
                      <span className="badge badge-danger">Leaf Spot</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Analysis Result Report */}
            {currentReport && (
              <div className="card" id="printable-report" style={{ borderTop: '6px solid var(--primary)' }}>
                {/* Printable Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                  <div>
                    <span className="badge badge-success" style={{ marginBottom: '0.5rem' }}>AI Diagnosis Report</span>
                    <h2 style={{ fontSize: '1.75rem' }}>{currentReport.disease[lang]}</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      Crop: <strong>{currentReport.crop}</strong> • {T[lang].confidence}: <strong>{Math.round(currentReport.confidence * 100)}%</strong>
                    </p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{T[lang].pathogen}: {currentReport.pathogen}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }} className="no-print">
                    <button className="btn btn-secondary" onClick={() => speakRecommendation(currentReport)}>
                      <Volume2 size={16} /> {T[lang].listenReport}
                    </button>
                    <button className="btn btn-secondary" onClick={handlePrint}>
                      <Printer size={16} /> {T[lang].printReport}
                    </button>
                  </div>
                </div>

                <div className="grid-2" style={{ gap: '1.5rem' }}>
                  {/* Left Column: Image preview and symptoms */}
                  <div>
                    <img 
                      src={currentReport.image_path.startsWith('/') ? `${API_BASE}${currentReport.image_path}` : currentReport.image_path} 
                      alt="Diagnosed crop leaf" 
                      style={{ width: '100%', maxHeight: '240px', borderRadius: 'var(--radius-md)', objectFit: 'cover', marginBottom: '1rem', border: '1px solid var(--border)' }} 
                    />
                    
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <AlertTriangle size={18} style={{ color: 'var(--warning)' }} /> {T[lang].symptoms}
                    </h3>
                    <ul style={{ paddingLeft: '1.25rem', fontSize: '0.9rem', lineHeight: 1.5, color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      {currentReport.symptoms[lang].map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Right Column: Recommendations */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    
                    {/* Prevention */}
                    <div>
                      <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>{T[lang].prevention}</h3>
                      <ul style={{ paddingLeft: '1.25rem', fontSize: '0.9rem', lineHeight: 1.5, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                        {currentReport.prevention[lang].map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Medicine */}
                    <div style={{ padding: '1rem', backgroundColor: 'var(--primary-glow)', borderRadius: 'var(--radius-sm)', borderLeft: '4px solid var(--primary)' }}>
                      <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>{T[lang].medicine}</h3>
                      <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--primary-dark)' }}>{currentReport.medicine.name[lang]}</p>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.5rem', fontSize: '0.8rem' }}>
                        <div><strong>{T[lang].dosage}:</strong> {currentReport.medicine.dosage[lang]}</div>
                        <div><strong>{T[lang].instructions}:</strong> {currentReport.medicine.instructions[lang]}</div>
                      </div>
                    </div>

                    {/* Fertilizer & Irrigation recommendations */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div style={{ padding: '0.75rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
                        <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{T[lang].fertilizer}</h4>
                        <p style={{ fontSize: '0.85rem', lineHeight: 1.4 }}>{currentReport.fertilizer[lang]}</p>
                      </div>
                      <div style={{ padding: '0.75rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
                        <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{T[lang].irrigation}</h4>
                        <p style={{ fontSize: '0.85rem', lineHeight: 1.4 }}>{currentReport.irrigation[lang]}</p>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB: WEATHER ==================== */}
        {activeTab === 'weather' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {weather ? (
              <>
                {/* Weather Banner */}
                <div className="card" style={{ 
                  background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', 
                  color: 'var(--text-inverse)',
                  position: 'relative'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff', marginBottom: '0.5rem' }}>Live Regional Station</span>
                      <h2 style={{ color: '#ffffff', fontSize: '2rem' }}>{weather.location}</h2>
                      <p style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.85rem' }}>Agricultural Advisory active for today</p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                      <CloudSun size={48} style={{ color: '#ffb300' }} />
                      <span style={{ fontSize: '1rem', fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>{weather.current.condition}</span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: '1.5rem' }}>
                    <div>
                      <span style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.7)' }}>{T[lang].temp}</span>
                      <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{weather.current.temp}°C</div>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.7)' }}>{T[lang].humidity}</span>
                      <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{weather.current.humidity}%</div>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.7)' }}>{T[lang].rainfallProb}</span>
                      <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{weather.current.rainfall_probability}%</div>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.7)' }}>{T[lang].wind}</span>
                      <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{weather.current.wind_speed} km/h</div>
                    </div>
                  </div>
                </div>

                {/* Weather Warning / Advisory */}
                <div className="card" style={{ 
                  backgroundColor: weather.current.rainfall_probability > 70 ? 'rgba(211, 47, 47, 0.08)' : 'var(--primary-glow)', 
                  borderLeft: '5px solid', 
                  borderColor: weather.current.rainfall_probability > 70 ? 'var(--danger)' : 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem'
                }}>
                  {weather.current.rainfall_probability > 70 ? <AlertTriangle size={24} style={{ color: 'var(--danger)' }} /> : <CheckCircle2 size={24} style={{ color: 'var(--primary)' }} />}
                  <div>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{T[lang].weatherAdvice}</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{weather.agricultural_advice[lang]}</p>
                  </div>
                </div>

                {/* 5-Day Forecast Grid */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>5-Day Agricultural Forecast</h3>
                  <div className="grid-5" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
                    {weather.forecast.map((day, idx) => (
                      <div key={idx} className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', padding: '1rem 0.5rem', textAlign: 'center' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>{day.day}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{day.date}</span>
                        
                        {/* Forecast Icon mapping */}
                        <CloudSun size={28} style={{ 
                          color: day.rainfall_probability > 70 ? '#1976d2' : day.rainfall_probability > 40 ? '#0288d1' : '#ffb300',
                          margin: '0.25rem 0'
                        }} />
                        
                        <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{day.temp}°C</div>
                        <div style={{ fontSize: '0.75rem' }}>
                          Rain: <strong style={{ color: 'var(--primary)' }}>{day.rainfall_probability}%</strong>
                        </div>
                        <span className="badge" style={{ 
                          fontSize: '0.6rem', 
                          padding: '0.1rem 0.4rem', 
                          backgroundColor: 'var(--bg-app)', 
                          marginTop: '0.25rem' 
                        }}>{day.condition}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="card shimmer" style={{ height: '350px' }}></div>
            )}
          </div>
        )}

        {/* ==================== TAB: MARKET PRICES ==================== */}
        {activeTab === 'prices' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <h2 className="card-title" style={{ marginBottom: '0.25rem' }}>
                    <IndianRupee style={{ color: 'var(--primary)' }} /> {T[lang].apmcPrices}
                  </h2>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Live updates for {profile.state} state markets</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', width: '300px', maxWidth: '100%' }}>
                  <Search size={18} style={{ color: 'var(--text-muted)', position: 'absolute', marginLeft: '10px' }} />
                  <input 
                    type="text" 
                    placeholder={T[lang].searchCrop} 
                    className="input-field" 
                    value={priceSearch} 
                    onChange={(e) => setPriceSearch(e.target.value)}
                    style={{ width: '100%', paddingLeft: '2.25rem' }}
                  />
                </div>
              </div>

              {/* APMC Prices Table */}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                      <th style={{ padding: '0.75rem 1rem' }}>Crop</th>
                      <th style={{ padding: '0.75rem 1rem' }}>APMC Market</th>
                      <th style={{ padding: '0.75rem 1rem' }}>{T[lang].minPrice}</th>
                      <th style={{ padding: '0.75rem 1rem' }}>{T[lang].maxPrice}</th>
                      <th style={{ padding: '0.75rem 1rem' }}>{T[lang].modalPrice}</th>
                      <th style={{ padding: '0.75rem 1rem' }}>{T[lang].lastUpdated}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {marketPrices
                      .filter(item => item.crop.toLowerCase().includes(priceSearch.toLowerCase()) || item.market.toLowerCase().includes(priceSearch.toLowerCase()))
                      .map((item, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '1rem', fontWeight: 600 }}>{item.crop}</td>
                          <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{item.market}</td>
                          <td style={{ padding: '1rem' }}>₹{item.min_price}</td>
                          <td style={{ padding: '1rem' }}>₹{item.max_price}</td>
                          <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--primary)' }}>₹{item.modal_price}</td>
                          <td style={{ padding: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.last_updated}</td>
                        </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB: GOVERNMENT SCHEMES ==================== */}
        {activeTab === 'schemes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.5rem', fontWeight: 700 }}>
                <BookOpen style={{ color: 'var(--primary)' }} /> {T[lang].schemes}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Financial benefits, agricultural subsidies, and crop insurance schemes provided by the government</p>
            </div>

            <div className="grid-2">
              {schemes.map((scheme, idx) => (
                <div key={idx} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', justifyContent: 'space-between' }}>
                  <div>
                    <span className="badge badge-info" style={{ marginBottom: '0.5rem' }}>Active Scheme</span>
                    <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-dark)', marginBottom: '0.5rem' }}>{scheme.name[lang]}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.4, marginBottom: '1rem' }}>{scheme.description[lang]}</p>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                      <div><strong>{T[lang].benefits}:</strong> {scheme.benefits[lang]}</div>
                      <div><strong>{T[lang].eligibility}:</strong> {scheme.eligibility[lang]}</div>
                    </div>
                  </div>

                  <a href={scheme.link} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ textDecoration: 'none', textAlign: 'center', width: '100%', marginTop: '0.5rem' }}>
                    {T[lang].applyNow}
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB: CHATBOT ==================== */}
        {activeTab === 'chat' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="chat-window">
              {/* Chat Header */}
              <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--primary-glow)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MessageSquare style={{ color: 'var(--primary)' }} />
                  <div>
                    <h3 style={{ fontSize: '1rem' }}>Krishi Doctor AI Assistant</h3>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Online • Ask anything in {lang === 'hi' ? 'हिन्दी' : lang === 'gu' ? 'ગુજરાતી' : 'English'}</span>
                  </div>
                </div>
                
                {/* Microphone / Speech Control */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className={`btn btn-secondary btn-icon ${isListening ? 'speaking' : ''}`} style={{ 
                    borderColor: isListening ? 'var(--danger)' : 'var(--primary)', 
                    color: isListening ? 'var(--danger)' : 'var(--primary)',
                    backgroundColor: isListening ? 'rgba(211,47,47,0.1)' : 'transparent'
                  }} onClick={startListeningChat} title={T[lang].speak}>
                    {isListening ? <MicOff style={{ animation: 'pulseGlow 1s infinite' }} /> : <Mic />}
                  </button>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="chat-messages">
                {/* Welcome message */}
                <div className="chat-bubble chat-bubble-assistant">
                  <p>{T[lang].voicePrompt}</p>
                  <p style={{ marginTop: '0.25rem' }}>
                    {lang === 'hi' 
                      ? "नमस्ते! मैं आपका कृषिमित्र हूँ। टमाटर झुलसा रोग, धान के रोग, उचित खाद या सरकारी योजनाओं के बारे में पूछें।" 
                      : lang === 'gu' 
                        ? "નમસ્તે! હું તમારો કૃષિમિત્ર છું. ટામેટાનો સુકારો, ડાંગરના રોગો, યોગ્ય ખાતર અથવા સરકારી યોજનાઓ વિશે પૂછો." 
                        : "Hello! I am your Krishi assistant. Ask me about crop diseases, fertilizers, weather advisory, or schemes."}
                  </p>
                </div>

                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`chat-bubble ${msg.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-assistant'}`}>
                    <p>{msg.text}</p>
                    <span style={{ fontSize: '0.65rem', color: msg.sender === 'user' ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)', display: 'block', textAlign: 'right', marginTop: '0.25rem' }}>
                      {msg.time}
                    </span>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Quick Reply Badges */}
              <div style={{ padding: '0.5rem 1rem', display: 'flex', gap: '0.5rem', overflowX: 'auto', borderTop: '1px solid var(--border)', backgroundColor: 'var(--bg-app)' }}>
                <span className="badge" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text-main)' }} onClick={() => handleQuickReply(lang === 'hi' ? "टमाटर रोग निवारण" : lang === 'gu' ? "ટામેટા રોગ નિયંત્રણ" : "tomato early blight treatment")}>
                  {lang === 'hi' ? "टमाटर रोग निवारण" : lang === 'gu' ? "ટામેટા રોગ" : "Tomato Blight"}
                </span>
                <span className="badge" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text-main)' }} onClick={() => handleQuickReply(lang === 'hi' ? "पीएम किसान योजना" : lang === 'gu' ? "પીએમ કિસાન યોજના" : "tell me about pm kisan scheme")}>
                  {lang === 'hi' ? "पीएम किसान योजना" : lang === 'gu' ? "પીએમ કિસાન" : "PM-KISAN Scheme"}
                </span>
                <span className="badge" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text-main)' }} onClick={() => handleQuickReply(lang === 'hi' ? "धान के लिए खाद" : lang === 'gu' ? "ડાંગર માટે ખાતર" : "best fertilizer for rice")}>
                  {lang === 'hi' ? "धान के लिए खाद" : lang === 'gu' ? "ડાંગર માટે ખાતર" : "Rice Fertilizers"}
                </span>
              </div>

              {/* Chat Input Bar */}
              <div className="chat-input-bar">
                <input 
                  type="text" 
                  placeholder={T[lang].chatPlaceholder} 
                  className="input-field" 
                  value={chatInput} 
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
                  style={{ flex: 1 }}
                />
                <button className="btn btn-primary" onClick={() => handleSendChatMessage()}>
                  {T[lang].send}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB: PROFILE ==================== */}
        {activeTab === 'profile' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="card">
              <h2 className="card-title">
                <User style={{ color: 'var(--primary)' }} /> {T[lang].profile}
              </h2>
              
              <form onSubmit={saveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1rem' }}>
                
                {profileSuccessMsg && (
                  <div style={{ backgroundColor: 'var(--primary-glow)', color: 'var(--primary)', border: '1px solid var(--primary)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
                    {T[lang].profileSuccess}
                  </div>
                )}

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">{T[lang].farmerName}</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      value={profile.name} 
                      onChange={(e) => setProfile({...profile, name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{T[lang].taluka}</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      value={profile.location} 
                      onChange={(e) => setProfile({...profile, location: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">{T[lang].state}</label>
                    <select 
                      className="input-field" 
                      value={profile.state} 
                      onChange={(e) => setProfile({...profile, state: e.target.value})}
                    >
                      <option value="Gujarat">Gujarat</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Rajasthan">Rajasthan</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">{T[lang].district}</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      value={profile.district} 
                      onChange={(e) => setProfile({...profile, district: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="grid-3">
                  <div className="form-group">
                    <label className="form-label">{T[lang].soilType}</label>
                    <select 
                      className="input-field" 
                      value={profile.soil_type} 
                      onChange={(e) => setProfile({...profile, soil_type: e.target.value})}
                    >
                      <option value="Loamy Soil">Loamy Soil (दुमट मिट्टी / ગોરાડુ જમીન)</option>
                      <option value="Clayey Soil">Clayey Soil (चिकनी मिट्टी / કાળી ચીકણી જમીન)</option>
                      <option value="Sandy Soil">Sandy Soil (रेतीली मिट्टी / રેતાળ જમીન)</option>
                      <option value="Black Soil">Black Cotton Soil (काली मिट्टी / કાળી રેગુર જમીન)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">{T[lang].landSize} (Acres)</label>
                    <input 
                      type="number" 
                      step="0.1"
                      className="input-field" 
                      value={profile.land_size} 
                      onChange={(e) => setProfile({...profile, land_size: parseFloat(e.target.value) || 0})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{T[lang].cropsGrown}</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      placeholder="e.g. Tomato, Rice, Cotton (comma separated)"
                      value={profile.crops_grown.join(', ')} 
                      onChange={(e) => setProfile({...profile, crops_grown: e.target.value.split(',').map(s => s.trim())})}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', marginTop: '1rem' }}>
                  {T[lang].saveProfile}
                </button>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default App;
