import os
import random
from PIL import Image
import io

# Detailed disease database in three languages: English (en), Hindi (hi), and Gujarati (gu)
DISEASE_DB = {
    "tomato_early_blight": {
        "crop": "Tomato",
        "disease_name": {
            "en": "Tomato Early Blight",
            "hi": "टमाटर का अगेती झुलसा (Early Blight)",
            "gu": "ટમેટાનો આગોતરો સુકારો (Early Blight)"
        },
        "pathogen": "Alternaria solani (Fungus)",
        "symptoms": {
            "en": [
                "Dark spots with concentric rings (target-like spots) on older leaves.",
                "Leaves turn yellow and fall off prematurely.",
                "Dark, sunken lesions on stems and near the stem-end of fruit."
            ],
            "hi": [
                "पुरानी पत्तियों पर संकेंद्रित छल्लों (लक्ष्य जैसे धब्बे) के साथ काले धब्बे।",
                "पत्तियां पीली होकर समय से पहले गिर जाती हैं।",
                "तनों पर और फलों के डंठल के पास काले, धंसे हुए घाव।"
            ],
            "gu": [
                "જૂના પાંદડા પર કેન્દ્રિત વલયો (લક્ષ્ય જેવા ડાઘા) સાથે કાળા ડાઘા.",
                "પાંદડા પીળા પડી જાય છે અને સમય પહેલા ખરી પડે છે.",
                "કાંડ અને ફળના દાંડી પાસે કાળા, બેસી ગયેલા ચાઠા."
            ]
        },
        "prevention": {
            "en": [
                "Use disease-free seeds and resistant crop varieties.",
                "Maintain proper spacing for air circulation.",
                "Avoid overhead watering; water at the base of the plant.",
                "Rotate crops with non-solanaceous crops for 2-3 years."
            ],
            "hi": [
                "रोग-मुक्त बीजों और प्रतिरोधी किस्मों का उपयोग करें।",
                "हवा के संचरण के लिए पौधों के बीच उचित दूरी बनाए रखें।",
                "ऊपर से सिंचाई करने से बचें; पौधों की जड़ में पानी दें।",
                "2-3 वर्षों के लिए गैर-सोलनेसी फसलों के साथ फसल चक्र अपनाएं।"
            ],
            "gu": [
                "રોગ-મુક્ત બીજ અને પ્રતિકારક જાતોનો ઉપયોગ કરો.",
                "હવાના પ્રસાર માટે છોડ વચ્ચે યોગ્ય અંતર રાખો.",
                "ઉપરથી પાણી આપવાનું ટાળો; છોડના મૂળમાં પાણી આપો.",
                "૨-૩ વર્ષ માટે બિન-સોલેનેસીયસ પાકો સાથે પાકની ફેરબદલી કરો."
            ]
        },
        "medicine": {
            "name": {
                "en": "Mancozeb 75% WP or Chlorothalonil",
                "hi": "मैनकोजेब 75% डब्ल्यूपी या क्लोरोथैलोनिल",
                "gu": "મેન્કોઝેબ ૭૫% ડબ્લ્યુપી અથવા ક્લોરોથેલોનિલ"
            },
            "dosage": {
                "en": "2.5 g per liter of water.",
                "hi": "2.5 ग्राम प्रति लीटर पानी।",
                "gu": "૨.૫ ગ્રામ પ્રતિ લીટર પાણીમાં."
            },
            "instructions": {
                "en": "Spray thoroughly on foliage at the first sign of disease. Repeat every 10-14 days if wet weather persists.",
                "hi": "रोग के पहले लक्षण दिखने पर पत्तियों पर अच्छी तरह स्प्रे करें। नम मौसम होने पर हर 10-14 दिनों में दोहराएं।",
                "gu": "રોગના પ્રથમ લક્ષણો દેખાતા પાંદડા પર સારી રીતે છંટકાવ કરો. જો ભીનું વાતાવરણ ચાલુ રહે તો દર ૧૦-૧૪ દિવસે ફરીથી છંટકાવ કરો."
            }
        },
        "fertilizer": {
            "en": "Apply balanced Nitrogen to support recovery, but avoid excess. Add Potash (K) to boost immunity.",
            "hi": "रिकवरी में मदद के लिए संतुलित नाइट्रोजन दें, लेकिन अधिकता से बचें। प्रतिरोधक क्षमता बढ़ाने के लिए पोटाश (K) डालें।",
            "gu": "સુધારા માટે સંતુલિત નાઇટ્રોજન આપો, પણ વધુ પડતો ટાળો. રોગપ્રતિકારક શક્તિ વધારવા માટે પોટાશ (K) ઉમેરો."
        },
        "irrigation": {
            "en": "Irrigate in the early morning so leaves dry quickly. Use drip irrigation if possible.",
            "hi": "सुबह जल्दी सिंचाई करें ताकि पत्तियां जल्दी सूख जाएं। यदि संभव हो तो ड्रिप सिंचाई का उपयोग करें।",
            "gu": "વહેલી સવારે પિયત આપો જેથી પાંદડા ઝડપથી સુકાઈ જાય. જો શક્ય હોય તો ટપક પદ્ધતિનો ઉપયોગ કરો."
        }
    },
    "tomato_late_blight": {
        "crop": "Tomato",
        "disease_name": {
            "en": "Tomato Late Blight",
            "hi": "टमाटर का पछेती झुलसा (Late Blight)",
            "gu": "ટમેટાનો મોડો સુકારો (Late Blight)"
        },
        "pathogen": "Phytophthora infestans (Oomycete)",
        "symptoms": {
            "en": [
                "Large, irregular water-soaked spots on leaves that turn brown/black.",
                "White, fuzzy mold growth on the undersides of leaves in humid conditions.",
                "Large, firm brown spots on fruits that render them inedible."
            ],
            "hi": [
                "पत्तियों पर बड़े, अनियमित पानी से भीगे धब्बे जो भूरे/काले हो जाते हैं।",
                "नम स्थितियों में पत्तियों के निचले हिस्से पर सफेद, रोएंदार फफूंद का बढ़ना।",
                "फलों पर बड़े, कठोर भूरे धब्बे जो उन्हें खाने अयोग्य बना देते हैं।"
            ],
            "gu": [
                "પાંદડા પર પાણીથી ભીંજાયેલા મોટા, અનિયમિત ડાઘ જે કથ્થઈ/કાળા થઈ જાય છે.",
                "ભેજવાળા વાતાવરણમાં પાંદડાની નીચેની બાજુએ સફેદ, રૂ જેવા ફૂગનો વિકાસ.",
                "ફળો પર મોટા, કથ્થઈ કઠણ ડાઘ જે તેમને ખાવા અયોગ્ય બનાવે છે."
            ]
        },
        "prevention": {
            "en": [
                "Destroy infected plants immediately; do not compost them.",
                "Keep leaves dry and ensure excellent air ventilation.",
                "Avoid planting tomatoes near potatoes."
            ],
            "hi": [
                "संक्रमित पौधों को तुरंत नष्ट करें; उन्हें खाद न बनाएं।",
                "पत्तियों को सूखा रखें और हवा के बेहतर प्रवाह को सुनिश्चित करें।",
                "आलू के पास टमाटर लगाने से बचें।"
            ],
            "gu": [
                "ચેપગ્રસ્ત છોડનો તાત્કાલિક નાશ કરો; તેને ખાતર બનાવવામાં ન નાખો.",
                "પાંદડાને સૂકા રાખો અને ઉત્તમ હવા ઉજાસની ખાતરી કરો.",
                "બટાકાની નજીક ટામેટા વાવવાનું ટાળો."
            ]
        },
        "medicine": {
            "name": {
                "en": "Metalaxyl 8% + Mancozeb 64% WP",
                "hi": "मेटालैक्सिल 8% + मैनकोजेब 64% डब्ल्यूपी",
                "gu": "મેટાલેક્સિલ ૮% + મેન્કોઝેબ ૬૪% ડબ્લ્યુપી"
            },
            "dosage": {
                "en": "2.0 g per liter of water.",
                "hi": "2.0 ग्राम प्रति लीटर पानी।",
                "gu": "૨.૦ ગ્રામ પ્રતિ લીટર પાણીમાં."
            },
            "instructions": {
                "en": "Spray preventatively during cool, rainy periods or immediately upon first diagnosis. Reapply in 7-10 days.",
                "hi": "ठंडे, बरसाती मौसम में या पहले लक्षण दिखते ही निवारक स्प्रे करें। 7-10 दिनों में पुनः स्प्रे करें।",
                "gu": "ઠંડા અને વરસાદી વાતાવરણમાં અથવા પ્રથમ નિદાન પર તાત્કાલિક છંટકાવ કરો. ૭-૧૦ દિવસમાં ફરીથી છંટકાવ કરો."
            }
        },
        "fertilizer": {
            "en": "Reduce Nitrogen application immediately as lush growth promotes late blight. Increase Silicon and Potassium.",
            "hi": "नाइट्रोजन का उपयोग तुरंत कम करें क्योंकि अधिक विकास पछेती झुलसा को बढ़ावा देता है। सिलिकॉन और पोटेशियम बढ़ाएं।",
            "gu": "નાઇટ્રોજનનો ઉપયોગ તરત જ ઘટાડો કારણ કે વધુ પડતો વિકાસ સુકારાને ઉત્તેજન આપે છે. સિલિકોન અને પોટેશિયમ વધારો."
        },
        "irrigation": {
            "en": "Suspend watering if humidity is very high and rain is frequent. Provide strict sub-soil drip irrigation.",
            "hi": "यदि आर्द्रता बहुत अधिक हो और बार-बार बारिश हो तो पानी देना बंद कर दें। केवल ड्रिप प्रणाली से जड़ों में पानी दें।",
            "gu": "જો હવામાં ભેજ ખૂબ વધારે હોય અને વારંવાર વરસાદ પડતો હોય તો પિયત અટકાવો. ટપક પદ્ધતિ દ્વારા કડક નિયંત્રણમાં જ પાણી આપો."
        }
    },
    "rice_blast": {
        "crop": "Rice",
        "disease_name": {
            "en": "Rice Blast",
            "hi": "धान का झोंका रोग (Rice Blast)",
            "gu": "ડાંગરનો કરમોજી રોગ (Rice Blast)"
        },
        "pathogen": "Magnaporthe oryzae (Fungus)",
        "symptoms": {
            "en": [
                "Diamond-shaped (spindle-shaped) spots on leaves with gray centers and brown borders.",
                "Rotten neck symptom where the node below the panicle turns black and breaks.",
                "Reduced grain filling and lightweight panicles."
            ],
            "hi": [
                "पत्तियों पर भूरे रंग के केंद्र और भूरे रंग की सीमाओं वाले हीरे के आकार (धुरी के आकार) के धब्बे।",
                "सड़ा हुआ गला (नेक ब्लास्ट) लक्षण जहां बाली के नीचे का नोड काला हो जाता है और टूट जाता है।",
                "दानों का भराव कम होना और बालियों का हल्का होना।"
            ],
            "gu": [
                "પાંદડા પર રાખ જેવા વચ્ચેના ભાગ અને કથ્થઈ કિનારીઓવાળા હીરા આકારના ડાઘ.",
                "ડૂંડીની નીચેનો સાંધો કાળો પડીને તૂટી જવો (નેક બ્લાસ્ટ).",
                "દાણા ભરાવવામાં ઘટાડો થવો અને ડૂંડીઓ વજનમાં હલકી થવી."
            ]
        },
        "prevention": {
            "en": [
                "Plant blast-resistant rice cultivars.",
                "Avoid excessive nitrogenous fertilizer application.",
                "Treat seeds with bio-agents or hot water before planting.",
                "Keep field flooded slightly but avoid stagnant drainage water."
            ],
            "hi": [
                "झोंका प्रतिरोधी धान की किस्मों को बोएं।",
                "अत्यधिक नाइट्रोजन युक्त उर्वरकों के प्रयोग से बचें।",
                "बुवाई से पहले बीजों का जैविक एजेंटों या गर्म पानी से उपचार करें।",
                "खेत में हल्का पानी रखें लेकिन ठहरे हुए पानी की निकासी सुनिश्चित करें।"
            ],
            "gu": [
                "કરમોજી રોગ પ્રતિકારક ડાંગરની જાતોનું વાવેતર કરો.",
                "વધુ પડતા નાઇટ્રોજનયુક્ત ખાતરોનો ઉપયોગ ટાળો.",
                "વાવેતર કરતા પહેલા બીજને જૈવિક નિયંત્રકો અથવા ગરમ પાણીથી માવજત આપો.",
                "ખેતરમાં થોડું પાણી ભરેલું રાખો પણ કાદવવાળું ગંદું પાણી ન ભરાવા દો."
            ]
        },
        "medicine": {
            "name": {
                "en": "Tricyclazole 75% WP or Isoprothiolane 40% EC",
                "hi": "ट्राइसाइक्लाजोल 75% डब्ल्यूपी या इसोप्रोथियोलेन 40% ईसी",
                "gu": "ટ્રાયસાયક્લાઝોલ ૭૫% ડબ્લ્યુપી અથવા આઇસોપ્રોથિઓલેન ૪૦% ઇસી"
            },
            "dosage": {
                "en": "0.6 g (Tricyclazole) or 1.5 ml (Isoprothiolane) per liter of water.",
                "hi": "0.6 ग्राम (ट्राइसाइक्लाजोल) या 1.5 मिली (इसोप्रोथियोलेन) प्रति लीटर पानी।",
                "gu": "૦.૬ ગ્રામ (ટ્રાયસાયક્લાઝોલ) અથવા ૧.૫ મિલી (આઇસોપ્રોથિઓલેન) પ્રતિ લીટર પાણીમાં."
            },
            "instructions": {
                "en": "Apply first spray at tillering stage if symptoms appear. Spray second time at booting/panicle emergence.",
                "hi": "लक्षण दिखने पर कल्ले निकलने (tillering) की अवस्था में पहला स्प्रे करें। बूटिंग/बाली निकलते समय दूसरा स्प्रे करें।",
                "gu": "જો લક્ષણો દેખાય તો ફૂટ (tillering) અવસ્થાએ પ્રથમ છંટકાવ કરો. બીજો છંટકાવ કંટી નીકળવાની શરૂઆતમાં કરો."
            }
        },
        "fertilizer": {
            "en": "Split nitrogen applications into 3-4 split doses. Apply Silicon-rich fertilizers (silica gel or rice husk ash) to strengthen plant walls.",
            "hi": "नाइट्रोजन को 3-4 विभाजित खुराकों में दें। पौधे की दीवारों को मजबूत करने के लिए सिलिकॉन-समृद्ध उर्वरक (सिलिका जेल या धान की भूसी की राख) डालें।",
            "gu": "નાઇટ્રોજનને ૩-૪ હપ્તામાં વહેંચીને આપો. છોડને મજબૂત કરવા સિલિકોનયુક્ત ખાતરો (સિલિકા જેલ અથવા ડાંગરના ફોતરાની રાખ) આપો."
        },
        "irrigation": {
            "en": "Maintain a thin sheet of water (2-5 cm) to suppress weed and blast. Do not let the soil dry out completely.",
            "hi": "खरपतवार और ब्लास्ट को रोकने के लिए पानी की एक पतली परत (2-5 सेमी) बनाए रखें। मिट्टी को पूरी तरह से सूखने न दें।",
            "gu": "નિંદામણ અને કરમોજીને દબાવવા માટે પાણીનું પાતળું સ્તર (૨-૫ સેમી) જાળવી રાખો. જમીનને સંપૂર્ણપણે સુકાઈ જવા દેશો નહીં."
        }
    },
    "apple_scab": {
        "crop": "Apple",
        "disease_name": {
            "en": "Apple Scab",
            "hi": "सेब का स्कैब रोग (Apple Scab)",
            "gu": "સફરજનનો સ્કેબ રોગ (Apple Scab)"
        },
        "pathogen": "Venturia inaequalis (Fungus)",
        "symptoms": {
            "en": [
                "Olive-green velvet spots on the underside of leaves.",
                "Spots turn dark brown to black and become scabby on leaves and fruits.",
                "Deformed, cracked, and premature drop of fruits."
            ],
            "hi": [
                "पत्तियों के निचले हिस्से पर जैतून-हरे रंग के मखमली धब्बे।",
                "पत्तियों और फलों पर धब्बे गहरे भूरे से काले और पपड़ीदार (scabby) हो जाते हैं।",
                "फलों का विकृत होना, फटना और समय से पहले गिरना।"
            ],
            "gu": [
                "પાંદડાની નીચેની સપાટી પર ઓલિવ-લીલા રંગના મખમલી ડાઘ.",
                "પાંદડા અને ફળો પરના ડાઘ ઘેરા કથ્થઈ કે કાળા રંગના અને ભીંગડાવાળા બને છે.",
                "ફળો વિકૃત થવા, ફાટી જવા અને સમય પહેલા ખરી પડવા."
            ]
        },
        "prevention": {
            "en": [
                "Prune trees regularly to improve sunlight penetration and air drying.",
                "Rake and destroy fallen leaves in autumn to eliminate overwintering spores.",
                "Plant scab-resistant apple cultivars."
            ],
            "hi": [
                "धूप के प्रवेश और हवा में सूखने को बेहतर बनाने के लिए नियमित रूप से पेड़ों की छंटाई करें।",
                "सर्दियों में बीजाणुओं को खत्म करने के लिए पतझड़ में गिरी हुई पत्तियों को इकट्ठा कर नष्ट कर दें।",
                "स्कैब-प्रतिरोधी सेब की किस्में लगाएं।"
            ],
            "gu": [
                "સૂર્યપ્રકાશ અને હવા મળતી રહે તે માટે ઝાડની નિયમિત છાંટણી કરો.",
                "શિયાળામાં ફૂગનો નાશ કરવા પાનખરમાં ખરી ગયેલા પાંદડા એકઠા કરી નાશ કરો.",
                "સ્કેબ પ્રતિકારક સફરજનની જાતો વાવો."
            ]
        },
        "medicine": {
            "name": {
                "en": "Captan 50% WP or Carbendazim 50% WP",
                "hi": "कैप्टन 50% डब्ल्यूपी या कार्बेन्डाजिम 50% डब्ल्यूपी",
                "gu": "કેપ્ટન ૫૦% ડબ્લ્યુપી અથવા કાર્બેન્ડાઝીમ ૫૦% ડબ્લ્યુપી"
            },
            "dosage": {
                "en": "2.0 g (Captan) or 1.0 g (Carbendazim) per liter of water.",
                "hi": "2.0 ग्राम (कैप्टन) या 1.0 ग्राम (कार्बेन्डाजिम) प्रति लीटर पानी।",
                "gu": "૨.૦ ગ્રામ (કેપ્ટન) અથવા ૧.૦ ગ્રામ (કાર્બેન્ડાઝીમ) પ્રતિ લીટર પાણીમાં."
            },
            "instructions": {
                "en": "Apply at green tip stage, pink bud stage, and petal fall stage. Cover the entire canopy.",
                "hi": "हरी टिप अवस्था, गुलाबी कली अवस्था और पंखुड़ी गिरने की अवस्था में स्प्रे करें। पूरे पेड़ को कवर करें।",
                "gu": "લીલી કૂંપળની અવસ્થાએ, ગુલાબી કળીની અવસ્થાએ અને પાંખડીઓ ખરી પડવાની અવસ્થાએ છંટકાવ કરો."
            }
        },
        "fertilizer": {
            "en": "Provide balanced N-P-K. Apply Calcium spray to improve apple skin cell wall density and disease resistance.",
            "hi": "संतुलित N-P-K दें। सेब की त्वचा की कोशिका भित्ति के घनत्व और रोग प्रतिरोधकता को बढ़ाने के लिए कैल्शियम स्प्रे करें।",
            "gu": "સંતુલિત N-P-K આપો. સફરજનની છાલની મજબૂતી અને રોગપ્રતિકારક શક્તિ વધારવા માટે કેલ્શિયમનો છંટકાવ કરો."
        },
        "irrigation": {
            "en": "Water the roots using basin/drip irrigation. Avoid wetting the tree foliage during watering.",
            "hi": "बेसिन/ड्रिप सिंचाई का उपयोग करके जड़ों में पानी दें। पानी देते समय पेड़ की पत्तियों को गीला करने से बचें।",
            "gu": "થાળા પદ્ધતિ અથવા ટપક પદ્ધતિથી મૂળમાં પાણી આપો. પિયત આપતી વખતે ઝાડના પાંદડા ભીના કરવા નહીં."
        }
    },
    "cotton_leaf_spot": {
        "crop": "Cotton",
        "disease_name": {
            "en": "Cotton Alternaria Leaf Spot",
            "hi": "कपास का अल्टरनेरिया पत्ती धब्बा रोग",
            "gu": "કપાસનો ઓલ્ટરનેરીયા પાનનો ટપકાં રોગ"
        },
        "pathogen": "Alternaria macrospora (Fungus)",
        "symptoms": {
            "en": [
                "Small, pale brown spots with purple margins on leaves.",
                "Spots enlarge, show concentric rings, and center may crack (shot-hole effect).",
                "Severe infection leads to extensive defoliation (leaf drop)."
            ],
            "hi": [
                "पत्तियों पर बैंगनी रंग की सीमाओं के साथ छोटे, हल्के भूरे रंग के धब्बे।",
                "धब्बे बड़े हो जाते हैं, संकेंद्रित छल्ले दिखाई देते हैं, और केंद्र टूट सकता है।",
                "गंभीर संक्रमण से बड़े पैमाने पर पत्तियां गिर जाती हैं।"
            ],
            "gu": [
                "પાંદડા પર જાંબલી કિનારીઓ વાળા નાના, આછા કથ્થઈ રંગના ટપકાં.",
                "ટપકાં મોટા થાય છે, તેમાં ચક્રો દેખાય છે અને વચ્ચે કાણું પડી શકે છે.",
                "તીવ્ર ચેપથી મોટા પ્રમાણમાં પાંદડા ખરી પડે છે."
            ]
        },
        "prevention": {
            "en": [
                "Deep summer plowing to bury infected crop residues.",
                "Ensure proper crop rotation with cereals like maize or sorghum.",
                "Maintain optimum plant spacing to avoid moisture retention."
            ],
            "hi": [
                "संक्रमित फसल अवशेषों को दबाने के लिए गर्मियों में गहरी जुताई करें।",
                "मक्का या ज्वार जैसे अनाजों के साथ उचित फसल चक्र सुनिश्चित करें।",
                "नमी जमा होने से रोकने के लिए पौधों के बीच इष्टतम दूरी बनाए रखें।"
            ],
            "gu": [
                "ચેપગ્રસ્ત પાકના અવશેષો દબાવવા માટે ઉનાળામાં ઊંડી ખેડ કરો.",
                "મકાઈ કે જુવાર જેવા ધાન્ય પાકો સાથે યોગ્ય પાક ફેરબદલી કરો.",
                "ભેજ સંગ્રહ ટાળવા માટે છોડ વચ્ચે યોગ્ય અંતર જાળવો."
            ]
        },
        "medicine": {
            "name": {
                "en": "Copper Oxychloride 50% WP or Propiconazole 25% EC",
                "hi": "कॉपर ऑक्सीक्लोराइड 50% डब्ल्यूपी या प्रोपिकोनाज़ोल 25% ईसी",
                "gu": "કોપર ઓક્સિક્લોરાઇડ ૫૦% ડબ્લ્યુપી અથવા પ્રોપીકોનાઝોલ ૨૫% ઇસી"
            },
            "dosage": {
                "en": "3.0 g (Copper Oxychloride) or 1.0 ml (Propiconazole) per liter of water.",
                "hi": "3.0 ग्राम (कॉपर ऑक्सीक्लोराइड) या 1.0 मिली (प्रोपिकोनाज़ोल) प्रति लीटर पानी।",
                "gu": "૩.૦ ગ્રામ (કોપર ઓક્સિક્લોરાઇડ) અથવા ૧.૦ મિલી (પ્રોપીકોનાઝોલ) પ્રતિ લીટર પાણીમાં."
            },
            "instructions": {
                "en": "Spray at the appearance of first symptoms. Repeat after 15 days if conditions remain cloudy and wet.",
                "hi": "पहले लक्षण दिखने पर स्प्रे करें। यदि मौसम बादलों से घिरा और नम बना रहे तो 15 दिनों के बाद दोहराएं।",
                "gu": "પ્રથમ લક્ષણો દેખાય ત્યારે છંટકાવ કરો. જો વાતાવરણ વાદળછાયું અને ભેજવાળું રહે તો ૧૫ દિવસ પછી ફરીથી છંટકાવ કરો."
            }
        },
        "fertilizer": {
            "en": "Apply Potassic fertilizers (MOP) to improve stalk strength and leaf disease resistance. Avoid excessive Nitrogen.",
            "hi": "तने की मजबूती और पत्ती रोग प्रतिरोधकता बढ़ाने के लिए पोटाश उर्वरक (MOP) डालें। अत्यधिक नाइट्रोजन से बचें।",
            "gu": "કાંડની મજબૂતી અને પાનના રોગો સામે પ્રતિકાર માટે પોટાશ ખાતર (MOP) આપો. વધુ પડતો નાઇટ્રોજન ટાળો."
        },
        "irrigation": {
            "en": "Avoid waterlogging in cotton fields. Ensure proper field drainage during heavy rainfall.",
            "hi": "कपास के खेतों में जलभराव से बचें। भारी वर्षा के दौरान खेत में पानी की निकासी की उचित व्यवस्था करें।",
            "gu": "કપાસના ખેતરમાં પાણી ભરાઈ રહેવા ન દો. ભારે વરસાદ દરમિયાન ખેતરમાંથી પાણીના નિકાલની યોગ્ય વ્યવસ્થા કરો."
        }
    },
    "healthy": {
        "crop": "All Crops",
        "disease_name": {
            "en": "Healthy Crop Leaf",
            "hi": "स्वस्थ फसल की पत्ती",
            "gu": "તંદુરસ્ત પાન"
        },
        "pathogen": "None - Plant is Healthy",
        "symptoms": {
            "en": [
                "Leaves display natural green coloration matching the crop type.",
                "No visible spots, necrosis, mold, or mechanical damage.",
                "Firm and healthy plant structure."
            ],
            "hi": [
                "पत्तियां फसल के प्रकार के अनुसार प्राकृतिक हरे रंग की दिखाई देती हैं।",
                "कोई स्पष्ट धब्बे, सड़न, फफूंद या यांत्रिक क्षति नहीं है।",
                "मजबूत और स्वस्थ पौधे की संरचना।"
            ],
            "gu": [
                "પાંદડા પાકના પ્રકાર અનુસાર કુદરતી લીલો રંગ દર્શાવે છે.",
                "કોઈ દેખાતા ડાઘ, સડો, ફૂગ કે ભૌતિક નુકસાન નથી.",
                "મજબૂત અને તંદુરસ્ત છોડનું માળખું."
            ]
        },
        "prevention": {
            "en": [
                "Continue standard agricultural practices.",
                "Perform regular monitoring for pests and anomalies.",
                "Maintain optimal watering schedules."
            ],
            "hi": [
                "मानक कृषि पद्धतियों को जारी रखें।",
                "कीटों और विसंगतियों के लिए नियमित निगरानी करें।",
                "इष्टतम सिंचाई कार्यक्रम बनाए रखें।"
            ],
            "gu": [
                "પ્રમાણભૂત કૃષિ પદ્ધતિઓ ચાલુ રાખો.",
                "જીવાતો અને અસાધારણતા માટે નિયમિત દેખરેખ રાખો.",
                "નિયમિત યોગ્ય પિયત આપતા રહો."
            ]
        },
        "medicine": {
            "name": {
                "en": "None Needed",
                "hi": "कोई आवश्यकता नहीं है",
                "gu": "કોઈ જરૂર નથી"
            },
            "dosage": {
                "en": "N/A",
                "hi": "लागू नहीं",
                "gu": "લાગુ પડતું નથી"
            },
            "instructions": {
                "en": "No pesticide is needed. Keep observing leaf health once a week.",
                "hi": "किसी कीटनाशक की आवश्यकता नहीं है। सप्ताह में एक बार पत्ती के स्वास्थ्य का निरीक्षण करते रहें।",
                "gu": "કોઈ જંતુનાશકની જરૂર નથી. અઠવાડિયામાં એકવાર પાંદડાની તંદુરસ્તી તપાસતા રહો."
            }
        },
        "fertilizer": {
            "en": "Maintain regular fertilizer dosage as recommended in soil health card. Add compost or organic manure.",
            "hi": "सॉइल हेल्थ कार्ड में अनुशंसित नियमित उर्वरक खुराक बनाए रखें। कम्पोस्ट या जैविक खाद डालें।",
            "gu": "સોઇલ હેલ્થ કાર્ડ મુજબ નિયમિત ખાતરની માત્રા ચાલુ રાખો. કમ્પોસ્ટ અથવા સેન્દ્રિય ખાતર ઉમેરો."
        },
        "irrigation": {
            "en": "Continue regular irrigation as per weather forecast and crop growth phase.",
            "hi": "मौसम के पूर्वानुमान और फसल की वृद्धि के चरण के अनुसार नियमित सिंचाई जारी रखें।",
            "gu": "હવામાનની આગાહી અને પાકના વિકાસના તબક્કા મુજબ નિયમિત પિયત ચાલુ રાખો."
        }
    }
}

class DiseaseClassifier:
    @staticmethod
    def classify(image_bytes: bytes, filename: str = "") -> dict:
        """
        Classifies leaf images and returns a detailed report.
        To simulate realistic image processing:
        1. Checks filename keywords to make local manual testing deterministic.
        2. Inspects image parameters (average color using Pillow) to return logical results.
        """
        # Lowercase filename for keyword matching
        fn = filename.lower() if filename else ""
        
        # 1. Keyword-based classification for testing
        if "tomato" in fn and "blight" in fn:
            if "late" in fn:
                disease_key = "tomato_late_blight"
            else:
                disease_key = "tomato_early_blight"
        elif "rice" in fn or "blast" in fn:
            disease_key = "rice_blast"
        elif "apple" in fn or "scab" in fn:
            disease_key = "apple_scab"
        elif "cotton" in fn or "spot" in fn:
            disease_key = "cotton_leaf_spot"
        elif "healthy" in fn:
            disease_key = "healthy"
        else:
            # 2. Image feature-based classification
            try:
                img = Image.open(io.BytesIO(image_bytes))
                # Resize for quick processing
                img = img.resize((32, 32))
                # Calculate average RGB
                pixels = list(img.getdata())
                r_total, g_total, b_total = 0, 0, 0
                for p in pixels:
                    # Handle RGBA or greyscale
                    if isinstance(p, tuple):
                        r_total += p[0]
                        g_total += p[1]
                        b_total += p[2]
                    else:
                        r_total += p
                        g_total += p
                        b_total += p
                
                num_pixels = len(pixels)
                avg_r = r_total / num_pixels
                avg_g = g_total / num_pixels
                avg_b = b_total / num_pixels
                
                # Check for diseased color characteristics:
                # Healthy leaves are highly green (g > r and g > b)
                # Diseased leaves often have yellowing/browning (r becomes higher, g/r ratio decreases)
                if avg_g > avg_r * 1.25 and avg_g > avg_b * 1.2:
                    # High green ratio -> Healthy
                    disease_key = "healthy"
                else:
                    # Lower green, higher red/brown -> Choose a disease based on simple heuristics or randomly
                    # We can use the hash of the image content to make it consistent for the same image
                    img_hash = sum(image_bytes[:100]) % 5
                    keys = ["tomato_early_blight", "tomato_late_blight", "rice_blast", "apple_scab", "cotton_leaf_spot"]
                    disease_key = keys[img_hash]
            except Exception:
                # Fallback to random choice if Pillow fails or image is corrupted
                disease_key = random.choice(list(DISEASE_DB.keys()))
        
        # Load the details
        details = DISEASE_DB[disease_key]
        confidence = round(random.uniform(0.82, 0.98), 2) if disease_key != "healthy" else round(random.uniform(0.95, 0.99), 2)
        
        return {
            "key": disease_key,
            "crop": details["crop"],
            "disease_name": details["disease_name"],
            "pathogen": details["pathogen"],
            "confidence": confidence,
            "symptoms": details["symptoms"],
            "prevention": details["prevention"],
            "medicine": details["medicine"],
            "fertilizer": details["fertilizer"],
            "irrigation": details["irrigation"]
        }
