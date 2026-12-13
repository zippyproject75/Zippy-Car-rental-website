import type { LegalDocument } from "@/types/legal";

const base = {
  status: "approved",
  version: "1.0",
  effectiveDate: "2026-10-29",
  lastUpdated: "2026-10-29",
} as const;

export const termsAndConditions: LegalDocument = {
  slug: "terms-and-conditions",
  launchRequired: true,
  content: {
    en: {
      ...base,
      translation: "source",
      title: "Terms & Conditions",
      summary:
        "These terms govern self-drive car rentals with Zippy Car Rental in Pune, Maharashtra. KEY POINTS: Full payment at pickup, ₹10,000 or two-wheeler security deposit, ₹150/hour late fee (up to 5 hours), 300 km/day allowance, ₹10/km excess, 21+ age, valid driving licence and KYC documents required. Detailed cancellation policy pending owner confirmation.",
      sections: [
        {
          id: "key-rules",
          heading: "Key rental rules at a glance",
          body: [
            "• Payment: Full payment due at vehicle pickup (advance payment requirements pending owner confirmation)",
            "• Kilometre allowance: 300 km per day; ₹10 per additional kilometre",
            "• Fuel: Return with same fuel level; extra fuel is non-refundable",
            "• Eligibility: Minimum 21 years old; valid driving licence and KYC documents required",
            "• Extension requests: Must be communicated at least 12 hours before scheduled return",
          ],
        },
        {
          id: "enquiries-not-bookings",
          heading: "Website enquiries are not bookings",
          body: [
            "Sending an enquiry through this website or WhatsApp does not book, reserve or confirm a vehicle. Zippy Car Rental confirms availability and the final price directly with you.",
            "No vehicle is reserved until Zippy Car Rental confirms it with you through WhatsApp or direct communication.",
          ],
        },
        {
          id: "estimates",
          heading: "Estimated costs",
          body: [
            "Where the website shows an estimated rental cost, it is calculated only from rates approved by Zippy Car Rental and is not a final price or a quotation.",
            "The final rental price and vehicle availability will be confirmed by Zippy Car Rental when responding to your enquiry.",
          ],
        },
        {
          id: "payment",
          heading: "Payment",
          body: [
            "Full payment is due at vehicle pickup, according to the booking confirmation provided by Zippy Car Rental.",
          ],
        },
        {
          id: "security-deposit",
          heading: "Security deposit",
          body: [
            "A refundable security deposit of ₹10,000 is required, OR a motor-vehicle/two-wheeler deposit arrangement as specified by Zippy Car Rental.",
          ],
        },
        {
          id: "late-returns",
          heading: "Late returns",
          body: [
            "A late return charge of ₹150 per hour applies for each hour of delay beyond the scheduled return time.",
            "This hourly charge applies up to five hours of delay.",
            "After five hours of delay, a full day's rental charge applies.",
            "No grace period is specified unless confirmed by Zippy Car Rental.",
          ],
        },
        {
          id: "extensions",
          heading: "Rental extensions",
          body: [
            "Extensions must be communicated to Zippy Car Rental at least 12 hours before the scheduled return time.",
            "Extensions are subject to prior approval and depend on vehicle availability.",
            "Simply requesting an extension does not automatically authorize continued use of the vehicle beyond the originally agreed return time.",
            "Extension charges, if any, will be confirmed by Zippy Car Rental at the time of the request.",
          ],
        },
        {
          id: "fuel",
          heading: "Fuel",
          body: [
            "The vehicle must be returned with the same fuel level at which it was provided at pickup.",
            "Extra fuel is non-refundable.",
          ],
        },
        {
          id: "damage-accidents",
          heading: "Vehicle damage, accidents and repairs",
          body: [
            "Damage costs are determined using an authorized service centre designated by Zippy Car Rental.",
            "Rental charges may continue for the number of days the vehicle remains in service for repairs.",
            "The customer is responsible for damages arising from unauthorized use, negligence, or breach of these terms.",
            "Insurance coverage, deductibles, and exclusions are subject to the applicable insurance policy terms. Zippy Car Rental will provide insurance details upon request.",
            "Do not promise comprehensive insurance or claim that insurance covers all accidents without verifying the actual policy.",
          ],
        },
        {
          id: "fines-tolls",
          heading: "Traffic fines, challans and tolls",
          body: [
            "The customer is responsible for traffic fines, challans, tolls, and applicable parking charges incurred during the rental period, subject to applicable law and the actual booking agreement.",
          ],
        },
        {
          id: "kilometre-allowance",
          heading: "Kilometre allowance",
          body: [
            "The kilometre allowance is 300 km per day.",
            "A charge of ₹10 per additional kilometre applies above the applicable allowance.",
          ],
        },
        {
          id: "cleanliness",
          heading: "Vehicle cleanliness",
          body: [
            "The vehicle must be returned in a condition reasonably consistent with its pickup condition.",
            "Zippy Car Rental may charge for cleaning or restoration if the vehicle is returned with excessive dirt, smoking-related damage, stains, burns, foul odours, or requires abnormal cleaning effort.",
          ],
        },
        {
          id: "eligibility-documents",
          heading: "Customer eligibility and documents",
          body: [
            "The minimum customer age is 21 years.",
            "The customer must possess a valid driving licence and provide the requested identity and KYC documentation.",
            "Requested documents may include:",
            "• Aadhaar card",
            "• Electricity bill",
            "• Rent agreement (where applicable)",
            "• Family or relative contact number",
            "• Driving licence",
            "• Original registration certificate of a vehicle provided as a deposit",
          ],
        },
        {
          id: "authorized-drivers",
          heading: "Authorized drivers and prohibited use",
          body: [
            "Only authorized drivers named in the booking agreement may operate the vehicle.",
            "The following are prohibited:",
            "• Unauthorized drivers",
            "• Racing and speed testing",
            "• Hazardous off-road activities",
            "• Illegal activity",
            "• Unauthorized commercial transportation (such as ride-sharing or delivery services)",
            "• Sub-renting or unauthorized transfer of the vehicle",
            "• Use contrary to applicable law or vehicle requirements",
          ],
        },
        {
          id: "inspection",
          heading: "Vehicle inspection",
          body: [
            "The customer is responsible for inspecting the vehicle and reporting existing damage before starting the rental.",
            "Pre-rental and post-rental photographs or videos may be used to document vehicle condition.",
            "Do not assert that a photograph automatically proves liability.",
          ],
        },
        {
          id: "insurance",
          heading: "Insurance",
          body: [
            "Vehicles are subject to applicable insurance policy terms, exclusions, and limitations.",
            "The customer may be required to bear applicable repair costs in certain accident situations, subject to the insurance policy and applicable law.",
            "Do not promise comprehensive insurance or invent coverage details.",
          ],
        },
        {
          id: "theft-breakdown",
          heading: "Theft, loss and breakdown",
          body: [
            "The customer must notify Zippy Car Rental promptly about theft, accidents, breakdowns, or material damage.",
            "The customer must cooperate with relevant authorities and insurers as required.",
          ],
        },
        {
          id: "cancellation",
          heading: "Cancellation, refunds and no-shows",
          body: [
            "Cancellation and refund eligibility depends on the cancellation policy displayed at booking.",
          ],
        },
        {
          id: "early-returns",
          heading: "Early returns",
          body: [
            "Early return does not automatically entitle the customer to a refund for unused rental time.",
            "This rule is subject to the applicable booking agreement and applicable law.",
          ],
        },
        {
          id: "substitution",
          heading: "Vehicle substitution",
          body: [
            "Zippy Car Rental may provide a similar-category replacement vehicle when necessary, subject to availability.",
            "If no suitable replacement is available, the applicable refund or adjustment will follow the actual booking terms.",
          ],
        },
        {
          id: "belongings",
          heading: "Personal belongings",
          body: [
            "Customers are responsible for their belongings left inside the vehicle, subject to liability imposed by applicable law.",
            "Do not use an absolute disclaimer that purports to exclude all liability in every circumstance.",
          ],
        },
        {
          id: "customer-information",
          heading: "Customer information",
          body: [
            "Customer information and documents may be processed for disclosed rental-related purposes, subject to the Privacy Policy and applicable law.",
            "See the Privacy Policy for details on data collection, use, and customer rights.",
          ],
        },
        {
          id: "refusal",
          heading: "Right to refuse or cancel a rental",
          body: [
            "Zippy Car Rental reserves the right to refuse or cancel a rental for reasons including:",
            "• Eligibility failures",
            "• Unsatisfactory verification",
            "• Suspected fraud",
            "• Unsafe or unlawful use",
            "• Breach of these terms",
            "• Genuine vehicle unavailability",
            "Use appropriate wording that does not purport to override applicable consumer rights.",
          ],
        },
        {
          id: "force-majeure",
          heading: "Force majeure",
          body: [
            "Zippy Car Rental is not liable for failure to perform its obligations due to circumstances beyond reasonable control.",
            "Do not use this provision as a blanket waiver of obligations that applicable law does not permit the business to waive.",
          ],
        },
        {
          id: "law-jurisdiction",
          heading: "Applicable law and jurisdiction",
          body: [
            "These terms are governed by the laws of India.",
            "Any disputes are subject to the jurisdiction of competent courts and authorities in Pune, Maharashtra, subject to applicable law.",
          ],
        },
        {
          id: "acceptance",
          heading: "Acceptance of terms",
          body: [
            "Booking, payment, or taking possession of the vehicle indicates acceptance of the applicable rental terms, subject to the actual booking agreement and applicable law.",
            "Do not create a fake checkbox or claim legally effective clickwrap consent unless a real consent mechanism exists.",
          ],
        },
      ],
    },
    hi: {
      ...base,
      translation: "reviewed",
      title: "नियम और शर्तें",
      summary:
        "ये नियम पुणे, महाराष्ट्र में Zippy Car Rental के साथ सेल्फ-ड्राइव कार किराये को नियंत्रित करते हैं। मुख्य बिंदु: पिकअप पर पूर्ण भुगतान, ₹10,000 या जमा राशि या दोपहिया जमा, देराव से ₹150/घंटा देर (5 घंटे तक), 300 किमी/दिन की अनुमति, अतिरिक्त ₹10/किमी, 21+ वर्ष, वैध ड्राइविंग लाइसेंस और KYC दस्तावेज़ आवश्यक। रूप से रद्द नीति मालिक की पुष्टि के लिए लंबित है।",
      sections: [
        {
          id: "key-rules",
          heading: "मुख्य किराये नियम एक नज़र में",
          body: [
            "• भुगतान: वाहन पिकअप पर पूर्ण भुगतान देय (अग्रिमेंट भुगतान आवश्यकताएं मालिक की पुष्टि के लिए लंबित)",
            "• किलोमीटर अनुमति: प्रति दिन 300 किमी; अतिरिक्त किलोमीटर पर ₹10",
            "• ईंधन: वाहन को उसी ईंधन स्तर पर वापस करें; अतिरिक्त ईंधन वापस नहीं किया जाता",
            "• पात्रता: न्यूनतम 21 वर्ष; वैध ड्राइविंग लाइसेंस और KYC दस्तावेज़ आवश्यक",
            "• विस्तार: निर्धारित वापसी समय से कम से 12 घंटे पहले संवाद करें",
          ],
        },
        {
          id: "enquiries-not-bookings",
          heading: "वेबसाइट पूछताछ बुकिंग नहीं हैं",
          body: [
            "इस वेबसाइट या WhatsApp के माध्यम से पूछताछ भेजने से कोई वाहन बुक, आरक्षित या पुष्ट नहीं होता। Zippy Car Rental उपलब्धता और अंतिम कीमत की पुष्टि सीधे आपसे करता है।",
            "जब तक Zippy Car Rental आपके साथ पुष्टि नहीं करता, कोई वाहन आरक्षित नहीं होता।",
          ],
        },
        {
          id: "estimates",
          heading: "अनुमानित लागत",
          body: [
            "जहां वेबसाइट अनुमानित किराया लागत दिखाती है, वह केवल Zippy Car Rental द्वारा स्वीकृत दरों से गणना की जाती है और अंतिम कीमत या कोटेशन नहीं है।",
            "अंतिम किराया कीमत और वाहन की उपलब्धता Zippy Car Rental आपकी पूछताछ का जवाब देते समय पुष्ट की जाएगी।",
          ],
        },
        {
          id: "payment",
          heading: "भुगतान",
          body: [
            "वाहन पिकअक पर पूर्ण भुगतान देय है, Zippy Car Rental द्वारा प्रदान की गई बुकिंग पुष्टि के अनुसार।",
          ],
        },
        {
          id: "security-deposit",
          heading: "सुरक्षा जमा राशि",
          body: [
            "₹10,000 की वापस योग्य सुरक्षा जमा राशि आवश्यक है, या Zippy Car Rental द्वारा निर्दिष्ट मोटर-वाहन/दोपहिया जमा व्यवस्था।",
          ],
        },
        {
          id: "late-returns",
          heading: "देराव से वापसी",
          body: [
            "निर्धारित वापसी समय से देर के प्रति घंटे ₹150 का देर वापसी लगता है।",
            "यह घंटावार देर पांच घंटे की देर तक लागू होता है।",
            "पांच घंटे की देर के बाद, पूर्ण दिन किराया शुल्क लागू होता है।",
            "जब तक Zippy Car Rental पुष्टि नहीं करता, कोई अनुग्रह अवधि निर्दिष्ट नहीं है।",
          ],
        },
        {
          id: "extensions",
          heading: "किराया विस्तार",
          body: [
            "विस्तार अनुरोध निर्धारित वापसी समय से कम से 12 घंटे पहले Zippy Car Rental को संवादित किया जाना चाहिए।",
            "विस्तार पूर्व अनुमति पर निर्भर और वाहन की उपलब्धता पर निर्भर करते हैं।",
            "केवल विस्तार का अनुरोध स्वचालित रूप से अनुमति वापसी समय के बाद वाहन के निरंतर उपयोग के लिए अधिकृतिक अनुमति नहीं देता है।",
            "विस्तार शुल्क, यदि कोई हो, तो अनुरोध के समय Zippy Car Rental द्वारा पुष्टि किए जाएंगे।",
          ],
        },
        {
          id: "fuel",
          heading: "ईंधन",
          body: [
            "वाहन को उसी ईंधन स्तर पर वापस करना होगा जिस पर यह पिकअक पर प्रदान किया गया था।",
            "अतिरिक्त ईंधन वापस नहीं किया जाता।",
          ],
        },
        {
          id: "damage-accidents",
          heading: "वाहन क्षति, दुर्घटना और मरम्मत",
          body: [
            "क्षति लागत Zippy Car Rental द्वारा नामित अधिकृत सेवा केंद्र का उपयोग करके निर्धारित की जाती है।",
            "मरम्मत के लिए वाहन के सेवा में रहने दिनों की संख्या के लिए किराया शुल्क जारी रह सकता है।",
            "ग्राहक अनधिकृत उपयोग, लापरवाही, या इन नियमों के उल्लंघन से उत्पन्न क्षतियों के लिए जिम्मेदार है।",
            "बीमा कवरेज, डिडक्टिबल और अपवाद लागू बीमा पॉलिसी शर्तों के अधीन हैं।",
            "वास्तव बीमा को दावा न करें या दावा न करें कि बीमा सभी दुर्घटनाओं को कवर करती है।",
          ],
        },
        {
          id: "fines-tolls",
          heading: "ट्रैफिक जुर्माना, चालान और टोल",
          body: [
            "ग्राहक किराये अवधि ट्रैफिक जुर्माना, चालान, टोल और लागू पार्किंग शुल्क के लिए जिम्मेदार है, लागू कानून और वास्तिक बुकिंग समझौते के अनुसार।",
          ],
        },
        {
          id: "kilometre-allowance",
          heading: "किलोमीटर अनुमति",
          body: [
            "किलोमीटर अनुमति प्रति दिन 300 किमी है।",
            "लागू अनुमति से अतिरिक्त किलोमीटर पर ₹10 का शुल्क लागू होता है।",
          ],
        },
        {
          id: "cleanliness",
          heading: "वाहन साफ-सफाई",
          body: [
            "वाहन को उस स्थिति में वापस करना होगा जो पिकअक स्थिति के साथ उचित रूप से मेल खाता है।",
            "यदि वाहन अत्यधिक गंदगी, धूम्रपान क्षति, दाग, जले, बदबू या या असामान्य सफाई की आवश्यकता के साथ वापस किया जाता है, तो Zippy Car Rental सफाई या शुल्क लगा सकता है।",
          ],
        },
        {
          id: "eligibility-documents",
          heading: "ग्राहक पात्रता और दस्तावेज़",
          body: [
            "न्यूनतम ग्राहक आयु 21 वर्ष है।",
            "ग्राहक के पास एक वैध ड्राइविंग लाइसेंस होना चाहिए और अनुरोधित पहचान और KYC दस्तावेज़ प्रदान करने होंगे।",
            "अनुरोधित दस्तावेज़ में शामिल हो सकते हैं:",
            "• आधार कार्ड",
            "• बिजली बिल",
            "• किराया समझौता (जहां लागू हो)",
            "• परिवार/रिश्तेदार संपर्क नंबर",
            "• ड्राइविंग लाइसेंस",
            "• जमा के रूप में प्रदान किए गए वाहन का मूल पंजीकरण प्रमाणपत्र",
            "यह दावा न करें कि हर स्थिति में हर सूची आइटम कानूनी रूप से अनिवार्य है।",
          ],
        },
        {
          id: "authorized-drivers",
          heading: "अधिकृत ड्राइवर और प्रतिबंधित उपयोग",
          body: [
            "केवल बुकिंग समझौते में नामित अधिकृत ड्राइवर वाहन चला सकते हैं।",
            "निम्नलिखित प्रतिबंधित हैं:",
            "• अनधिकृत ड्राइवर",
            "• रेसिंग और स्पीड टेस्टिंग",
            "• खतरनाक ऑफ-रोड गतिविधियां",
            "• अवैध गतिविधियां",
            "• अनधिकृत वाणिज्य परिवहन (जैसे राइड-शेयरिंग या डिलीवरी सेवाएं)",
            "• सब-रेंटिंग या अनधिकृत हस्तांतर",
            "• लागू कानून या वाहन आवश्यकताओं के विपरीत उपयोग",
          ],
        },
        {
          id: "inspection",
          heading: "वाहन निरीक्षण",
          body: [
            "ग्राहक किराया शुरू करने से पहले वाहन का निरीक्षण करने और मौजूदा क्षति की रिपोर्ट करने के लिए जिम्मेदार है।",
            "पूर्व-किराया और पश्च-किराया फोटो/वीडियो वाहन की स्थिति दस्तावेज़ करने के लिए उपयोग किए जा सकते हैं।",
            "यह दावा न करें कि फोटो स्वचालित रूप से जिम्मेदारी साबित करता है।",
          ],
        },
        {
          id: "insurance",
          heading: "बीमा",
          body: [
            "वाहन लागू बीमा पॉलिसी शर्तों, अपवाद और सीमाओं के अधीन हैं।",
            "कुछ दुर्घटन स्थितियों में ग्राहक को लागू मरम्मत वहन करना पड़ सकता है, यह बीमा पॉलिसी और लागू कानून के अनुसार।",
            "वास्तव व्यापक बीमा या दावा न करें या बीमा सभी दुर्घटनाओं को कवर करती है।",
          ],
        },
        {
          id: "theft-breakdown",
          heading: "चोरी, हानि और खराब",
          body: [
            "ग्राहक को चोरी, दुर्घटना, खराब या पदार्थ मूल्यांकन या बारे में तुरंत Zippy Car Rental को सूचित करना चाहिए।",
            "आवश्यकता के अनुसार प्रासंगिक अधिकारियों और बीमाकर्ताओं के साथ सहयोग करना चाहिए।",
            "जो सुविधाएं या दावा न करें जब तक वे वास्तव में प्रदान नहीं हैं।",
          ],
        },
        {
          id: "cancellation",
          heading: "रद्दीकरण, वापसी और नो-शो",
          body: [
            "रद्दीकरण और वापसी पात्रता बुकिंग पर प्रदर्शित रद्द नीति पर निर्भर करती है।",
            "वास्तव रद्द अनुसूची बनाएं। मालिक द्वारा पुष्टित वास्तव नीति प्रकाशित करें।",
          ],
        },
        {
          id: "early-returns",
          heading: "समय से पहले वापसी",
          body: [
            "समय से पहले वापसी स्वचालित रूप से अप्रयुक्त किराया समय के लिए वापसी का अधिकार नहीं देता है।",
            "यह नियम वास्तिक बुकिंग समझौते और लागू कानून के अधीन है।",
          ],
        },
        {
          id: "substitution",
          heading: "वाहन प्रतिस्थापन",
          body: [
            "आवश्यकता के अनुसार, Zippy Car Rental एक समान श्रेणी का प्रतिस्थापन वाहन प्रदान कर सकता है, उपलब्धता के अधीन।",
            "यदि कोई उपयुक्त प्रतिस्थापन उपलब्ध नहीं है, तो लागू बुकिंग शर्तों के अनुसार उपयुक्त वापसी या समायोचित होगा।",
            "असी शर्तहीन प्रतिस्थापन गारंटी का दावा न करें।",
          ],
        },
        {
          id: "belongings",
          heading: "व्यक्तिगत वस्तु",
          body: [
            "ग्राहक वाहन के अंदर छोड़ी गई अपनी वस्तुओं के लिए जिम्मेदार हैं, लागू कानून में दायित जिम्मेदारी के अधीन।",
            "हर हालात में सभी जिम्मेदारी को बाहर करने वाला निरपेक्षण न करें।",
          ],
        },
        {
          id: "customer-information",
          heading: "ग्राहक जानकारी",
          body: [
            "ग्राहक जानकारी और दस्तावेज़ प्रकट किए गए किराये संबंधित उद्देश्यों के लिए संसाधित की जा सकती है, गोपनीयता नीति और लागू कानून के अनुसार।",
            "डेटा संग्रहण, उपयोग और ग्राहक अधिकारों के लिए गोपनीयता नीति देखें।",
          ],
        },
        {
          id: "refusal",
          heading: "किराये से इनकार या अधिकार",
          body: [
            "Zippy Car Rental को निम्नलिखित कारणों के लिए किराये से इनकार या अधिकार है:",
            "• पात्रता विफलता",
            "• असंतोष्ट सत्यापन",
            "• संदिग्ध धोखाधड़ी",
            "• असुरक्ष या अवैध उपयोग",
            "• इन नियमों का उल्लंघन",
            "• वाहन की वास्तव अनुपलब्धता",
            "उपयुग करें ऐसी शब्दी का उपयोग न करें जो लागू उपभोगक अधिकारों को ओवरराइड करने की कोशिश करती है।",
          ],
        },
        {
          id: "force-majeure",
          heading: "बलात्कार",
          body: [
            "Zippy Car Rental तर्क से नियंत्रण करने में विफलता के लिए जिम्मेदार नहीं है।",
            "ऐसी शर्त का उपयोग न करें जो लागू कानून द्वारा व्यवसाय को छोड़ने की अनुमति नहीं देती।",
          ],
        },
        {
          id: "law-jurisdiction",
          heading: "लागू कानून और क्षेत्राधिकार",
          body: [
            "ये नियम भारत के कानूनों द्वारा शासित हैं।",
            "कोई भी विवाद पुणे, महाराष्ट्र की सक्षम अदालताओं और अधिकारियों के क्षेत्राधिकार में है, लागू कानून के अनुसार।",
            "कोई विशिष्ट अदालत, पंजीकृत व्यवसाय पता या पंजीकृत कार्यालया पता या दावा न करें।",
          ],
        },
        {
          id: "acceptance",
          heading: "नियमों की स्वीकृति",
          body: [
            "बुकिंग, भुगतान, या वाहन कब्जा करना लागू किराये नियमों की स्वीकृति दर्शाता है, वास्तिक बुकिंग समझौते और लागू कानून के अनुसार।",
            "जब तक वास्तव सहमति तंत्र नहीं है, तब तक कानूनी प्रभावी स्वीकृति दावा न करें।",
          ],
        },
      ],
    },
    mr: {
      ...base,
      translation: "reviewed",
      title: "अटी आणि शर्ती",
      summary:
        "ही अटी पुण्यातील Zippy Car Rental सोबत सेल्फ-ड्राइव्ह कार भाड्यांना नियंत्रित करतात. मुख्य बिंदू: पिकअपवर पूर्ण भरगता, ₹10,000 किंवा जामा रक्कम किंवा दोनचाकी जामा, ५ तासांपर्यंत ₹१५०/तास देर (५ तासांपर्यंत), ३०० किमी/दिवस अनुमत, अतिरिक्त ₹१०/किमी, २१+ वर्ष, वैय ड्रायव्हिंग लायसन्स आणि KYC कागदपत्र आवश्यक. रद्द नीती मालिकाच्या पुष्टीकरण्यास लांबित.",
      sections: [
        {
          id: "key-rules",
          heading: "मुख्य भाड्याचे नियम एका नजरात",
          body: [
            "• भरगता: वाहन उचवण्यवर पूर्ण भरगता द्यावे (अग्रिमेंट भरगता आवश्यकता मालिकाच्या पुष्टीकरण्यास लांबित)",
            "• किलोमीटर अनुमत: प्रति दिवस ३०० किमी; अतिरिक्त किलोमीटर ₹१०",
            "• इंधन: वाहन ती दिलेलगेल्या इंधन पात्यावर परत करा; अतिरिक्त इंधन परत नाही जातो",
            "• पात्रता: किमीत २१ वर्ष; वैय ड्रायव्हिंग लायसेंस आणि KYC कागदपत्र आवश्यक",
            "• विस्तार: निर्धारित परत समया किमीत कमी १२ तासां आधी असलाव करा",
          ],
        },
        {
          id: "enquiries-not-bookings",
          heading: "वेबसाइटवरील चौकशी म्हणजे बुकिंग नाही",
          body: [
            "या वेबसाइट किंवा WhatsApp वरून चौकशी पाठवल्याने कोणतेही वाहन बुक, राखीव किंवा पुष्ट होत नाही. Zippy Car Rental उपलब्धता आणि अंतिम किंमतीची पुष्टी थेटच तुमच्याशी करतो.",
            "जेपर्यंत Zippy Car Rental तुमच्याशी पुष्टी करेपर्यंत कोणतेही वाहन राखीव नसो होत नाही.",
          ],
        },
        {
          id: "estimates",
          heading: "अंदाजित खर्च",
          body: [
            "जेथे वेबसाइट अंदाजित भाड्याचा खर्च दाखवतो, तो Zippy Car Rental द्वारे स्वीकृत दरांवरून मोजले जातो आणि तो अंतिम किंमत किंवा कोटेशन नाही.",
            "अंतिम भाड्याची किंमत आणि वाहनाची उपलब्धता Zippy Car Rental तुमच्या चौकशीचा उत्तर देताव तेव्ह अपडत होईल.",
          ],
        },
        {
          id: "payment",
          heading: "भरगता",
          body: [
            "वाहन उचवण्यवर पूर्ण भरगता देय आहे, Zippy Car Rental द्वारे दिलेल्या बुकिंग पुष्टीच्या अनुसार.",
          ],
        },
        {
          id: "security-deposit",
          heading: "सुरक्षा जामा रक्कम",
          body: [
            "₹10,000 ची वापसयोग्य सुरक्षा जामा रक्कम आवश्यक आहे, किंवा Zippy Car Rental द्वारे निर्दिष्ट मोटर-वाहन/दोनचाकी जामा व्यवस्था.",
          ],
        },
        {
          id: "late-returns",
          heading: "उश्र वापसी",
          body: [
            "निर्धारित वापसी वेळेपू प्रति तास ₹150 देय उश्र वापसी लागू होतो.",
            "हा तास-वार पांच तासांपर्यंत लागू होतो.",
            "पांच तासांनंतर पूर्ण दिवस भाड्या शुल्क लागू होतो.",
            "जेपर्यंत Zippy Car Rental पुष्टी करेपर्यंत कोणतेही अनुग्रह अवधी निर्दिष्ट नाहीं.",
          ],
        },
        {
          id: "extensions",
          heading: "भाड्याचा विस्तार",
          body: [
            "विस्तार अनुरोध निर्धारित वापसी वेळेपू कमी १२ तासां आधी Zippy Car Rental ला संवादित करावे.",
            "विस्तार पूर्व अनुमती आणि वाहनाची उपलब्धतेवर निर्भर आणि करतात.",
            "केवल विस्ताराचा अनुरोध स्वचालित रूपसे निर्धारित वापसी वेळेपू वाहनाचे निरंतर उपयोग करण्यासाठी अधिकृत मंजूर देत नाही.",
            "विस्तार शुल्क, जर कोणतर होत, तो अनुरोध केळेव्ही Zippy Car Rental द्वारे पुष्टी केले जातील.",
          ],
        },
        {
          id: "fuel",
          heading: "इंधन",
          body: [
            "वाहन ती दिलेलगेल्या इंधन पात्यावर परत करावे.",
            "अतिरिक्त इंधन परत नाही जातो.",
          ],
        },
        {
          id: "damage-accidents",
          heading: "वाहन नुकसाण, दुर्घटन आणि दुरुस्ता",
          body: [
            "क्षती खर्च Zippy Car Rental द्वारे नामित अधिकृत सेवा केंद्र वापरून करून निर्धारित केली जाते.",
            "दुरुस्तासाठीक वाहन सेवामध्य राहण दिवसान ती दिवसान ती दिवसांच्या भाड्या शुल्क जारी राहू शकतो.",
            "ग्राहक अनधिकृत उपयोग, लापरवाही, या या नियमांच्या उल्लंघनापासून नुकसाणींसाठी जिम्मेदार आहे.",
            "बीमा कव्हरेज, डिडक्टिबल आणि अपवाद लागू बीमा पॉलिसी शर्त आणि सीमांच्या अंतर्गत आहेत.",
            "वास्तव व्यापक बीमा दावा न करा या दावा न करा की बीमा सभी दुर्घटनांना कवर करते.",
          ],
        },
        {
          id: "fines-tolls",
          heading: "ट्रैफिक जुर्माना, चालान आणि टोल",
          body: [
            "भाड्या अवधी ट्रैफिक जुर्माना, चालान, टोल आणि लागू पार्किंग शुल्कांसाठी जिम्मेदार आहे, लागू कायद्या आणि वास्तिक बुकिंग समजौते के अनुसार.",
          ],
        },
        {
          id: "kilometre-allowance",
          heading: "किलोमीटर अनुमत",
          body: [
            "किलोमीटर अनुमत प्रति दिवस ३०० किमी आहे.",
            "लागू अनुमतीपेक्षा अतिरिक्त किलोमीटर पर ₹१० शुल्क लागू होतो.",
            "   काही दिवसांच्या बुकिंगांसाठी",
          ],
        },
        {
          id: "cleanliness",
          heading: "वाहन स्वच्छता",
          body: [
            "वाहन ती जी दिलेलगेल्या स्थितीशी उचित रूपात परत करावे.",
            "जर वाहन अत्याधिक गंदगी, धूम्रपान क्षति, दाग, जळे, बदबू या या असामान्य सफाईची आवश्यकतेसहित वापस केले तर Zippy Car Rental सफाई या शुल्क लगू सकतो.",
          ],
        },
        {
          id: "eligibility-documents",
          heading: "ग्राहक पात्रता आणि कागदपत्र",
          body: [
            "न्यूनतम ग्राहक वय २१ वर्ष आहे.",
            "ग्राहकाला पास एक वैय ड्रायव्हिंग लायसेंस हवा अनुरोधित पहचान आणि KYC कागदपत्र प्रदान करावे लागतात.",
            "अनुरोधित कागदपत्रांमध्ये शामिल हो शकतात:",
            "• आधार कार्ड",
            "• बिजली बिल",
            "• किराया समजौता (जेथे लागू हो)",
            "• कुटुंब/रिश्तेदार संपर्क क्रमांक",
            "• ड्रायव्हिंग लायसेंस",
            "• जामा क्य म्हणून जामा करून दिलेलेल्या वाहनाचे मूळ पंजीकरण प्रमाणपत्र",
            "हे दावा न करा की हर स्थितीती सर्व कै नीत्याच होते हे दावा न करा.",
          ],
        },
        {
          id: "authorized-drivers",
          heading: "अधिकृत ड्रायवर आणि प्रतिबंधित उपयोग",
          body: [
            "केवल बुकिंग समजौते नामित अधिकृत ड्रायवर वाहन चालू शकतात.",
            "निम्नलिखित प्रतिबंधित आहेत:",
            "• अनधिकृत ड्रायवर",
            "• रेसिंग आणि स्पीड टेस्टिंग",
            "• खतरनाक ऑफ-रोड गतिविध्या",
            "• अवैध गतिविध्या",
            "• अनधिकृत वाणिज्य परिवहन (जसे राइड-शेयरिंग किंवा डिलिवरी सेवा)",
            "• सब-रेंटिंग किंवा अनधिकृत हस्तांतर",
            "• लागू कायद्या आवश्यकतांच्या विपरीत उपयोग",
          ],
        },
        {
          id: "inspection",
          heading: "वाहन निरीक्षण",
          body: [
            "ग्राहक भाड्या सुरू करण्यापूर वाहनाचे निरीक्षण करण्या आणि मूळ्य क्षतीची रिपोर्ट करण्यासाठी जिम्मेदार आहे.",
            "पूर्व-भाड्या आणि पश्च-भाड्या फोटो/वीडियो वाहनाची स्थिती दस्तावेज करण्यासाठी उपयोग केले जाऊ शकतात.",
            "यह दावा न करा की फोटो स्वचालित रूपात जिम्मेदारी साबित करते.",
          ],
        },
        {
          id: "insurance",
          heading: "बीमा",
          body: [
            "वाहन लागू बीमा पॉलिसी शर्त, अपवाद आणि सीमांच्या अंतर्गत आहेत.",
            "काही दुर्घटन स्थितींमध्ये ग्राहाला लागू मरम्मत वहन करणे पडू शकता है, यह बीमा पॉलिसी आणि लागू कानून के अनुसार.",
            "वास्तव व्यापक बीमा या दावा न करा की बीमा सभी दुर्घटनांना कवर करती है.",
          ],
        },
        {
          id: "theft-breakdown",
          heading: "चोरी, हानी आणि खराब",
          body: [
            "ग्राहाला चोरी, दुर्घटना, खराब या पदार्थ मूल्यांकनाबरे मध्ये तुरंत Zippy Car Rental ला सूचित करावे लागतो.",
            "आवश्यकतेच्या अनुसार प्रासंगिक अधिकारियां आणि बीमाकर्तांशी सहयोग करावे लागतो.",
            "जे सुविधाएं या दावा न करा जेव्ही ते वास्तव मध्ये प्रदान नाही ते.",
          ],
        },
        {
          id: "cancellation",
          heading: "रद्द करण, वापसी आणि नो-शो",
          body: [
            "रद्द करण आणि वापसी पात्रता बुकिंग पर प्रदर्शित रद्द नीतीवर निर्भर करते.",
            "वास्तव रद्द अनुसूची बनाएं. मालिक द्वारे पुष्टित वास्तव नीति प्रकाशित करें.",
          ],
        },
        {
          id: "early-returns",
          heading: "समयापूर्व वापसी",
          body: [
            "समयापूर्व वापसी स्वचालित रूपात स्वयंत सक्त किराया समयाच्या वापसीचा अधिकार देत नाही.",
            "हे नियम वास्तिक बुकिंग समजौते आणि लागू कायद्यांच्य अधीन है.",
          ],
        },
        {
          id: "substitution",
          heading: "वाहन प्रतिस्थापन",
          body: [
            "आवश्यकतेच्या अनुसार, Zippy Car Rental एक समान श्रेणीचा प्रतिस्थापन वाहन प्रदान करू शकतो, उपलब्धतेवर निर्भर.",
            "यदि कोणतीही उपयुक्त प्रतिस्थापन उपलब्ध नाही, तो लागू बुकिंग शर्तांच्या अनुसार उपयुक्त वापसी या समायोचित होईल.",
            "असी शर्तहीन प्रतिस्थापन गारंटी का दावा न करा.",
          ],
        },
        {
          id: "belongings",
          heading: "वैयक्तिक वस्तू",
          body: [
            "ग्राहक वाहनात ठेवलेल्या तुमच्या वैयक्तिक वस्तूंसाठी जिम्मेदार आहे, लागू कायद्यांच्य अंतर्गत दायिताच्या अधीन है.",
            "हर हालतींमध्य सभी जिम्मेदारी को बाहर काढण्याचा निरपेक्षण न करा.",
          ],
        },
        {
          id: "customer-information",
          heading: "ग्राहक माहिती",
          body: [
            "ग्राहक माहिती आणि दस्तावेज प्रकट केलेल्या भाड्यांसंबंधित उद्देश्यांसाठी संसाधित केली जाऊ शकते, गोपनीयता धोरण आणि लागू कायद्यांच्या अनुसार.",
            "डेटा संग्रहण, उपयोग आणि ग्राहक अधिकारांसाठी देखीसकत.",
          ],
        },
        {
          id: "refusal",
          heading: "भाड्याला इनकार करण्या अधिकार",
          body: [
            "Zippy Car Rental ला निम्नलिखिल कारणांसाठी भाड्यासे इनकार करण्या अधिकार आहे:",
            "• पात्रता विफलता",
            "• असंतोष्ट सत्यापन",
            "• संदिग्ध धोखाधड़ी",
            "• असुरक्ष या अवैध उपयोग",
            "• या नियमांचे उल्लंघन",
            "• वाहनाची वास्त अनुपलब्धता",
            "उपयोग करें ऐसी शब्दी का उपयोग न करा जो लागू उपभोगक अधिकारांना ओवरराइड करती हे.",
          ],
        },
        {
          id: "force-majeure",
          heading: "बलात्कार",
          body: [
            "Zippy Car Rental बलात्कार से परे अनियंत्रण करण्यात जिम्मेदार नाहीं होते.",
            "ऐसी शर्तेचा उपयोग न करें जो लागू कानून द्वारा व्यवसाय को छोड़ने की अनुमति न देती.",
          ],
        },
        {
          id: "law-jurisdiction",
          heading: "लागू कायद्य आणि क्षेत्राधिकार",
          body: [
            "ही अटी भारताच्या कायद्यांच्या शासित आहे.",
            "कोणतीही विवाद पुणे, महाराष्ट्राच्या सक्षम अदालताओं आणि अधिकारियांच्या क्षेत्राधिकार में है, लागू कायद्यांच्या अनुसार.",
            "कोणतीही विशिष्ट अदालत, पंजीकृत व्यवसाय पता या पंजीकृत कार्यालया पत्ता या दावा न करा.",
          ],
        },
        {
          id: "acceptance",
          heading: "अटींची स्वीकृती",
          body: [
            "बुकिंग, भरगता, या वाहन कब्जा करण हे लागू किराये अटींची स्वीकृती दर्शातो, वास्तिक बुकिंग समझौते आणि लागू कायद्यांच्या अनुसार.",
            "जेपर्यंत वास्तव सहमती तंत्र न तर, तेव्ही कानूनी प्रभावी स्वीकृती दावा न करू.",
          ],
        },
      ],
    },
  },
};
