import type { LegalDocument } from "@/types/legal";

const base = {
  status: "approved",
  version: "1.1",
  effectiveDate: "2026-10-29",
  lastUpdated: "2026-12-13",
} as const;

export const privacyPolicy: LegalDocument = {
  slug: "privacy-policy",
  launchRequired: true,
  content: {
    en: {
      ...base,
      translation: "source",
      title: "Privacy Policy",
      summary:
        "This policy explains how Zippy Car Rental collects, uses, and protects personal information through this website, WhatsApp enquiries, and self-drive car rental operations in Pune, Maharashtra.",
      sections: [
        {
          id: "who-we-are",
          heading: "Who we are",
          body: [
            "This website is operated by Zippy Car Rental, a self-drive car rental service based in Pune, Maharashtra, India.",
            "For any privacy or booking-data questions, you can reach us on +91 99212 08410 or zippycarrental.official@gmail.com.",
          ],
        },
        {
          id: "scope",
          heading: "Scope of this policy",
          body: [
            "This policy applies to personal information collected through this website, WhatsApp communications, and in-person during vehicle pickup and rental operations.",
            "It does not cover third-party platforms (such as WhatsApp, Google Sign-In, Google Maps, or UPI payment apps), which operate under their own respective privacy policies.",
          ],
        },
        {
          id: "website-information",
          heading: "Information collected through this website",
          body: [
            "When you submit a rental enquiry or create a customer account (via email or Google Sign-In), we may collect your name, email address, phone number, selected vehicle, pickup location, and requested rental dates and times.",
            "If you book directly via WhatsApp without signing in, the website prepares a prefilled WhatsApp message in your browser—nothing is sent until you tap Send in WhatsApp.",
            "Your light or dark theme preference and optional search/coupon selections are stored locally in your browser so the website works smoothly across pages.",
          ],
        },
        {
          id: "operational-information",
          heading: "Information collected at vehicle pickup (KYC)",
          body: [
            "To verify driver eligibility and safeguard our vehicles during self-drive rentals, Zippy Car Rental collects and verifies the following documents before handing over vehicle keys:",
            "• Valid original Driving Licence (mandatory eligibility check)",
            "• Aadhaar Card (identity verification)",
            "• Address proof such as Electricity Bill or Rent Agreement (where applicable)",
            "• Emergency contact number of a family member or relative",
            "• Security deposit details (₹10,000 refundable cash/UPI deposit or two-wheeler/bike security with original registration certificate)",
          ],
        },
        {
          id: "third-party-services",
          heading: "Third-party services",
          body: [
            "WhatsApp (Meta): Messages you choose to send are processed by WhatsApp under its own terms and privacy policy.",
            "Google Sign-In & Maps: If you choose to sign in with Google or view branch directions on Google Maps, Google processes authentication/technical request data under Google's privacy policy.",
            "UPI Payments: Optional booking advance payments made via UPI apps are processed directly by your UPI provider.",
          ],
        },
        {
          id: "purposes",
          heading: "How we use your information",
          body: [
            "We process your information solely for legitimate rental operations, including:",
            "• Verifying customer identity, age (21+), and driving eligibility",
            "• Confirming vehicle availability, pricing, and pickup arrangements",
            "• Managing active rental agreements, extensions, and security deposits",
            "• Preventing fraud, protecting fleet assets, and complying with applicable Indian laws",
            "• Providing customer support before, during, and after your trip",
          ],
        },
        {
          id: "sharing",
          heading: "Information sharing and disclosure",
          body: [
            "Zippy Car Rental does not sell or rent your personal data to third parties for marketing.",
            "Information may only be shared when required for insurance claims, traffic challan resolution, fraud prevention, or when legally mandated by law enforcement or government authorities.",
          ],
        },
        {
          id: "security",
          heading: "Data security",
          body: [
            "Online account authentication and enquiry records are protected using HTTPS encryption and role-based access controls.",
            "Physical KYC documents and security items provided at pickup are handled solely by authorized Zippy Car Rental staff and returned or settled upon safe vehicle return.",
          ],
        },
        {
          id: "retention",
          heading: "Data retention and deletion",
          body: [
            "Account and enquiry records are retained only as long as needed to support your bookings, resolve pending dues/challans, or meet legal record-keeping obligations.",
            "You may request deletion of your account or enquiry history at any time by contacting us at +91 99212 08410 or zippycarrental.official@gmail.com.",
          ],
        },
        {
          id: "rights",
          heading: "Your privacy rights",
          body: [
            "Under applicable Indian data protection law, you may request to:",
            "• Access the personal details associated with your account or enquiries",
            "• Correct inaccurate contact or profile information",
            "• Request deletion of your account data once active rentals and dues are settled",
          ],
        },
        {
          id: "changes",
          heading: "Changes to this policy",
          body: [
            "We may update this Privacy Policy from time to time to reflect operational or legal updates. Any changes will be posted on this page with an updated effective date.",
          ],
        },
      ],
    },
    hi: {
      ...base,
      translation: "reviewed",
      title: "गोपनीयता नीति",
      summary:
        "यह नीति बताती है कि Zippy Car Rental इस वेबसाइट, WhatsApp पूछताछ और पुणे, महाराष्ट्र में सेल्फ-ड्राइव कार किराये के संचालन के माध्यम से व्यक्तिगत जानकारी को कैसे संभालती और सुरक्षित रखती है।",
      sections: [
        {
          id: "who-we-are",
          heading: "हम कौन हैं",
          body: [
            "यह वेबसाइट Zippy Car Rental द्वारा संचालित है, जो पुणे, महाराष्ट्र, भारत में स्थित एक सेल्फ-ड्राइव कार रेंटल सेवा है।",
            "गोपनीयता या बुकिंग डेटा से जुड़े किसी भी प्रश्न के लिए +91 99212 08410 या zippycarrental.official@gmail.com पर संपर्क करें।",
          ],
        },
        {
          id: "scope",
          heading: "इस नीति का दायरा",
          body: [
            "यह नीति इस वेबसाइट, WhatsApp संवाद और वाहन पिकअप के दौरान एकत्रित व्यक्तिगत जानकारी पर लागू होती है।",
            "यह WhatsApp, Google Sign-In, Google Maps या UPI ऐप्स जैसी तीसरे पक्ष की सेवाओं पर लागू नहीं होती, जिनकी अपनी गोपनीयता नीतियां हैं।",
          ],
        },
        {
          id: "website-information",
          heading: "वेबसाइट के माध्यम से एकत्रित जानकारी",
          body: [
            "जब आप किराये की पूछताछ सबमिट करते हैं या ईमेल/Google Sign-In से खाता बनाते हैं, तो हम आपका नाम, ईमेल, फोन नंबर, चुना गया वाहन, पिकअप स्थान और तिथियां/समय एकत्र कर सकते हैं।",
            "यदि आप बिना साइन-इन किए WhatsApp के माध्यम से बुक करते हैं, तो वेबसाइट आपके ब्राउज़र में पहले से भरा संदेश तैयार करती है—जब तक आप WhatsApp में Send नहीं दबाते, कुछ भी भेजा नहीं जाता।",
          ],
        },
        {
          id: "operational-information",
          heading: "वाहन पिकअप के समय (KYC) एकत्रित जानकारी",
          body: [
            "सेल्फ-ड्राइव किराये के लिए पात्रता सत्यापित करने हेतु पिकअप के समय निम्नलिखित दस्तावेज़ जांचे जाते हैं:",
            "• वैध मूल ड्राइविंग लाइसेंस (अनिवार्य)",
            "• आधार कार्ड (पहचान सत्यापन)",
            "• पता प्रमाण (बिजली बिल या रेंट एग्रीमेंट, जहां लागू हो)",
            "• परिवार या रिश्तेदार का आपातकालीन संपर्क नंबर",
            "• सुरक्षा जमा विवरण (₹10,000 रिफंडेबल नकद/UPI जमा या दोपहिया वाहन सुरक्षा विकल्प)",
          ],
        },
        {
          id: "third-party-services",
          heading: "तीसरे पक्ष की सेवाएं",
          body: [
            "WhatsApp (Meta), Google Sign-In, Google Maps और UPI भुगतान ऐप्स अपनी स्वयं की शर्तों और गोपनीयता नीतियों के तहत कार्य करते हैं।",
          ],
        },
        {
          id: "purposes",
          heading: "जानकारी का उपयोग",
          body: [
            "जानकारी का उपयोग केवल ग्राहक पहचान सत्यापित करने, बुकिंग और उपलब्धता की पुष्टि करने, सुरक्षा जमा प्रबंधित करने, सहायता प्रदान करने और लागू कानूनों का पालन करने के लिए किया जाता है।",
          ],
        },
        {
          id: "security",
          heading: "डेटा सुरक्षा और आपके अधिकार",
          body: [
            "ऑनलाइन खाता और पूछताछ रिकॉर्ड HTTPS एन्क्रिप्शन और अधिकृत एक्सेस नियंत्रण द्वारा सुरक्षित हैं।",
            "आप +91 99212 08410 या zippycarrental.official@gmail.com पर संपर्क करके अपने डेटा तक पहुंच, सुधार या विलोपन का अनुरोध कर सकते हैं।",
          ],
        },
      ],
    },
    mr: {
      ...base,
      translation: "reviewed",
      title: "गोपनीयता धोरण",
      summary:
        "हे धोरण स्पष्ट करते की Zippy Car Rental या वेबसाइट, WhatsApp चौकशी आणि पुणे, महाराष्ट्र येथील सेल्फ-ड्राइव्ह कार भाड्याच्या कामकाजाद्वारे वैयक्तिक माहिती कशी हाताळते आणि सुरक्षित ठेवते.",
      sections: [
        {
          id: "who-we-are",
          heading: "आम्ही कोण आहोत",
          body: [
            "ही वेबसाइट Zippy Car Rental द्वारे चालवली जाते, जी पुणे, महाराष्ट्र, भारत येथे स्थित सेल्फ-ड्राइव्ह कार भाडे सेवा आहे.",
            "गोपनीयतेसंबंधी कोणत्याही प्रश्नांसाठी +91 99212 08410 किंवा zippycarrental.official@gmail.com वर संपर्क साधा.",
          ],
        },
        {
          id: "scope",
          heading: "या धोरणाची व्याप्ती",
          body: [
            "हे धोरण या वेबसाइटवर, WhatsApp संवादाद्वारे आणि वाहन पिकअपच्या वेळी गोळा केलेल्या वैयक्तिक माहितीवर लागू होते.",
            "WhatsApp, Google Sign-In, Google Maps किंवा UPI पेमेंट अॅप्सची स्वतःची गोपनीयता धोरणे लागू राहतात.",
          ],
        },
        {
          id: "website-information",
          heading: "वेबसाइटद्वारे गोळा केलेली माहिती",
          body: [
            "तुम्ही भाड्याची चौकशी सबमिट करता किंवा ईमेल/Google Sign-In द्वारे खाते तयार करता तेव्हा तुमचे नाव, ईमेल, फोन नंबर, निवडलेले वाहन, पिकअप ठिकाण आणि तारखा/वेळा गोळा केल्या जाऊ शकतात.",
            "साइन-इन न करता WhatsApp द्वारे बुकिंग केल्यास वेबसाइट तुमच्या ब्राउझरमध्ये संदेश तयार करते—तुम्ही WhatsApp मध्ये Send दाबेपर्यंत काहीही पाठवले जात नाही.",
          ],
        },
        {
          id: "operational-information",
          heading: "वाहन पिकअपच्या वेळी (KYC) गोळा केलेली माहिती",
          body: [
            "सेल्फ-ड्राइव्ह भाड्यासाठी पात्रता तपासण्याकरिता पिकअपच्या वेळी खालील कागदपत्रे तपासली जातात:",
            "• वैध मूळ ड्रायव्हिंग लायसन्स (अनिवार्य)",
            "• आधार कार्ड (ओळख पडताळणी)",
            "• पत्त्याचा पुरावा (वीज बिल किंवा भाडे करार, लागू असल्यास)",
            "• कुटुंब किंवा नातेवाईकाचा आपत्कालीन संपर्क क्रमांक",
            "• सुरक्षा ठेव तपशील (₹10,000 परत करण्यायोग्य रोख/UPI ठेव किंवा दुचाकी सुरक्षा पर्याय)",
          ],
        },
        {
          id: "purposes",
          heading: "माहितीचा वापर आणि सुरक्षा",
          body: [
            "माहितीचा वापर केवळ ग्राहक ओळख तपासण्यासाठी, बुकिंग व उपलब्धतेची पुष्टी करण्यासाठी, सुरक्षा ठेव व्यवस्थापित करण्यासाठी आणि लागू भारतीय कायद्यांचे पालन करण्यासाठी केला जातो.",
            "तुमच्या खात्याशी संबंधित माहिती पाहण्यासाठी, दुरुस्त करण्यासाठी किंवा हटवण्यासाठी +91 99212 08410 किंवा zippycarrental.official@gmail.com वर संपर्क साधा.",
          ],
        },
      ],
    },
  },
};
