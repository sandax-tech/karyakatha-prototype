const $ = (id) => document.getElementById(id);
let pendingCommand = null;
let activeLanguage = "English";
let recognition = null;

const LANGUAGE_TAGS = {
  Hindi: "hi-IN", Kannada: "kn-IN", Tamil: "ta-IN",
  Telugu: "te-IN", Bengali: "bn-IN", English: "en-IN"
};

const TRANSLATIONS = {
  English: {
    welcome: "Welcome back", tagline: "Your work. Your record.", prototype: "PROTOTYPE",
    wageTracker: "WAGE TRACKER", welcomeSub: "Speak or type to keep a simple record of your work and payments.",
    editProfile: "Edit profile", voiceAssistant: "VOICE ASSISTANT", whatRecord: "What would you like to record?",
    tryExamples: "Try: “I worked from 9 AM to 6 PM today” or “I received ₹500 advance”.",
    startSpeaking: "🎙️ Start speaking", voiceReady: "Voice input is ready when supported by your browser.",
    orType: "Or type what you want to record", commandPlaceholder: "Example: I worked from 9 AM to 6 PM today",
    review: "Review", voiceNote: "Voice recognition uses your browser. No external AI key is required. Always review details before saving.",
    reviewBeforeSave: "Review before saving", confirmSave: "Confirm and save", cancel: "Cancel",
    totalEarned: "Total earned", workOvertime: "Work + overtime", paymentsReceived: "Payments received",
    paymentsAdvances: "Payments + advances", estimatedBalance: "Estimated balance", earnedMinusReceived: "Earned minus received",
    workDiary: "WORK DIARY", recordWorkday: "Record a workday", date: "Date", startedAt: "Started at",
    finishedAt: "Finished at", breakMinutes: "Break (minutes)", noteOptional: "Note (optional)",
    sitePlaceholder: "e.g. Site name or task", saveWorkday: "Save workday", paymentDiary: "PAYMENT DIARY",
    recordMoney: "Record money received", amount: "Amount (₹)", type: "Type", payment: "Payment", advance: "Advance",
    paymentPlaceholder: "e.g. Received from contractor", savePayment: "Save payment", yourRecords: "YOUR RECORDS",
    recentWorkdays: "Recent workdays", noWorkdays: "No workdays recorded yet.", moneyReceived: "MONEY RECEIVED",
    paymentHistory: "Payment history", noPayments: "No payments recorded yet.", settings: "SETTINGS",
    workerProfile: "Worker profile", name: "Name", occupation: "Occupation", preferredLanguage: "Preferred language",
    dailyWage: "Daily wage (₹)", standardHours: "Standard hours/day", overtimeRate: "Overtime rate (₹/hour)",
    saveProfile: "Save profile", footerNote: "Prototype only · Balance is an estimate based on the details entered. It is not a legal wage calculation.",
    workSaved: "Workday saved.", paymentSaved: "Payment saved.", profileUpdated: "Profile updated.", recordSaved: "Your record has been saved.",
    workDeleted: "Workday deleted.", paymentDeleted: "Payment deleted.", nothingSaved: "Nothing was saved.",
    noVoice: "Voice input is not supported in this browser. You can type instead.", listening: "Listening… speak clearly.",
    listeningStopped: "Listening stopped.", voiceBusy: "Microphone is busy. Try again or type instead.",
    deleteWork: "Delete this workday record?", deletePayment: "Delete this payment record?", noNote: "No note added",
    hours: "hours", overtimeHours: "overtime hours", heard: "Heard"
  },
  Hindi: {
    welcome: "वापसी पर स्वागत है", tagline: "आपका काम। आपका रिकॉर्ड।", prototype: "प्रोटोटाइप",
    wageTracker: "मज़दूरी ट्रैकर", welcomeSub: "अपने काम और भुगतान का आसान रिकॉर्ड बोलकर या लिखकर रखें।",
    editProfile: "प्रोफ़ाइल बदलें", voiceAssistant: "आवाज़ सहायक", whatRecord: "आप क्या दर्ज करना चाहते हैं?",
    tryExamples: "उदाहरण: “आज सुबह 9 से शाम 6 बजे तक काम किया” या “मुझे ₹500 एडवांस मिले।”",
    startSpeaking: "🎙️ बोलना शुरू करें", voiceReady: "ब्राउज़र में सुविधा उपलब्ध होने पर आवाज़ से जानकारी दर्ज करें।",
    orType: "या जो दर्ज करना है, वह लिखें", commandPlaceholder: "उदाहरण: आज सुबह 9 से शाम 6 बजे तक काम किया",
    review: "जाँचें", voiceNote: "आवाज़ पहचान आपके ब्राउज़र से होती है। सेव करने से पहले जानकारी जाँचें।",
    reviewBeforeSave: "सेव करने से पहले जाँचें", confirmSave: "पुष्टि करें और सेव करें", cancel: "रद्द करें",
    totalEarned: "कुल कमाई", workOvertime: "काम + ओवरटाइम", paymentsReceived: "मिले हुए भुगतान",
    paymentsAdvances: "भुगतान + एडवांस", estimatedBalance: "अनुमानित बाकी रकम", earnedMinusReceived: "कमाई में से मिले पैसे घटाकर",
    workDiary: "काम की डायरी", recordWorkday: "काम का दिन दर्ज करें", date: "तारीख", startedAt: "शुरू होने का समय",
    finishedAt: "खत्म होने का समय", breakMinutes: "ब्रेक (मिनट)", noteOptional: "नोट (ज़रूरी नहीं)",
    sitePlaceholder: "जैसे साइट का नाम या काम", saveWorkday: "काम सेव करें", paymentDiary: "भुगतान की डायरी",
    recordMoney: "मिले हुए पैसे दर्ज करें", amount: "रकम (₹)", type: "प्रकार", payment: "भुगतान", advance: "एडवांस",
    paymentPlaceholder: "जैसे ठेकेदार से मिले", savePayment: "भुगतान सेव करें", yourRecords: "आपके रिकॉर्ड",
    recentWorkdays: "हाल के काम के दिन", noWorkdays: "अभी तक कोई काम दर्ज नहीं है।", moneyReceived: "मिले हुए पैसे",
    paymentHistory: "भुगतान का इतिहास", noPayments: "अभी तक कोई भुगतान दर्ज नहीं है।", settings: "सेटिंग्स",
    workerProfile: "कामगार की प्रोफ़ाइल", name: "नाम", occupation: "काम", preferredLanguage: "पसंदीदा भाषा",
    dailyWage: "दैनिक मज़दूरी (₹)", standardHours: "रोज़ के सामान्य घंटे", overtimeRate: "ओवरटाइम दर (₹/घंटा)",
    saveProfile: "प्रोफ़ाइल सेव करें", footerNote: "केवल प्रोटोटाइप · बाकी रकम दर्ज की गई जानकारी पर आधारित अनुमान है, कानूनी मज़दूरी की गणना नहीं।",
    workSaved: "काम का दिन सेव हो गया।", paymentSaved: "भुगतान सेव हो गया।", profileUpdated: "प्रोफ़ाइल अपडेट हो गई।", recordSaved: "आपका रिकॉर्ड सेव हो गया।",
    workDeleted: "काम का रिकॉर्ड हटा दिया गया।", paymentDeleted: "भुगतान का रिकॉर्ड हटा दिया गया।", nothingSaved: "कुछ भी सेव नहीं किया गया।",
    noVoice: "इस ब्राउज़र में आवाज़ की सुविधा नहीं है। आप लिखकर दर्ज कर सकते हैं।", listening: "सुन रहे हैं… साफ़ बोलें।",
    listeningStopped: "सुनना बंद हो गया।", voiceBusy: "माइक्रोफ़ोन व्यस्त है। फिर कोशिश करें या लिखें।",
    deleteWork: "क्या यह काम का रिकॉर्ड हटाना है?", deletePayment: "क्या यह भुगतान रिकॉर्ड हटाना है?", noNote: "कोई नोट नहीं",
    hours: "घंटे", overtimeHours: "ओवरटाइम घंटे", heard: "सुना गया"
  },
  Kannada: {
    welcome: "ಮರಳಿ ಸ್ವಾಗತ", tagline: "ನಿಮ್ಮ ಕೆಲಸ. ನಿಮ್ಮ ದಾಖಲೆ.", prototype: "ಮಾದರಿ",
    wageTracker: "ವೇತನ ಟ್ರ್ಯಾಕರ್", welcomeSub: "ನಿಮ್ಮ ಕೆಲಸ ಮತ್ತು ಪಾವತಿಗಳನ್ನು ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ ದಾಖಲಿಸಿ.",
    editProfile: "ಪ್ರೊಫೈಲ್ ಬದಲಿಸಿ", voiceAssistant: "ಧ್ವನಿ ಸಹಾಯಕ", whatRecord: "ನೀವು ಏನನ್ನು ದಾಖಲಿಸಲು ಬಯಸುತ್ತೀರಿ?",
    tryExamples: "ಉದಾಹರಣೆ: “ಇಂದು ಬೆಳಿಗ್ಗೆ 9ರಿಂದ ಸಂಜೆ 6ರವರೆಗೆ ಕೆಲಸ ಮಾಡಿದೆ” ಅಥವಾ “₹500 ಮುಂಗಡ ಸಿಕ್ಕಿತು.”",
    startSpeaking: "🎙️ ಮಾತನಾಡಲು ಪ್ರಾರಂಭಿಸಿ", voiceReady: "ನಿಮ್ಮ ಬ್ರೌಸರ್ ಬೆಂಬಲಿಸಿದರೆ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಲಭ್ಯವಿದೆ.",
    orType: "ಅಥವಾ ದಾಖಲಿಸಬೇಕಾದುದನ್ನು ಟೈಪ್ ಮಾಡಿ", commandPlaceholder: "ಉದಾ: ಇಂದು ಬೆಳಿಗ್ಗೆ 9ರಿಂದ ಸಂಜೆ 6ರವರೆಗೆ ಕೆಲಸ ಮಾಡಿದೆ",
    review: "ಪರಿಶೀಲಿಸಿ", voiceNote: "ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಬ್ರೌಸರ್ ಮೂಲಕ ನಡೆಯುತ್ತದೆ. ಉಳಿಸುವ ಮೊದಲು ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
    reviewBeforeSave: "ಉಳಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ", confirmSave: "ದೃಢೀಕರಿಸಿ ಮತ್ತು ಉಳಿಸಿ", cancel: "ರದ್ದುಮಾಡಿ",
    totalEarned: "ಒಟ್ಟು ಗಳಿಕೆ", workOvertime: "ಕೆಲಸ + ಹೆಚ್ಚುವರಿ ಸಮಯ", paymentsReceived: "ಪಡೆದ ಪಾವತಿಗಳು",
    paymentsAdvances: "ಪಾವತಿಗಳು + ಮುಂಗಡಗಳು", estimatedBalance: "ಅಂದಾಜು ಬಾಕಿ", earnedMinusReceived: "ಗಳಿಕೆಯಿಂದ ಪಡೆದ ಹಣ ಕಡಿತ",
    workDiary: "ಕೆಲಸದ ಡೈರಿ", recordWorkday: "ಕೆಲಸದ ದಿನ ದಾಖಲಿಸಿ", date: "ದಿನಾಂಕ", startedAt: "ಪ್ರಾರಂಭ ಸಮಯ",
    finishedAt: "ಮುಗಿದ ಸಮಯ", breakMinutes: "ವಿರಾಮ (ನಿಮಿಷ)", noteOptional: "ಟಿಪ್ಪಣಿ (ಐಚ್ಛಿಕ)",
    sitePlaceholder: "ಉದಾ: ಸ್ಥಳದ ಹೆಸರು ಅಥವಾ ಕೆಲಸ", saveWorkday: "ಕೆಲಸದ ದಿನ ಉಳಿಸಿ", paymentDiary: "ಪಾವತಿ ಡೈರಿ",
    recordMoney: "ಪಡೆದ ಹಣ ದಾಖಲಿಸಿ", amount: "ಮೊತ್ತ (₹)", type: "ವಿಧ", payment: "ಪಾವತಿ", advance: "ಮುಂಗಡ",
    paymentPlaceholder: "ಉದಾ: ಗುತ್ತಿಗೆದಾರರಿಂದ ಪಡೆದದ್ದು", savePayment: "ಪಾವತಿ ಉಳಿಸಿ", yourRecords: "ನಿಮ್ಮ ದಾಖಲೆಗಳು",
    recentWorkdays: "ಇತ್ತೀಚಿನ ಕೆಲಸದ ದಿನಗಳು", noWorkdays: "ಇನ್ನೂ ಯಾವುದೇ ಕೆಲಸದ ದಿನ ದಾಖಲಿಸಿಲ್ಲ.", moneyReceived: "ಪಡೆದ ಹಣ",
    paymentHistory: "ಪಾವತಿ ಇತಿಹಾಸ", noPayments: "ಇನ್ನೂ ಯಾವುದೇ ಪಾವತಿ ದಾಖಲಿಸಿಲ್ಲ.", settings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
    workerProfile: "ಕಾರ್ಮಿಕರ ಪ್ರೊಫೈಲ್", name: "ಹೆಸರು", occupation: "ಉದ್ಯೋಗ", preferredLanguage: "ಆದ್ಯತೆಯ ಭಾಷೆ",
    dailyWage: "ದೈನಂದಿನ ವೇತನ (₹)", standardHours: "ದಿನದ ಸಾಮಾನ್ಯ ಗಂಟೆಗಳು", overtimeRate: "ಹೆಚ್ಚುವರಿ ಸಮಯದ ದರ (₹/ಗಂಟೆ)",
    saveProfile: "ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ", footerNote: "ಮಾದರಿ ಮಾತ್ರ · ಬಾಕಿ ಮೊತ್ತವು ನಮೂದಿಸಿದ ವಿವರಗಳ ಆಧಾರದ ಅಂದಾಜು; ಕಾನೂನುಬದ್ಧ ವೇತನ ಲೆಕ್ಕವಲ್ಲ.",
    workSaved: "ಕೆಲಸದ ದಿನವನ್ನು ಉಳಿಸಲಾಗಿದೆ.", paymentSaved: "ಪಾವತಿಯನ್ನು ಉಳಿಸಲಾಗಿದೆ.", profileUpdated: "ಪ್ರೊಫೈಲ್ ನವೀಕರಿಸಲಾಗಿದೆ.", recordSaved: "ನಿಮ್ಮ ದಾಖಲೆಯನ್ನು ಉಳಿಸಲಾಗಿದೆ.",
    workDeleted: "ಕೆಲಸದ ದಾಖಲೆ ಅಳಿಸಲಾಗಿದೆ.", paymentDeleted: "ಪಾವತಿ ದಾಖಲೆ ಅಳಿಸಲಾಗಿದೆ.", nothingSaved: "ಯಾವುದನ್ನೂ ಉಳಿಸಲಾಗಿಲ್ಲ.",
    noVoice: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಬೆಂಬಲವಿಲ್ಲ. ಬದಲಿಗೆ ಟೈಪ್ ಮಾಡಬಹುದು.", listening: "ಕೇಳಲಾಗುತ್ತಿದೆ… ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ.",
    listeningStopped: "ಕೇಳುವುದನ್ನು ನಿಲ್ಲಿಸಲಾಗಿದೆ.", voiceBusy: "ಮೈಕ್ರೊಫೋನ್ ಬಳಕೆಯಲ್ಲಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.",
    deleteWork: "ಈ ಕೆಲಸದ ದಾಖಲೆಯನ್ನು ಅಳಿಸಬೇಕೇ?", deletePayment: "ಈ ಪಾವತಿ ದಾಖಲೆಯನ್ನು ಅಳಿಸಬೇಕೇ?", noNote: "ಟಿಪ್ಪಣಿ ಇಲ್ಲ", hours: "ಗಂಟೆಗಳು", overtimeHours: "ಹೆಚ್ಚುವರಿ ಗಂಟೆಗಳು", heard: "ಕೇಳಿದ್ದು"
  },
  Tamil: {
    welcome: "மீண்டும் வரவேற்கிறோம்", tagline: "உங்கள் வேலை. உங்கள் பதிவு.", prototype: "முன்மாதிரி",
    wageTracker: "கூலி கண்காணிப்பு", welcomeSub: "உங்கள் வேலை மற்றும் பணம் பெற்ற விவரங்களைப் பேசியோ தட்டச்சு செய்தோ பதிவு செய்யுங்கள்.",
    editProfile: "சுயவிவரத்தைத் திருத்து", voiceAssistant: "குரல் உதவியாளர்", whatRecord: "எதைப் பதிவு செய்ய விரும்புகிறீர்கள்?",
    tryExamples: "உதாரணம்: “இன்று காலை 9 முதல் மாலை 6 வரை வேலை செய்தேன்” அல்லது “₹500 முன்பணம் பெற்றேன்.”",
    startSpeaking: "🎙️ பேசத் தொடங்கு", voiceReady: "உங்கள் உலாவி ஆதரித்தால் குரல் உள்ளீடு கிடைக்கும்.",
    orType: "அல்லது பதிவு செய்ய வேண்டியதைத் தட்டச்சு செய்யுங்கள்", commandPlaceholder: "உதா: இன்று காலை 9 முதல் மாலை 6 வரை வேலை செய்தேன்",
    review: "சரிபார்க்கவும்", voiceNote: "குரல் அடையாளம் உலாவி மூலம் செயல்படும். சேமிப்பதற்கு முன் விவரங்களைச் சரிபார்க்கவும்.",
    reviewBeforeSave: "சேமிப்பதற்கு முன் சரிபார்க்கவும்", confirmSave: "உறுதிசெய்து சேமி", cancel: "ரத்து செய்",
    totalEarned: "மொத்த வருமானம்", workOvertime: "வேலை + கூடுதல் நேரம்", paymentsReceived: "பெற்ற பணம்",
    paymentsAdvances: "பணம் + முன்பணம்", estimatedBalance: "மதிப்பிடப்பட்ட நிலுவை", earnedMinusReceived: "வருமானத்தில் பெற்றதைக் கழித்தது",
    workDiary: "வேலைப் பதிவு", recordWorkday: "வேலை நாளைப் பதிவு செய்", date: "தேதி", startedAt: "தொடங்கிய நேரம்",
    finishedAt: "முடித்த நேரம்", breakMinutes: "இடைவேளை (நிமிடங்கள்)", noteOptional: "குறிப்பு (விருப்பம்)",
    sitePlaceholder: "உதா: இடத்தின் பெயர் அல்லது வேலை", saveWorkday: "வேலை நாளைச் சேமி", paymentDiary: "பணப் பதிவு",
    recordMoney: "பெற்ற பணத்தைப் பதிவு செய்", amount: "தொகை (₹)", type: "வகை", payment: "பணம்", advance: "முன்பணம்",
    paymentPlaceholder: "உதா: ஒப்பந்ததாரரிடமிருந்து பெற்றது", savePayment: "பணத்தைச் சேமி", yourRecords: "உங்கள் பதிவுகள்",
    recentWorkdays: "சமீபத்திய வேலை நாட்கள்", noWorkdays: "வேலை நாட்கள் எதுவும் இன்னும் பதிவு செய்யப்படவில்லை.", moneyReceived: "பெற்ற பணம்",
    paymentHistory: "பண வரலாறு", noPayments: "பணம் எதுவும் இன்னும் பதிவு செய்யப்படவில்லை.", settings: "அமைப்புகள்",
    workerProfile: "தொழிலாளர் சுயவிவரம்", name: "பெயர்", occupation: "தொழில்", preferredLanguage: "விருப்ப மொழி",
    dailyWage: "தினக்கூலி (₹)", standardHours: "ஒரு நாளின் வழக்கமான மணிநேரம்", overtimeRate: "கூடுதல் நேரக் கட்டணம் (₹/மணி)",
    saveProfile: "சுயவிவரத்தைச் சேமி", footerNote: "முன்மாதிரி மட்டும் · நிலுவைத் தொகை உள்ளிட்ட விவரங்களின் அடிப்படையிலான மதிப்பீடு; சட்டப்பூர்வக் கணக்கீடு அல்ல.",
    workSaved: "வேலை நாள் சேமிக்கப்பட்டது.", paymentSaved: "பணம் பதிவு செய்யப்பட்டது.", profileUpdated: "சுயவிவரம் புதுப்பிக்கப்பட்டது.", recordSaved: "உங்கள் பதிவு சேமிக்கப்பட்டது.",
    workDeleted: "வேலைப் பதிவு நீக்கப்பட்டது.", paymentDeleted: "பணப் பதிவு நீக்கப்பட்டது.", nothingSaved: "எதுவும் சேமிக்கப்படவில்லை.",
    noVoice: "இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை. தட்டச்சு செய்யலாம்.", listening: "கேட்கிறது… தெளிவாகப் பேசுங்கள்.",
    listeningStopped: "கேட்பது நிறுத்தப்பட்டது.", voiceBusy: "மைக்ரோஃபோன் பயன்பாட்டில் உள்ளது. மீண்டும் முயற்சிக்கவும் அல்லது தட்டச்சு செய்யவும்.",
    deleteWork: "இந்த வேலைப் பதிவை நீக்கவா?", deletePayment: "இந்தப் பணப் பதிவை நீக்கவா?", noNote: "குறிப்பு இல்லை", hours: "மணி நேரம்", overtimeHours: "கூடுதல் நேரம்", heard: "கேட்டது"
  },
  Telugu: {
    welcome: "తిరిగి స్వాగతం", tagline: "మీ పని. మీ రికార్డు.", prototype: "ప్రోటోటైప్",
    wageTracker: "వేతన ట్రాకర్", welcomeSub: "మీ పని మరియు చెల్లింపులను మాట్లాడి లేదా టైప్ చేసి నమోదు చేయండి.",
    editProfile: "ప్రొఫైల్ మార్చండి", voiceAssistant: "వాయిస్ సహాయకుడు", whatRecord: "మీరు ఏమి నమోదు చేయాలనుకుంటున్నారు?",
    tryExamples: "ఉదాహరణ: “ఈ రోజు ఉదయం 9 నుంచి సాయంత్రం 6 వరకు పని చేశాను” లేదా “₹500 అడ్వాన్స్ వచ్చింది.”",
    startSpeaking: "🎙️ మాట్లాడటం ప్రారంభించండి", voiceReady: "మీ బ్రౌజర్ మద్దతు ఇస్తే వాయిస్ ఇన్‌పుట్ అందుబాటులో ఉంటుంది.",
    orType: "లేదా నమోదు చేయాల్సినది టైప్ చేయండి", commandPlaceholder: "ఉదా: ఈ రోజు ఉదయం 9 నుంచి సాయంత్రం 6 వరకు పని చేశాను",
    review: "పరిశీలించండి", voiceNote: "వాయిస్ గుర్తింపు బ్రౌజర్ ద్వారా పనిచేస్తుంది. సేవ్ చేసే ముందు వివరాలను పరిశీలించండి.",
    reviewBeforeSave: "సేవ్ చేసే ముందు పరిశీలించండి", confirmSave: "నిర్ధారించి సేవ్ చేయండి", cancel: "రద్దు చేయండి",
    totalEarned: "మొత్తం సంపాదన", workOvertime: "పని + ఓవర్‌టైమ్", paymentsReceived: "అందిన చెల్లింపులు",
    paymentsAdvances: "చెల్లింపులు + అడ్వాన్స్‌లు", estimatedBalance: "అంచనా బాకీ", earnedMinusReceived: "సంపాదన నుంచి అందిన మొత్తం తీసివేత",
    workDiary: "పని డైరీ", recordWorkday: "పని రోజును నమోదు చేయండి", date: "తేదీ", startedAt: "ప్రారంభ సమయం",
    finishedAt: "ముగింపు సమయం", breakMinutes: "విరామం (నిమిషాలు)", noteOptional: "గమనిక (ఐచ్ఛికం)",
    sitePlaceholder: "ఉదా: సైట్ పేరు లేదా పని", saveWorkday: "పని రోజును సేవ్ చేయండి", paymentDiary: "చెల్లింపుల డైరీ",
    recordMoney: "అందిన డబ్బును నమోదు చేయండి", amount: "మొత్తం (₹)", type: "రకం", payment: "చెల్లింపు", advance: "అడ్వాన్స్",
    paymentPlaceholder: "ఉదా: కాంట్రాక్టర్ నుంచి అందింది", savePayment: "చెల్లింపును సేవ్ చేయండి", yourRecords: "మీ రికార్డులు",
    recentWorkdays: "ఇటీవలి పని రోజులు", noWorkdays: "ఇంకా పని రోజులు నమోదు కాలేదు.", moneyReceived: "అందిన డబ్బు",
    paymentHistory: "చెల్లింపుల చరిత్ర", noPayments: "ఇంకా చెల్లింపులు నమోదు కాలేదు.", settings: "సెట్టింగ్‌లు",
    workerProfile: "కార్మికుడి ప్రొఫైల్", name: "పేరు", occupation: "వృత్తి", preferredLanguage: "ఇష్టమైన భాష",
    dailyWage: "రోజువారీ వేతనం (₹)", standardHours: "రోజుకు సాధారణ గంటలు", overtimeRate: "ఓవర్‌టైమ్ రేటు (₹/గంట)",
    saveProfile: "ప్రొఫైల్ సేవ్ చేయండి", footerNote: "ప్రోటోటైప్ మాత్రమే · బాకీ మొత్తం నమోదు చేసిన వివరాల ఆధారంగా అంచనా; చట్టపరమైన వేతన లెక్క కాదు.",
    workSaved: "పని రోజు సేవ్ అయింది.", paymentSaved: "చెల్లింపు సేవ్ అయింది.", profileUpdated: "ప్రొఫైల్ నవీకరించబడింది.", recordSaved: "మీ రికార్డు సేవ్ అయింది.",
    workDeleted: "పని రికార్డు తొలగించబడింది.", paymentDeleted: "చెల్లింపు రికార్డు తొలగించబడింది.", nothingSaved: "ఏదీ సేవ్ చేయలేదు.",
    noVoice: "ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్‌కు మద్దతు లేదు. బదులుగా టైప్ చేయండి.", listening: "వింటున్నాం… స్పష్టంగా మాట్లాడండి.",
    listeningStopped: "వినడం ఆగింది.", voiceBusy: "మైక్రోఫోన్ బిజీగా ఉంది. మళ్లీ ప్రయత్నించండి లేదా టైప్ చేయండి.",
    deleteWork: "ఈ పని రికార్డును తొలగించాలా?", deletePayment: "ఈ చెల్లింపు రికార్డును తొలగించాలా?", noNote: "గమనిక లేదు", hours: "గంటలు", overtimeHours: "ఓవర్‌టైమ్ గంటలు", heard: "విన్నది"
  },
  Bengali: {
    welcome: "আবার স্বাগতম", tagline: "আপনার কাজ। আপনার হিসাব।", prototype: "প্রোটোটাইপ",
    wageTracker: "মজুরি ট্র্যাকার", welcomeSub: "কথা বলে বা লিখে আপনার কাজ ও পেমেন্টের সহজ হিসাব রাখুন।",
    editProfile: "প্রোফাইল সম্পাদনা", voiceAssistant: "ভয়েস সহায়ক", whatRecord: "আপনি কী নথিভুক্ত করতে চান?",
    tryExamples: "উদাহরণ: “আজ সকাল ৯টা থেকে সন্ধ্যা ৬টা পর্যন্ত কাজ করেছি” অথবা “₹৫০০ অগ্রিম পেয়েছি।”",
    startSpeaking: "🎙️ কথা বলা শুরু করুন", voiceReady: "আপনার ব্রাউজার সমর্থন করলে ভয়েস ইনপুট ব্যবহার করা যাবে।",
    orType: "অথবা যা নথিভুক্ত করতে চান লিখুন", commandPlaceholder: "উদাহরণ: আজ সকাল ৯টা থেকে সন্ধ্যা ৬টা পর্যন্ত কাজ করেছি",
    review: "পর্যালোচনা", voiceNote: "ভয়েস শনাক্তকরণ ব্রাউজারের মাধ্যমে হয়। সংরক্ষণের আগে তথ্য যাচাই করুন।",
    reviewBeforeSave: "সংরক্ষণের আগে যাচাই করুন", confirmSave: "নিশ্চিত করে সংরক্ষণ করুন", cancel: "বাতিল",
    totalEarned: "মোট আয়", workOvertime: "কাজ + অতিরিক্ত সময়", paymentsReceived: "পাওয়া টাকা",
    paymentsAdvances: "পেমেন্ট + অগ্রিম", estimatedBalance: "আনুমানিক বকেয়া", earnedMinusReceived: "আয় থেকে পাওয়া টাকা বাদ",
    workDiary: "কাজের ডায়েরি", recordWorkday: "কাজের দিন নথিভুক্ত করুন", date: "তারিখ", startedAt: "শুরুর সময়",
    finishedAt: "শেষের সময়", breakMinutes: "বিরতি (মিনিট)", noteOptional: "নোট (ঐচ্ছিক)",
    sitePlaceholder: "যেমন কাজের জায়গা বা কাজের নাম", saveWorkday: "কাজের দিন সংরক্ষণ করুন", paymentDiary: "পেমেন্টের ডায়েরি",
    recordMoney: "পাওয়া টাকা নথিভুক্ত করুন", amount: "পরিমাণ (₹)", type: "ধরন", payment: "পেমেন্ট", advance: "অগ্রিম",
    paymentPlaceholder: "যেমন ঠিকাদারের কাছ থেকে পেয়েছেন", savePayment: "পেমেন্ট সংরক্ষণ করুন", yourRecords: "আপনার রেকর্ড",
    recentWorkdays: "সাম্প্রতিক কাজের দিন", noWorkdays: "এখনও কোনো কাজের দিন নথিভুক্ত হয়নি।", moneyReceived: "পাওয়া টাকা",
    paymentHistory: "পেমেন্টের ইতিহাস", noPayments: "এখনও কোনো পেমেন্ট নথিভুক্ত হয়নি।", settings: "সেটিংস",
    workerProfile: "শ্রমিকের প্রোফাইল", name: "নাম", occupation: "পেশা", preferredLanguage: "পছন্দের ভাষা",
    dailyWage: "দৈনিক মজুরি (₹)", standardHours: "প্রতিদিনের সাধারণ ঘণ্টা", overtimeRate: "অতিরিক্ত সময়ের হার (₹/ঘণ্টা)",
    saveProfile: "প্রোফাইল সংরক্ষণ করুন", footerNote: "শুধু প্রোটোটাইপ · বকেয়া হিসাব দেওয়া তথ্যের ভিত্তিতে আনুমানিক; এটি আইনি মজুরি গণনা নয়।",
    workSaved: "কাজের দিন সংরক্ষিত হয়েছে।", paymentSaved: "পেমেন্ট সংরক্ষিত হয়েছে।", profileUpdated: "প্রোফাইল আপডেট হয়েছে।", recordSaved: "আপনার রেকর্ড সংরক্ষিত হয়েছে।",
    workDeleted: "কাজের রেকর্ড মুছে ফেলা হয়েছে।", paymentDeleted: "পেমেন্টের রেকর্ড মুছে ফেলা হয়েছে।", nothingSaved: "কিছুই সংরক্ষণ করা হয়নি।",
    noVoice: "এই ব্রাউজারে ভয়েস ইনপুট সমর্থিত নয়। আপনি লিখে দিতে পারেন।", listening: "শোনা হচ্ছে… স্পষ্ট করে বলুন।",
    listeningStopped: "শোনা বন্ধ হয়েছে।", voiceBusy: "মাইক্রোফোন ব্যস্ত। আবার চেষ্টা করুন বা লিখুন।",
    deleteWork: "এই কাজের রেকর্ড মুছবেন?", deletePayment: "এই পেমেন্টের রেকর্ড মুছবেন?", noNote: "কোনো নোট নেই", hours: "ঘণ্টা", overtimeHours: "অতিরিক্ত সময়ের ঘণ্টা", heard: "শোনা হয়েছে"
  }
};

function t(key) {
  return (TRANSLATIONS[activeLanguage] || TRANSLATIONS.English)[key] || TRANSLATIONS.English[key] || key;
}

function applyLanguage(language) {
  activeLanguage = TRANSLATIONS[language] ? language : "English";
  document.documentElement.lang = LANGUAGE_TAGS[activeLanguage].split("-")[0];
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });
  $("welcome-text").textContent = t("welcome");
  if (recognition) recognition.lang = LANGUAGE_TAGS[activeLanguage];
  if (activeLanguage !== "English") {
    $("voice-status").textContent = `${LANGUAGE_TAGS[activeLanguage]} · ${t("voiceReady")}`;
  }
}

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  }).format(Number(value || 0));
}

function today() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
}

function toast(message, isError = false) {
  $("toast").textContent = message;
  $("toast").style.color = isError ? "#a33b32" : "#176b4b";
}

async function api(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

async function refresh() {
  const [summary, entries, payments] = await Promise.all([
    api("/api/summary"), api("/api/entries"), api("/api/payments")
  ]);
  $("worker-name").textContent = summary.worker;
  $("total-earned").textContent = money(summary.total_earned);
  $("total-received").textContent = money(summary.total_received);
  $("outstanding").textContent = money(summary.outstanding);
  renderEntries(entries);
  renderPayments(payments);
}

function renderEntries(entries) {
  const target = $("work-list");
  if (!entries.length) {
    target.innerHTML = `<p class="empty">${t("noWorkdays")}</p>`;
    return;
  }
  target.innerHTML = entries.map((entry) => `
    <div class="record">
      <div>
        <strong>${escapeHtml(entry.work_date)} · ${entry.start_time}–${entry.end_time}</strong>
        <small>${entry.hours.toFixed(1)} ${t("hours")} · ${entry.overtime_hours.toFixed(1)} ${t("overtimeHours")} ${entry.notes ? "· " + escapeHtml(entry.notes) : ""}</small>
      </div>
      <div class="record-right">
        <b>${entry.hours.toFixed(1)}h</b>
        <button class="delete" data-delete-entry="${entry.id}">${t("deleteWork").replace("?", "")}</button>
      </div>
    </div>`).join("");
}

function renderPayments(payments) {
  const target = $("payment-list");
  if (!payments.length) {
    target.innerHTML = `<p class="empty">${t("noPayments")}</p>`;
    return;
  }
  target.innerHTML = payments.map((payment) => `
    <div class="record">
      <div>
        <strong>${escapeHtml(payment.payment_type === "Advance" ? t("advance") : t("payment"))} · ${escapeHtml(payment.payment_date)}</strong>
        <small>${escapeHtml(payment.note || t("noNote"))}</small>
      </div>
      <div class="record-right">
        <b>${money(payment.amount)}</b>
        <button class="delete" data-delete-payment="${payment.id}">${t("deletePayment").replace("?", "")}</button>
      </div>
    </div>`).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

async function loadProfile() {
  const profile = await api("/api/profile");
  $("profile-name").value = profile.name;
  $("profile-occupation").value = profile.occupation;
  $("profile-language").value = profile.language;
  $("daily-wage").value = profile.daily_wage;
  $("standard-hours").value = profile.standard_hours;
  $("overtime-rate").value = profile.overtime_rate;
  applyLanguage(profile.language);
}

$("work-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await api("/api/entries", { method: "POST", body: JSON.stringify({
      work_date: $("work-date").value, start_time: $("start-time").value,
      end_time: $("end-time").value, break_minutes: $("break-minutes").value,
      notes: $("work-note").value
    }) });
    $("work-note").value = "";
    toast(t("workSaved"));
    await refresh();
  } catch (error) { toast(error.message, true); }
});

$("payment-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await api("/api/payments", { method: "POST", body: JSON.stringify({
      payment_date: $("payment-date").value, amount: $("payment-amount").value,
      payment_type: $("payment-type").value, note: $("payment-note").value
    }) });
    $("payment-amount").value = "";
    $("payment-note").value = "";
    toast(t("paymentSaved"));
    await refresh();
  } catch (error) { toast(error.message, true); }
});

document.addEventListener("click", async (event) => {
  const entryId = event.target.dataset.deleteEntry;
  const paymentId = event.target.dataset.deletePayment;
  try {
    if (entryId && confirm(t("deleteWork"))) {
      await api(`/api/entries/${entryId}`, { method: "DELETE" });
      toast(t("workDeleted")); await refresh();
    }
    if (paymentId && confirm(t("deletePayment"))) {
      await api(`/api/payments/${paymentId}`, { method: "DELETE" });
      toast(t("paymentDeleted")); await refresh();
    }
  } catch (error) { toast(error.message, true); }
});

$("edit-profile").addEventListener("click", async () => {
  $("profile-panel").classList.toggle("hidden");
  if (!$("profile-panel").classList.contains("hidden")) await loadProfile();
});

$("profile-language").addEventListener("change", (event) => applyLanguage(event.target.value));

$("profile-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const profile = await api("/api/profile", { method: "POST", body: JSON.stringify({
      name: $("profile-name").value, occupation: $("profile-occupation").value,
      language: $("profile-language").value, daily_wage: $("daily-wage").value,
      standard_hours: $("standard-hours").value, overtime_rate: $("overtime-rate").value
    }) });
    applyLanguage(profile.language);
    toast(t("profileUpdated"));
    await refresh();
    $("profile-panel").classList.add("hidden");
  } catch (error) { toast(error.message, true); }
});

function parseTime(text) {
  const match = text.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2] || 0);
  const meridiem = match[3].toLowerCase();
  if (hour < 1 || hour > 12 || minute > 59) return null;
  if (meridiem === "pm" && hour !== 12) hour += 12;
  if (meridiem === "am" && hour === 12) hour = 0;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function interpretCommand(raw) {
  const text = raw.toLowerCase();
  const amountMatch = text.match(/(?:₹|rs\.?|rupees?)?\s*(\d{2,7})/i);
  if (/(advance|received|got|payment|paid me)/i.test(text) && amountMatch) {
    return { kind: "payment", amount: Number(amountMatch[1]),
      payment_type: /advance/i.test(text) ? "Advance" : "Payment", payment_date: today(), note: raw };
  }
  const times = [...text.matchAll(/\d{1,2}(?::\d{2})?\s*(?:am|pm)/ig)].map(m => parseTime(m[0]));
  if (/(work|worked|hours|shift)/i.test(text) && times.length >= 2 && times[0] && times[1]) {
    return { kind: "work", work_date: today(), start_time: times[0], end_time: times[1], break_minutes: 0, notes: raw };
  }
  throw new Error("I couldn't confidently understand that. For now, voice commands need simple English examples. You can use the work and payment forms in any selected display language.");
}

function showReview(command) {
  pendingCommand = command;
  if (command.kind === "payment") {
    $("review-message").textContent = `Save ${money(command.amount)} as ${command.payment_type.toLowerCase()} received today?`;
  } else {
    $("review-message").textContent = `Save work from ${command.start_time} to ${command.end_time} today? Break is set to 0 minutes.`;
  }
  $("review-panel").classList.remove("hidden");
}

$("process-command").addEventListener("click", () => {
  try { showReview(interpretCommand($("voice-text").value.trim())); }
  catch (error) { toast(error.message, true); }
});

$("confirm-command").addEventListener("click", async () => {
  if (!pendingCommand) return;
  try {
    const endpoint = pendingCommand.kind === "work" ? "/api/entries" : "/api/payments";
    const { kind, ...payload } = pendingCommand;
    await api(endpoint, { method: "POST", body: JSON.stringify(payload) });
    $("review-panel").classList.add("hidden"); $("voice-text").value = ""; pendingCommand = null;
    toast(t("recordSaved")); await refresh();
  } catch (error) { toast(error.message, true); }
});

$("cancel-command").addEventListener("click", () => {
  pendingCommand = null; $("review-panel").classList.add("hidden"); toast(t("nothingSaved"));
});

function setupSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    $("voice-status").textContent = t("noVoice"); $("speak-button").disabled = true; return;
  }
  recognition = new SpeechRecognition();
  recognition.lang = LANGUAGE_TAGS[activeLanguage];
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => $("voice-status").textContent = t("listening");
  recognition.onerror = (event) => $("voice-status").textContent = `${event.error}. ${t("noVoice")}`;
  recognition.onend = () => {
    if ($("voice-status").textContent === t("listening")) $("voice-status").textContent = t("listeningStopped");
  };
  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    $("voice-text").value = transcript;
    $("voice-status").textContent = `${t("heard")}: “${transcript}”`;
    try { showReview(interpretCommand(transcript)); }
    catch (error) { toast(error.message, true); }
  };
  $("speak-button").addEventListener("click", () => {
    try { recognition.start(); }
    catch (_) { $("voice-status").textContent = t("voiceBusy"); }
  });
}

$("work-date").value = today();
$("payment-date").value = today();
applyLanguage("English");
setupSpeechRecognition();
(async function startApp() {
  try {
    const profile = await api("/api/profile");
    $("profile-language").value = profile.language;
    applyLanguage(profile.language);
    await refresh();
  } catch (error) { toast(error.message, true); }
})();
