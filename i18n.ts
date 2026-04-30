import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  EN: {
    translation: {
      welcome: "Welcome to VitaLens",
      subtitle: "Your personal nutrition assistant.",
      welcome_back: "WELCOME BACK",
      email: "EMAIL ADDRESS",
      password: "PASSWORD",
      sign_in: "SIGN IN",
      or: "OR",
      google: "Login with Google",
      signup_link: "NEED AN ACCOUNT? SIGN UP",
      tab_meal: "MEAL ANALYZER",
      tab_barcode: "BARCODE SCAN",
      tab_goals: "MY GOALS",
      scan_barcode: "SCAN BARCODE",
      scan_meal: "SCAN YOUR MEAL",
      analyzing: "Analyzing...",
      results: "Results",
      onboarding_ready: "Ready to Scan!",
      onboarding_finish: "FINISH",
      scan_packages: "Instantly scan packages for nutritional feedback.",
      snap_photo: "Snap a photo of your food for instant feedback.",
      calories: "calories",
      carbs: "carbohydrates",
      protein: "protein",
      fat: "fat",
      scanning_code: "Scanning code",
      upload_barcode: "Upload Barcode Image",
      analyzing_data: "Gathering nutritional data...",
      processing_image: "Breaking down ingredients and macros...",
      align_frame: "Align the barcode within the frame"
    }
  },
  తెలుగు: {
    translation: {
      welcome: "VitaLens కు స్వాగతం",
      subtitle: "మీ వ్యక్తిగత పోషకాహార సహాయకి.",
      welcome_back: "తిరిగి స్వాగతం",
      email: "ఈమెయిల్ చిరునామా",
      password: "పాస్‌వర్డ్",
      sign_in: "లాగిన్",
      or: "లేదా",
      google: "Google తో లాగిన్ చేయండి",
      signup_link: "ఖాతా లేదా? సైన్ అప్",
      tab_meal: "భోజన విశ్లేషణ",
      tab_barcode: "బార్‌కోడ్ స్కాన్",
      tab_goals: "నా లక్ష్యాలు",
      scan_barcode: "బార్‌కోడ్‌ను స్కాన్ చేయండి",
      scan_meal: "మీ భోజనాన్ని స్కాన్ చేయండి",
      analyzing: "విశ్లేషిస్తోంది...",
      results: "ఫలితాలు",
      onboarding_ready: "స్కాన్ చేయడానికి సిద్ధంగా ఉంది!",
      onboarding_finish: "పూర్తయింది",
      scan_packages: "తక్షణ పోషకాహార అభిప్రాయం కోసం ప్యాకేజీలను స్కాన్ చేయండి.",
      snap_photo: "తక్షణ అభిప్రాయం కోసం మీ ఆహార ఫోటో తీయండి.",
      calories: "క్యాలరీలు",
      carbs: "కార్బోహైడ్రేట్లు",
      protein: "ప్రోటీన్",
      fat: "కొవ్వు"
    }
  },
  HI: {
    translation: {
      welcome: "VitaLens में आपका स्वागत है",
      subtitle: "आपका व्यक्तिगत पोषण सहायक।",
      welcome_back: "वापसी पर स्वागत है",
      email: "ईमेल पता",
      password: "पासवर्ड",
      sign_in: "साइन इन करें",
      or: "या",
      google: "Google के साथ लॉगिन",
      signup_link: "खाता चाहिए? साइन अप करें",
      tab_meal: "भोजन विश्लेषक",
      tab_barcode: "बारकोड स्कैन",
      tab_goals: "मेरे लक्ष्य",
      scan_barcode: "बारकोड स्कैन करें",
      scan_meal: "अपने भोजन को स्कैन करें",
      analyzing: "विश्लेषण कर रहा है...",
      results: "परिणाम",
      onboarding_ready: "स्कैन के लिए तैयार!",
      onboarding_finish: "खत्म करें",
      scan_packages: "पोषण संबंधी प्रतिक्रिया के लिए तुरंत पैकेज स्कैन करें।",
      snap_photo: "त्वरित प्रतिक्रिया के लिए अपने भोजन की फ़ोटो लें।",
      calories: "कैलोरी",
      carbs: "कार्बोहाइड्रेट",
      protein: "प्रोटीन",
      fat: "वसा"
    }
  },
  ES: {
    translation: {
      welcome: "Bienvenido a VitaLens",
      subtitle: "Tu asistente de nutrición personal.",
      welcome_back: "BIENVENIDO DE NUEVO",
      email: "DIRECCIÓN DE CORREO",
      password: "CONTRASEÑA",
      sign_in: "INICIAR SESIÓN",
      or: "O",
      google: "Iniciar sesión con Google",
      signup_link: "¿NECESITAS UNA CUENTA? REGÍSTRATE",
      tab_meal: "ANALIZADOR",
      tab_barcode: "ESCANEO",
      tab_goals: "MIS METAS",
      scan_barcode: "ESCANEAR BARRA",
      scan_meal: "ESCANEAR COMIDA",
      analyzing: "Analizando...",
      results: "Resultados",
      onboarding_ready: "¡Listo para escanear!",
      onboarding_finish: "FINALIZAR",
      scan_packages: "Escanea paquetes para información nutricional.",
      snap_photo: "Toma una foto para información instantánea.",
      calories: "calorías",
      carbs: "carbohidratos",
      protein: "proteínas",
      fat: "grasas"
    }
  },
  FR: {
    translation: {
        welcome: "Bienvenue sur VitaLens",
        subtitle: "Votre assistant nutritionnel personnel.",
        welcome_back: "BON RETOUR",
        email: "ADRESSE E-MAIL",
        password: "MOT DE PASSE",
        sign_in: "SE CONNECTER",
        or: "OU",
        google: "Se connecter avec Google",
        signup_link: "BESOIN D'UN COMPTE? S'INSCRIRE",
        tab_meal: "ANALYSEUR",
        tab_barcode: "SCANNER",
        tab_goals: "MES OBJECTIFS",
        scan_barcode: "SCANNER LE CODE",
        scan_meal: "SCANNER LE REPAS",
        analyzing: "Analyse en cours...",
        results: "Résultats",
        onboarding_ready: "Prêt à scanner !",
        onboarding_finish: "TERMINER",
        scan_packages: "Scannez les emballages pour un retour nutritionnel.",
        snap_photo: "Prenez une photo de votre photo pour un retour instantané.",
        calories: "calories",
        carbs: "glucides",
        protein: "protéines",
        fat: "lipides"
    }
  },
  DE: {
    translation: {
      welcome: "Willkommen bei VitaLens",
      subtitle: "Ihr persönlicher Ernährungsassistent.",
      welcome_back: "WILLKOMMEN ZURÜCK",
      email: "E-MAIL",
      password: "PASSWORT",
      sign_in: "ANMELDEN",
      or: "ODER",
      google: "Mit Google anmelden",
      signup_link: "KONTO BENÖTIGT? REGISTRIEREN",
      tab_meal: "ANALYSE",
      tab_barcode: "SCANNEN",
      tab_goals: "MEINE ZIELE",
      scan_barcode: "BARCODE SCANNEN",
      scan_meal: "MAHLZEIT SCANNEN",
      analyzing: "Analysiere...",
      results: "Ergebnisse",
      onboarding_ready: "Bereit zum Scannen!",
      onboarding_finish: "FERTIGSTELLEN",
      scan_packages: "Scannen Sie Pakete für Nährwert-Feedback.",
      snap_photo: "Machen Sie ein Foto für sofortiges Feedback.",
      calories: "Kalorien",
      carbs: "Kohlenhydrate",
      protein: "Eiweiß",
      fat: "Fett"
    }
  }
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'EN', // default language
  fallbackLng: 'EN',
  interpolation: {
    escapeValue: false 
  }
});

export default i18n;
