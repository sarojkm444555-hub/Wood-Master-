// SETTING: यहाँ मात्र बदल्नुहोस्। बाँकी फाइलमा नम्बर/नाम हार्डकोड छैन।
export const CONFIG = {
  APP_NAME: "Wood Master",
  APP_VERSION: "2.0.0",

  // Firebase console bata copy garnuhos (Project settings → Your apps → Web app)
  FIREBASE: {
    apiKey: "AIzaSyCCT6qJ98U02bYsSToFsz5v0xHP5LM2cgw",
    authDomain: "wood-master-475bc.firebaseapp.com",
    projectId: "wood-master-475bc",
    appId: "1:249620364089:web:5a8dc88625be89366686e8"
  },
  CURRENCY: "रु.",
  DEFAULT_RATE: 100,

  NORMAL_CUSTOMER_LIMIT: 1,   // Normal mode ma maximum customer
  TRIAL_DAYS: 7,               // pahilo install dekhi premium trial
  EXPIRY_WARN_DAYS: 7,         // expiry aghi kati din suchana dekhaune
  BACKUP_REMINDER_DAYS: 7,     // kati din backup nalinda suchana
  DUE_REMINDER_DAYS: 30,       // kati din payment nabhaye reminder
  CLOCK_TOLERANCE_MS: 24 * 3600 * 1000, // device ko clock yo bhanda badhi pachhadi gayo bhane tamper

  PLANS: {
    "1m": { label: "१ महिना", price: 1000, days: 30 },
    "3m": { label: "३ महिना", price: 2900, days: 90 },
    "6m": { label: "६ महिना", price: 5700, days: 180 },
    "1y": { label: "१ वर्ष", price: 11300, days: 365 }
  },

  // WhatsApp नम्बर, देश कोड सहित, + बिना (जस्तै 9779800000000)
  WHATSAPP_NUMBER: "9779811048704",
  // QR फोटो: Wood Master folder मा qr.png नामले राख्नुहोस्
  QR_IMAGE: "qr.png",

  // Bhuktani ko jankari (eSewa/Khalti/bank/WhatsApp) — yahan lekhnuhos
  CONTACT: "eSewa: 9811048704 (Saraswati Kumari Mandal)  |  WhatsApp: 9811048704",

  // `python keygen.py init` chalaepachhi dekhine public key yaha paste garnuhos.
  // Jabsamma yo placeholder chha, Premium unlock hudaina (trial bhane chalchha).
  PUBLIC_KEY: "hJxZNQs3cEQRIAqJQFsD5YrwTrD6drGBiaHROtN07bk",

  WOOD: {
    golai: {
      label: "Golai Lakdi",
      hint: "Length × Gherai × Gherai ÷ 2304",
      fields: [
        { name: "length", label: "Length (Feet)" },
        { name: "thickness", label: "Gherai / Thickness (Inches)" }
      ]
    },
    chiran: {
      label: "Chiran Lakdi",
      hint: "Length × Thickness × Width × Pieces ÷ 144",
      fields: [
        { name: "length", label: "Length (Feet)" },
        { name: "thickness", label: "Thickness (Inches)" },
        { name: "width", label: "Width (Inches)" },
        { name: "pieces", label: "Pieces (khali = 1)", optional: true }
      ]
    }
  }
};
