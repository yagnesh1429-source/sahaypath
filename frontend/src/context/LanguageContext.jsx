import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const LanguageContext = createContext(null);

export const LANG_STORAGE_KEY = 'sahaypath-lang';

export const LANG_META = {
  en: { code: 'en', name: 'English', tts: 'en-IN', label: 'EN' },
  te: { code: 'te', name: 'Telugu', tts: 'te-IN', label: 'తెలుగు' },
  hi: { code: 'hi', name: 'Hindi', tts: 'hi-IN', label: 'हिंदी' }
};

const TRANSLATIONS = {
  en: {
    // Brand & Navbar
    brandSubtitle: 'AI-Powered Govt Scheme & Scholarship Discovery',
    navDiscover: 'Discover',
    navSaved: 'Saved Schemes',
    navVault: 'Document Vault',
    talkToAi: 'Talk to AI (Any Language)',
    talkToAiShort: 'Talk to AI',
    login: 'Login',
    logout: 'Logout',
    lightMode: 'Switch to Light Mode',
    darkMode: 'Switch to Dark Mode',

    // Hero Banner
    heroBadge: 'Rural & Urban Bharat Welfare Guide',
    heroTitle: 'Every Eligible Scheme, Explained Simply.',
    heroDesc:
      'Helping students, farmers, women entrepreneurs, and senior citizens across villages and cities discover verified Central & State support in their own language.',

    // Citizen Profile Panel
    profileTitle: 'Citizen Profile',
    profileSubtitle: 'Tailor your scheme matching',
    fillDemo: 'Fill Demo Profile',
    labelState: 'State / Union Territory',
    labelRole: 'Role / Occupation',
    labelEducation: 'Education',
    labelIncome: 'Annual Family Income',
    labelCategory: 'Social Category',
    labelGoal: 'Specific Goal',
    goalPlaceholder: 'e.g., B.Tech scholarship, solar pump, business loan...',
    findSchemes: 'Find Eligible Schemes',
    findingSchemes: 'Finding Schemes...',
    decodeRejection: 'Decode Rejection SMS',

    // Discovery Stepper & Welcome
    stepLoadingTitle: 'Checking government schemes for you...',
    step1: 'Understanding your profile and family income...',
    step2: 'Checking verified Central & State Government portals...',
    step3: 'Listing exact grants, deadlines, and required documents...',
    welcomeBadge: 'Verified Welfare Programs for Central & State Governments',
    welcomeTitle: 'Find Schemes for You in Seconds',
    welcomeDesc:
      'Fill your Citizen Profile on the left—or tap Talk to AI in Telugu, Hindi, or English—to discover scholarships, farmer subsidies, loans, and pensions with simple document checklists.',
    card1Title: '1. Simple Matching',
    card1Desc: 'Tailored Central & State benefits for your exact state, role, and income.',
    card2Title: '2. Speak & Listen',
    card2Desc: 'Use voice input or listen aloud in English, తెలుగు, or हिंदी.',
    card3Title: '3. MeeSeva Ready',
    card3Desc: 'Compare schemes, verify certificates, and print a ready checklist slip.',
    showSchemesBtn: 'Show Schemes for',

    // Results & Cards
    aiSummaryTitle: 'AI Research Summary',
    translatingStatus: 'Translating schemes...',
    liveAiBadge: 'Live AI + Search',
    verifiedAiBadge: 'Verified AI Match',
    allSchemes: 'All Schemes',
    centralGovt: 'Central Govt',
    stateGovt: 'State Govt',
    compareSelected: 'Compare Selected',
    benefitTitle: 'Financial Benefit & Support',
    whyQualify: 'Why You Qualify',
    requiredDocs: 'Required Documents',
    listenAloud: 'Listen Aloud',
    compare: 'Compare',
    saveScheme: 'Save Scheme',
    saved: 'Saved',
    applyPortal: 'Apply on Official Portal',

    // Saved Schemes & MeeSeva Slip
    savedTitle: 'Saved Schemes & MeeSeva Slip',
    savedSubtitle: 'Print a simple checklist slip to take to your nearest MeeSeva or CSC center.',
    generateSlip: 'Generate MeeSeva / CSC Readiness Slip',
    loadingSaved: 'Loading your saved schemes...',
    noSavedTitle: 'No saved schemes yet',
    noSavedDesc: 'Find eligible schemes on the Discover page and click "Save Scheme".',
    slipHeading: 'MeeSeva / CSC Citizen Readiness Slip',
    printSlip: 'Print Slip',
    close: 'Close',
    slipSec1: '1. Schemes to Apply For',
    slipSec2: '2. Carry These Original Documents (+ 2 Photocopies)',

    // Document Vault
    vaultTitle: 'Document Vault & AI Verification',
    vaultSubtitle:
      'Upload photos or PDFs of Income, Caste, Aadhaar, Land, or Bonafide certificates to check eligibility readiness with AI.',
    uploadCardTitle: 'Upload a Certificate',
    certType: 'Certificate Type',
    chooseFile: 'Choose File (JPG, PNG, WebP, or PDF up to 10MB)',
    uploadVerifyBtn: 'Upload & Verify',
    checkingCert: 'Checking Certificate...',
    loadingVault: 'Loading your documents...',
    vaultEmptyTitle: 'Your Document Vault is empty',
    vaultEmptyDesc: 'Upload a certificate on the left to check eligibility readiness with AI.',
    verified: 'Verified',
    aiSummaryLabel: 'AI Summary:',
    eligibilityNotesLabel: 'Eligibility Notes:',

    // Auth Pages
    loginSubtitle: 'Sign in to view Saved Schemes, your MeeSeva Slip & Document Vault',
    demoLoginBtn: '1-Click Demo Citizen Login',
    orEmail: 'or sign in with email',
    emailLabel: 'Email Address',
    passwordLabel: 'Password',
    signInBtn: 'Sign In',
    newUserText: 'New to SahayPath?',
    createAccountLink: 'Create Citizen Account',
    registerSubtitle: 'Create your free Citizen Account to save schemes & verify certificates',
    fullNameLabel: 'Full Name',
    createAccountBtn: 'Create Account',
    alreadyRegistered: 'Already have an account?',

    // Voice Assistant
    voiceHelperTitle: 'SahayPath Voice Helper',
    voiceSahayak: 'Voice Sahayak',
    modeSpeech: 'Speech-to-Speech Mode',
    modeText: 'Text Mode',
    tapToSpeak: 'Tap to Speak (తెలుగు / हिंदी / English)',
    stopAndSend: 'Stop & Search',
    cancel: 'Cancel',
    listeningStatus: 'Listening to you...',
    aiSpeaking: 'AI Speaking...',
    thinkingStatus: 'Finding matching schemes...',
    readyStatus: 'Speak in any Indian language',
    replayVoice: 'Replay',
    stopVoice: 'Stop',
    typePlaceholder: 'Or type in Telugu, Hindi, English...',
    voiceWelcome:
      'Namaste! Tap the microphone and speak in Telugu, Hindi, Tamil, Kannada, or English. I will fill your profile, search schemes, and speak the answer back out loud.',
    toastDemoFilled: 'Demo profile filled! Click "Find Eligible Schemes" to search.'
  },
  te: {
    brandSubtitle: 'AI ఆధారిత ప్రభుత్వ పథకాలు & స్కాలర్‌షిప్ల అన్వేషణ',
    navDiscover: 'గుర్తించండి',
    navSaved: 'సేవ్ చేసిన పథకాలు',
    navVault: 'పత్రాల వాల్ట్',
    talkToAi: 'AI తో మాట్లాడండి',
    talkToAiShort: 'AI మాట',
    login: 'లాగిన్',
    logout: 'లాగౌట్',
    lightMode: 'లైట్ మోడ్‌కి మార్చండి',
    darkMode: 'డార్క్ మోడ్‌కి మార్చండి',

    heroBadge: 'గ్రామీణ & పట్టణ భారత సంక్షేమ మార్గదర్శి',
    heroTitle: 'ప్రతి అర్హమైన పథకం, సులభంగా అర్థమయ్యేలా.',
    heroDesc:
      'విద్యార్థులు, రైతులు, మహిళా పారిశ్రామికవేత్తలు మరియు వృద్ధుల కోసం కేంద్ర & రాష్ట్ర ప్రభుత్వ పథకాలను మీ భాషలోనే కనుగొనండి.',

    profileTitle: 'పౌరుడి వివరాలు',
    profileSubtitle: 'మీకు సరిపోయే పథకాలను కనుగొనండి',
    fillDemo: 'డెమో వివరాలు నింపండి',
    labelState: 'రాష్ట్రం',
    labelRole: 'పాత్ర / వృత్తి',
    labelEducation: 'విద్యార్హత',
    labelIncome: 'కుటుంబ వార్షిక ఆదాయం',
    labelCategory: 'సామాజిక వర్గం',
    labelGoal: 'ప్రత్యేక లక్ష్యం',
    goalPlaceholder: 'ఉదా: B.Tech స్కాలర్‌షిప్, సోలార్ పంప్, లోన్...',
    findSchemes: 'అర్హమైన పథకాలు కనుగొనండి',
    findingSchemes: 'పథకాలు వెతుకుతోంది...',
    decodeRejection: 'తిరస్కరణ SMS అర్థం చేసుకోండి',

    stepLoadingTitle: 'మీ కోసం ప్రభుత్వ పథకాలు పరిశీలిస్తోంది...',
    step1: 'మీ వివరాలు మరియు కుటుంబ ఆదాయం పరిశీలిస్తోంది...',
    step2: 'కేంద్ర & రాష్ట్ర ప్రభుత్వ పోర్టళ్లను తనిఖీ చేస్తోంది...',
    step3: 'ఆర్థిక సహాయం, గడువు & అవసరమైన పత్రాలు సిద్ధం చేస్తోంది...',
    welcomeBadge: 'కేంద్ర & రాష్ట్ర ప్రభుత్వాల ధృవీకరించిన సంక్షేమ పథకాలు',
    welcomeTitle: 'కొన్ని సెకన్లలో మీకు అర్హమైన పథకాలు కనుగొనండి',
    welcomeDesc:
      'ఎడమవైపు ఉన్న మీ వివరాలను నింపండి — లేదా తెలుగు, హిందీ, ఇంగ్లీష్‌లో AI తో మాట్లాడి స్కాలర్‌షిప్లు, రైతు సబ్సిడీలు, పెన్షన్లు పొందండి.',
    card1Title: '1. సులభమైన ఎంపిక',
    card1Desc: 'మీ రాష్ట్రం, వృత్తి మరియు ఆదాయానికి సరిపోయే పథకాలు.',
    card2Title: '2. మాట్లాడండి & వినండి',
    card2Desc: 'తెలుగు, హిందీ లేదా ఇంగ్లీష్‌లో మాట్లాడండి మరియు వినండి.',
    card3Title: '3. మీసేవ సిద్ధం',
    card3Desc: 'పథకాలను పోల్చి, మీసేవ స్లిప్ ప్రింట్ తీసుకోండి.',
    showSchemesBtn: 'పథకాలు చూపించు:',

    aiSummaryTitle: 'AI పరిశోధన సారాంశం',
    translatingStatus: 'పథకాలను తెలుగులోకి అనువదిస్తోంది...',
    liveAiBadge: 'లైవ్ AI + సెర్చ్',
    verifiedAiBadge: 'ధృవీకరించిన AI ఫలితం',
    allSchemes: 'అన్ని పథకాలు',
    centralGovt: 'కేంద్ర ప్రభుత్వం',
    stateGovt: 'రాష్ట్ర ప్రభుత్వం',
    compareSelected: 'పోల్చి చూడండి',
    benefitTitle: 'ఆర్థిక ప్రయోజనం & సహాయం',
    whyQualify: 'మీరు ఎందుకు అర్హులు',
    requiredDocs: 'అవసరమైన పత్రాలు',
    listenAloud: 'వినండి',
    compare: 'పోల్చండి',
    saveScheme: 'పథకం సేవ్ చేయండి',
    saved: 'సేవ్ అయింది',
    applyPortal: 'అధికారిక పోర్టల్‌లో దరఖాస్తు చేయండి',

    savedTitle: 'సేవ్ చేసిన పథకాలు & మీసేవ స్లిప్',
    savedSubtitle: 'మీసేవ లేదా CSC కేంద్రానికి తీసుకెళ్లే చెక్‌లిస్ట్ స్లిప్ ప్రింట్ చేయండి.',
    generateSlip: 'మీసేవ / CSC స్లిప్ డౌన్‌లోడ్ చేయండి',
    loadingSaved: 'సేవ్ చేసిన పథకాలు లోడ్ అవుతున్నాయి...',
    noSavedTitle: 'ఇంకా సేవ్ చేసిన పథకాలు లేవు',
    noSavedDesc: 'గుర్తించండి పేజీకి వెళ్లి "పథకం సేవ్ చేయండి" పై క్లిక్ చేయండి.',
    slipHeading: 'మీసేవ / CSC పౌరుడి చెక్‌లిస్ట్ స్లిప్',
    printSlip: 'ప్రింట్ చేయండి',
    close: 'మూసివేయండి',
    slipSec1: '1. దరఖాస్తు చేయవలసిన పథకాలు',
    slipSec2: '2. తీసుకెళ్లవలసిన అసలు పత్రాలు (+ 2 జిరాక్స్)',

    vaultTitle: 'పత్రాల వాల్ట్ & AI ధృవీకరణ',
    vaultSubtitle:
      'ఆదాయ, కుల, ఆధార్, భూమి లేదా బోనఫైడ్ సర్టిఫికెట్లను అప్‌లోడ్ చేసి AI తో అర్హతను తనిఖీ చేసుకోండి.',
    uploadCardTitle: 'సర్టిఫికెట్ అప్‌లోడ్ చేయండి',
    certType: 'పత్రం రకం',
    chooseFile: 'ఫైల్ ఎంచుకోండి (JPG, PNG, PDF గరిష్టం 10MB)',
    uploadVerifyBtn: 'అప్‌లోడ్ & ధృవీకరించండి',
    checkingCert: 'సర్టిఫికెట్ తనిఖీ చేస్తోంది...',
    loadingVault: 'మీ పత్రాలు లోడ్ అవుతున్నాయి...',
    vaultEmptyTitle: 'మీ పత్రాల వాల్ట్ ఖాళీగా ఉంది',
    vaultEmptyDesc: 'AI ధృవీకరణ కోసం ఎడమవైపు పత్రాన్ని అప్‌లోడ్ చేయండి.',
    verified: 'ధృవీకరించబడింది',
    aiSummaryLabel: 'AI సారాంశం:',
    eligibilityNotesLabel: 'అర్హత సూచనలు:',

    loginSubtitle: 'సేవ్ చేసిన పథకాలు, మీసేవ స్లిప్ & పత్రాల వాల్ట్ కోసం లాగిన్ చేయండి',
    demoLoginBtn: '1-క్లిక్ డెమో పౌరుడి లాగిన్',
    orEmail: 'లేదా ఇమెయిల్ ద్వారా లాగిన్ చేయండి',
    emailLabel: 'ఇమెయిల్ చిరునామా',
    passwordLabel: 'పాస్‌వర్డ్',
    signInBtn: 'లాగిన్ చేయండి',
    newUserText: 'సహాయ్‌పాత్‌లో కొత్తవారా?',
    createAccountLink: 'ఖాతా సృష్టించండి',
    registerSubtitle: 'ఉచిత పౌరుడి ఖాతా సృష్టించుకోండి',
    fullNameLabel: 'పూర్తి పేరు',
    createAccountBtn: 'ఖాతా సృష్టించండి',
    alreadyRegistered: 'ఇప్పటికే ఖాతా ఉందా?',

    voiceHelperTitle: 'సహాయ్‌పాత్ వాయిస్ సహాయకుడు',
    voiceSahayak: 'వాయిస్ సహాయక్',
    modeSpeech: 'మాట్లాడి వినే మోడ్',
    modeText: 'టెక్స్ట్ మోడ్',
    tapToSpeak: 'మాట్లాడటానికి నొక్కండి (తెలుగు / हिंदी / English)',
    stopAndSend: 'ఆపి వెతకండి',
    cancel: 'రద్దు చేయండి',
    listeningStatus: 'వింటున్నాను...',
    aiSpeaking: 'AI మాట్లాడుతోంది...',
    thinkingStatus: 'పథకాలు వెతుకుతోంది...',
    readyStatus: 'మీ భాషలో మాట్లాడండి',
    replayVoice: 'మళ్లీ వినండి',
    stopVoice: 'ఆపండి',
    typePlaceholder: 'లేదా తెలుగు, హిందీ, ఇంగ్లీష్‌లో టైప్ చేయండి...',
    voiceWelcome:
      'నమస్కారం! మైక్ నొక్కి తెలుగు, హిందీ లేదా ఇంగ్లీష్‌లో మాట్లాడండి. నేను మీకు సరిపోయే పథకాలను వెతికి, సమాధానాన్ని వినిపిస్తాను.',
    toastDemoFilled: 'డెమో వివరాలు నింపబడ్డాయి! "అర్హమైన పథకాలు కనుగొనండి" నొక్కండి.'
  },
  hi: {
    brandSubtitle: 'AI आधारित सरकारी योजना एवं छात्रवृत्ति खोज',
    navDiscover: 'खोजें',
    navSaved: 'सहेजी गई योजनाएं',
    navVault: 'दस्तावेज़ वॉल्ट',
    talkToAi: 'AI से बात करें',
    talkToAiShort: 'AI वॉइस',
    login: 'लॉगिन',
    logout: 'लॉगआउट',
    lightMode: 'लाइट मोड चालू करें',
    darkMode: 'डार्क मोड चालू करें',

    heroBadge: 'ग्रामीण एवं शहरी भारत कल्याण मार्गदर्शिका',
    heroTitle: 'हर पात्र सरकारी योजना, सरल भाषा में।',
    heroDesc:
      'छात्रों, किसानों, महिला उद्यमियों और वरिष्ठ नागरिकों के लिए केंद्र व राज्य सरकार की योजनाएं अपनी भाषा में खोजें।',

    profileTitle: 'नागरिक प्रोफ़ाइल',
    profileSubtitle: 'अपने लिए उपयुक्त योजनाएं खोजें',
    fillDemo: 'डेमो प्रोफ़ाइल भरें',
    labelState: 'राज्य',
    labelRole: 'भूमिका',
    labelEducation: 'शिक्षा',
    labelIncome: 'वार्षिक पारिवारिक आय',
    labelCategory: 'सामाजिक श्रेणी',
    labelGoal: 'विशेष लक्ष्य',
    goalPlaceholder: 'जैसे: B.Tech छात्रवृत्ति, सोलर पंप, लोन...',
    findSchemes: 'पात्र योजनाएं खोजें',
    findingSchemes: 'योजनाएं खोजी जा रही हैं...',
    decodeRejection: 'अस्वीकृति SMS समझें',

    stepLoadingTitle: 'आपके लिए सरकारी योजनाएं खोजी जा रही हैं...',
    step1: 'आपकी प्रोफ़ाइल और आय की जांच हो रही है...',
    step2: 'केंद्र व राज्य सरकार के पोर्टल देखे जा रहे हैं...',
    step3: 'लाभ राशि, अंतिम तिथि और आवश्यक दस्तावेज़ तैयार हो रहे हैं...',
    welcomeBadge: 'केंद्र व राज्य सरकार की सत्यापित कल्याण योजनाएं',
    welcomeTitle: 'कुछ सेकंड में अपनी पात्र योजनाएं जानें',
    welcomeDesc:
      'बाईं ओर अपनी प्रोफ़ाइल भरें — या तेलुगु, हिंदी, अंग्रेज़ी में AI से बोलकर छात्रवृत्ति, किसान सब्सिडी व पेंशन खोजें।',
    card1Title: '1. सरल मिलान',
    card1Desc: 'आपके राज्य, भूमिका और आय के अनुसार योजनाएं।',
    card2Title: '2. बोलें और सुनें',
    card2Desc: 'हिंदी, तेलुगु या अंग्रेज़ी में बोलें और सुनें।',
    card3Title: '3. मीसेवा / CSC तैयार',
    card3Desc: 'योजनाओं की तुलना करें और पर्ची प्रिंट करें।',
    showSchemesBtn: 'योजनाएं दिखाएं:',

    aiSummaryTitle: 'AI शोध सारांश',
    translatingStatus: 'योजनाओं का हिंदी में अनुवाद हो रहा है...',
    liveAiBadge: 'लाइव AI + खोज',
    verifiedAiBadge: 'सत्यापित AI मिलान',
    allSchemes: 'सभी योजनाएं',
    centralGovt: 'केंद्र सरकार',
    stateGovt: 'राज्य सरकार',
    compareSelected: 'तुलना करें',
    benefitTitle: 'आर्थिक लाभ व सहायता',
    whyQualify: 'आप क्यों पात्र हैं',
    requiredDocs: 'आवश्यक दस्तावेज़',
    listenAloud: 'सुनें',
    compare: 'तुलना',
    saveScheme: 'योजना सहेजें',
    saved: 'सहेजी गई',
    applyPortal: 'आधिकारिक पोर्टल पर आवेदन करें',

    savedTitle: 'सहेजी गई योजनाएं व मीसेवा पर्ची',
    savedSubtitle: 'अपने नजदीकी मीसेवा / CSC केंद्र के लिए चेकलिस्ट पर्ची प्रिंट करें।',
    generateSlip: 'मीसेवा / CSC पर्ची डाउनलोड करें',
    loadingSaved: 'सहेजी गई योजनाएं लोड हो रही हैं...',
    noSavedTitle: 'अभी कोई सहेजी गई योजना नहीं है',
    noSavedDesc: 'खोजें पेज पर जाएं और "योजना सहेजें" पर क्लिक करें।',
    slipHeading: 'मीसेवा / CSC नागरिक तैयारी पर्ची',
    printSlip: 'प्रिंट करें',
    close: 'बंद करें',
    slipSec1: '1. आवेदन की जाने वाली योजनाएं',
    slipSec2: '2. ये मूल दस्तावेज़ साथ ले जाएं (+ 2 फोटोकॉपी)',

    vaultTitle: 'दस्तावेज़ वॉल्ट व AI सत्यापन',
    vaultSubtitle:
      'आय, जाति, आधार, भूमि या बोनाफाइड प्रमाणपत्र अपलोड कर AI से पात्रता जांचें।',
    uploadCardTitle: 'प्रमाणपत्र अपलोड करें',
    certType: 'दस्तावेज़ प्रकार',
    chooseFile: 'फ़ाइल चुनें (JPG, PNG, PDF अधिकतम 10MB)',
    uploadVerifyBtn: 'अपलोड व सत्यापित करें',
    checkingCert: 'प्रमाणपत्र जांचा जा रहा है...',
    loadingVault: 'दस्तावेज़ लोड हो रहे हैं...',
    vaultEmptyTitle: 'आपका दस्तावेज़ वॉल्ट खाली है',
    vaultEmptyDesc: 'AI सत्यापन के लिए बाईं ओर से प्रमाणपत्र अपलोड करें।',
    verified: 'सत्यापित',
    aiSummaryLabel: 'AI सारांश:',
    eligibilityNotesLabel: 'पात्रता नोट्स:',

    loginSubtitle: 'सहेजी गई योजनाओं, मीसेवा पर्ची व वॉल्ट के लिए लॉगिन करें',
    demoLoginBtn: '1-क्लिक डेमो नागरिक लॉगिन',
    orEmail: 'या ईमेल से लॉगिन करें',
    emailLabel: 'ईमेल पता',
    passwordLabel: 'पासवर्ड',
    signInBtn: 'लॉगिन करें',
    newUserText: 'सहायपाथ पर नए हैं?',
    createAccountLink: 'नया खाता बनाएं',
    registerSubtitle: 'अपना निःशुल्क नागरिक खाता बनाएं',
    fullNameLabel: 'पूरा नाम',
    createAccountBtn: 'खाता बनाएं',
    alreadyRegistered: 'पहले से खाता है?',

    voiceHelperTitle: 'सहायपाथ वॉइस सहायक',
    voiceSahayak: 'वॉइस सहायक',
    modeSpeech: 'बोलें और सुनें मोड',
    modeText: 'टेक्स्ट मोड',
    tapToSpeak: 'बोलने के लिए दबाएं (తెలుగు / हिंदी / English)',
    stopAndSend: 'रोकें और खोजें',
    cancel: 'रद्द करें',
    listeningStatus: 'सुन रहा हूं...',
    aiSpeaking: 'AI बोल रहा है...',
    thinkingStatus: 'योजनाएं खोज रहा हूं...',
    readyStatus: 'किसी भी भारतीय भाषा में बोलें',
    replayVoice: 'फिर सुनें',
    stopVoice: 'रोकें',
    typePlaceholder: 'या हिंदी, तेलुगु, अंग्रेज़ी में लिखें...',
    voiceWelcome:
      'नमस्ते! माइक दबाएं और हिंदी, तेलुगु या अंग्रेज़ी में बोलें। मैं आपके लिए सही योजनाएं खोजूंगा और उत्तर बोलकर सुनाऊंगा।',
    toastDemoFilled: 'डेमो प्रोफ़ाइल भर दी गई है! "पात्र योजनाएं खोजें" पर क्लिक करें।'
  }
};

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'en' || saved === 'te' || saved === 'hi' ? saved : 'en';
  });

  useEffect(() => {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((nextLang) => {
    if (nextLang === 'en' || nextLang === 'te' || nextLang === 'hi') {
      setLangState(nextLang);
    } else if (nextLang === 'Telugu' || nextLang === 'te-IN') {
      setLangState('te');
    } else if (nextLang === 'Hindi' || nextLang === 'hi-IN') {
      setLangState('hi');
    } else {
      setLangState('en');
    }
  }, []);

  const t = useCallback(
    (key) => {
      return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? key;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        t,
        langName: LANG_META[lang].name,
        ttsCode: LANG_META[lang].tts
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
