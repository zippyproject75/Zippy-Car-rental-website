import type { LegalDocument } from "@/types/legal";

const base = {
  status: "approved",
  version: "2.0",
  effectiveDate: "2026-12-15",
  lastUpdated: "2026-12-15",
} as const;

export const termsAndConditions: LegalDocument = {
  slug: "terms-and-conditions",
  launchRequired: true,
  content: {
    en: {
      ...base,
      translation: "source",
      title: "Zippy Car Rental – Terms & Conditions",
      summary:
        "By making a booking with Zippy Car Rental – Self Drive Cars, the customer agrees to the following Terms & Conditions.",
      sections: [
        {
          id: "in-short",
          heading: "In Short:-",
          body: [
            "1. Full payment is to be paid while Pickup.",
            "2. Deposit (2-Wheeler) or 10,000/- Money.",
            "3. Late charges 150/- Rs per/Hr.",
            "4. Extension of days must be informed to us before 12 hours of Return timing.",
            "5. Fuel level must be same which was given while dropping. Extra Fuel is non-refundable.",
            "6. Damage — damage cost must be paid as per authorised service centre and vehicle rent as fixed per day to be paid for days in service centre.",
            "7. Fines/Challans + Toll to be paid by Customer.",
            "8. Free limit 300 km per/day, above that 10 Rs/km charges applicable.",
            "9. Car should be given back in clean condition as given.",
            "10. Documents to share:",
            "• Aadhar card (age 21+)",
            "• Light bill",
            "• Rent agreement if Rented House",
            "• Family relatives Number",
            "• Driving licence",
            "• Original RC copy of deposit Vehicle",
          ],
        },
        {
          id: "eligibility-driving-licence",
          heading: "1. Eligibility & Driving Licence",
          body: [
            "• The renter must meet the minimum age of 21 years and eligibility requirements applicable to the vehicle being rented.",
            "• The renter must possess a valid, original driving licence and provide valid KYC/identity documents as requested by Zippy Car Rental.",
            "• The vehicle may only be driven by the person(s) authorised by Zippy Car Rental.",
            "• Allowing an unauthorised person to drive the vehicle is strictly prohibited.",
          ],
        },
        {
          id: "booking-payment",
          heading: "2. Booking & Payment",
          body: [
            "• A booking is confirmed only after the required advance payment/security deposit, where applicable, has been received and the booking has been confirmed by Zippy Car Rental.",
            "• Rental charges are based on the vehicle, booking duration and applicable package selected at the time of booking.",
            "• Any additional charges incurred during the rental period will be payable by the customer.",
          ],
        },
        {
          id: "security-deposit",
          heading: "3. Security Deposit",
          body: [
            "• A refundable security deposit of 10,000/- Rs or a Motor-Vehicle Two-wheeler will be collected before vehicle delivery.",
            "• The deposit may be adjusted against damage, missing items, excess usage, unpaid charges, penalties or other amounts payable by the customer.",
            "• The remaining balance and Motor Vehicle Two-Wheeler, if any, will be refunded after the vehicle has been inspected and all outstanding amounts have been settled.",
          ],
        },
        {
          id: "vehicle-inspection-condition",
          heading: "4. Vehicle Inspection & Condition",
          body: [
            "• The customer must inspect the vehicle at the time of pickup/delivery and report any existing damage or issue before starting the rental.",
            "• Photographs/videos may be taken before and after the rental for vehicle-condition records.",
            "• Damage not recorded before the rental may be treated as damage occurring during the customer's rental period, subject to verification.",
          ],
        },
        {
          id: "fuel-charging",
          heading: "5. Fuel & Charging",
          body: [
            "• The vehicle will generally be provided with a specified fuel/charge level.",
            "• The vehicle should be returned by the customer with the same fuel/charge level as it was given.",
            "• Extra Fuel/Charging is Non-Refundable.",
          ],
        },
        {
          id: "rental-period-late-return",
          heading: "6. Rental Period & Late Return",
          body: [
            "• The vehicle must be returned at the agreed date, time and location by the customer.",
            "• Late return may attract additional 150/- Rs/Hour, till 5 hours ahead and after 5 hours delay, Full day rent will be charged.",
            "• If the customer requires an extension, prior approval from Zippy Car Rental is mandatory.",
            "• An extension is subject to vehicle availability and is not automatically granted.",
          ],
        },
        {
          id: "usable-km-usage",
          heading: "7. Usable KM in Rent & Usage",
          body: [
            "• 300 km/day range limit will be given at the time of booking.",
            "• Excess Kilometres above 300 km/day will be charged 10/- Rs/km, where applicable, and will be payable by the customer.",
            "• The vehicle must be used responsibly and only for lawful purposes.",
          ],
        },
        {
          id: "prohibited-use",
          heading: "8. Prohibited Use / Customer Will Be Liable",
          body: [
            "• If used for racing, speed testing, off-road driving or other hazardous activities.",
            "• If used for transporting illegal goods or for any unlawful activity.",
            "• If used for commercial passenger/goods transportation unless specifically authorised.",
            "• If sub-rented, transferred or given to another person without prior approval.",
            "• If used in a manner that violates applicable law or the vehicle manufacturer's requirements.",
          ],
        },
        {
          id: "traffic-fines-tolls",
          heading: "9. Traffic Fines, Tolls & Other Charges",
          body: [
            "• The customer is responsible for traffic fines, parking charges, tolls, challans and other charges incurred during the rental period, unless otherwise agreed in writing.",
            "• Administrative charges for processing certain fines or penalties may apply where disclosed by Zippy Car Rental.",
          ],
        },
        {
          id: "damage-accident-breakdown",
          heading: "10. Damage, Accident & Breakdown",
          body: [
            "• The customer must firstly immediately inform Zippy Car Rental Contact person in the event of an accident, collision, theft, breakdown or any material damage to the vehicle.",
            "• In case of an accident, the customer must cooperate with the police, insurance provider and Zippy Car Rental as required.",
            "• The customer must not admit liability, arrange unauthorised repairs or settle an accident claim independently without informing Zippy Car Rental, except where immediate action is reasonably necessary for safety or legal compliance.",
            "• The customer's financial responsibility for damage will be determined in accordance with the applicable agreement, insurance terms and circumstances of the incident.",
          ],
        },
        {
          id: "insurance",
          heading: "11. Insurance",
          body: [
            "• Vehicles are provided subject to the applicable insurance policy and its terms, conditions, exclusions and limitations.",
            "• Insurance does not automatically cover every type of damage, loss or violation.",
            "• Any amount excluded from insurance coverage due to the customer's negligence, prohibited use, policy violation or other applicable exclusion may be recoverable from the customer.",
            "• Customer will be liable to pay all charges as per authorised service centre in case of Minor or Major accident.",
          ],
        },
        {
          id: "theft-loss-vehicle",
          heading: "12. Theft or Loss of Vehicle",
          body: [
            "• The customer must take reasonable care of the vehicle and its keys/documents.",
            "• Loss or theft of the vehicle, keys, accessories or documents must be reported immediately to Zippy Car Rental.",
            "• The customer's liability will be determined based on the circumstances, applicable insurance coverage and rental agreement.",
          ],
        },
        {
          id: "cancellation-refunds",
          heading: "13. Cancellation & Refunds",
          body: [
            "• Cancellation and refund eligibility will be governed by the cancellation policy displayed at the time of booking.",
            "• Advance payments may be partially or fully non-refundable depending on the cancellation timing and booking conditions.",
            "• No-show bookings may be treated as cancelled and may be subject to applicable cancellation charges.",
          ],
        },
        {
          id: "extension-early-return",
          heading: "14. Extension & Early Return",
          body: [
            "• Early return does not automatically entitle the customer to a refund for unused rental time.",
            "• Rental extensions require prior approval and are subject to availability and applicable additional charges.",
          ],
        },
        {
          id: "vehicle-substitution",
          heading: "15. Vehicle Substitution",
          body: [
            "• In the event of a vehicle breakdown, maintenance requirement, accident or other circumstances beyond reasonable control, Zippy Car Rental may provide an available vehicle of a similar category, subject to availability.",
            "• If a suitable replacement is unavailable, the applicable refund/adjustment will be handled according to the booking terms.",
          ],
        },
        {
          id: "personal-belongings",
          heading: "16. Personal Belongings",
          body: [
            "• Customers are responsible for their personal belongings left inside the vehicle.",
            "• Zippy Car Rental is not responsible for loss or damage to personal belongings left in the vehicle, except where liability is imposed by applicable law.",
          ],
        },
        {
          id: "customer-conduct",
          heading: "17. Customer Conduct",
          body: [
            "• The customer must maintain the vehicle in a clean and reasonable condition.",
            "• Any excessive cleaning, smoking-related damage, stains, burns, foul odour or other abnormal cleaning requirement may attract applicable cleaning/restoration charges.",
          ],
        },
        {
          id: "data-documents",
          heading: "18. Data & Documents",
          body: [
            "• Zippy Car Rental may collect and use customer information and documents for booking verification, KYC, payment processing, vehicle management, legal compliance and customer service, subject to applicable law and the company's privacy policy.",
          ],
        },
        {
          id: "right-to-refuse",
          heading: "19. Right to Refuse or Cancel Rental",
          body: [
            "• Required documents or verification are not satisfactory.",
            "• The customer does not meet the applicable eligibility requirements.",
            "• There is suspected fraudulent, unlawful or unsafe use.",
            "• The customer violates these Terms & Conditions.",
            "• The vehicle becomes unavailable due to circumstances beyond reasonable control.",
          ],
        },
        {
          id: "force-majeure",
          heading: "20. Force Majeure",
          body: [
            "• Zippy Car Rental will not be responsible for delays or inability to provide the vehicle caused by circumstances beyond reasonable control, including natural disasters, severe weather, government restrictions, strikes, accidents, civil disturbances or other unforeseen events.",
          ],
        },
        {
          id: "applicable-law",
          heading: "21. Applicable Law & Jurisdiction",
          body: [
            "• These Terms & Conditions shall be governed by the applicable laws of India. Subject to applicable law, disputes shall be subject to the jurisdiction of the competent courts/authorities in Pune, Maharashtra.",
          ],
        },
        {
          id: "acceptance-of-terms",
          heading: "22. Acceptance of Terms",
          body: [
            "• By proceeding with the booking, making payment, or taking possession of the vehicle, the customer confirms that they have read, understood and agreed to these Terms & Conditions and the specific booking terms communicated by Zippy Car Rental.",
          ],
        },
      ],
    },
    hi: {
      ...base,
      translation: "reviewed",
      title: "Zippy Car Rental – नियम और शर्तें",
      summary:
        "Zippy Car Rental – Self Drive Cars के साथ बुकिंग करके, ग्राहक निम्नलिखित नियमों और शर्तों से सहमत होता है।",
      sections: [
        {
          id: "in-short",
          heading: "संक्षेप में:-",
          body: [
            "1. पिकअप के समय पूरा भुगतान किया जाना आवश्यक है।",
            "2. सुरक्षा जमा राशि: दोपहिया वाहन (2-Wheeler) या ₹10,000/- नकद।",
            "3. देरी शुल्क: ₹150/- प्रति घंटा।",
            "4. दिनों के विस्तार की सूचना वापसी समय से 12 घंटे पहले देनी आवश्यक है।",
            "5. वाहन वापस करते समय ईंधन स्तर वही होना चाहिए जो पिकअप के समय दिया गया था। अतिरिक्त ईंधन रिफंड नहीं होगा।",
            "6. क्षति: अधिकृत सर्विस सेंटर के अनुसार क्षति शुल्क तथा सर्विस सेंटर में वाहन रहने के दिनों का प्रतिदिन तय किराया ग्राहक द्वारा देय होगा।",
            "7. ट्रैफिक जुर्माना/चालान + टोल ग्राहक द्वारा देय होगा।",
            "8. मुफ्त सीमा 300 किमी प्रति दिन, इसके ऊपर ₹10 प्रति किमी शुल्क लागू होगा।",
            "9. कार उसी साफ-सुथरी स्थिति में वापस की जानी चाहिए जैसी दी गई थी।",
            "10. साझा किए जाने वाले दस्तावेज़:",
            "• आधार कार्ड (आयु 21+)",
            "• बिजली का बिल (लाइट बिल)",
            "• किराये के घर में रहने पर किराया अनुबंध (Rent agreement)",
            "• परिवार के रिश्तेदार का मोबाइल नंबर",
            "• ड्राइविंग लाइसेंस",
            "• जमा किए गए वाहन की मूल आरसी (RC) कॉपी",
          ],
        },
        {
          id: "eligibility-driving-licence",
          heading: "1. पात्रता और ड्राइविंग लाइसेंस",
          body: [
            "• किरायेदार की आयु कम से कम 21 वर्ष होनी चाहिए और उसे किराये पर लिए जाने वाले वाहन की पात्रता शर्तों को पूरा करना होगा।",
            "• किरायेदार के पास वैध, मूल ड्राइविंग लाइसेंस होना चाहिए और Zippy Car Rental द्वारा मांगे गए वैध KYC/पहचान दस्तावेज़ प्रदान करने होंगे।",
            "• वाहन केवल Zippy Car Rental द्वारा अधिकृत व्यक्ति(यों) द्वारा ही चलाया जा सकता है।",
            "• किसी अनधिकृत व्यक्ति को वाहन चलाने की अनुमति देना सख्त वर्जित है।",
          ],
        },
        {
          id: "booking-payment",
          heading: "2. बुकिंग और भुगतान",
          body: [
            "• बुकिंग तभी पुष्ट मानी जाएगी जब लागू अग्रिम भुगतान/सुरक्षा जमा प्राप्त हो जाए और Zippy Car Rental द्वारा बुकिंग की पुष्टि कर दी जाए।",
            "• किराया शुल्क वाहन, बुकिंग अवधि और बुकिंग के समय चुने गए लागू पैकेज पर आधारित होगा।",
            "• किराये की अवधि के दौरान होने वाले किसी भी अतिरिक्त शुल्क का भुगतान ग्राहक द्वारा किया जाएगा।",
          ],
        },
        {
          id: "security-deposit",
          heading: "3. सुरक्षा जमा राशि (Security Deposit)",
          body: [
            "• वाहन डिलीवरी से पहले ₹10,000/- की रिफंडेबल सुरक्षा जमा राशि या एक दोपहिया मोटर वाहन (Two-wheeler) जमा किया जाएगा।",
            "• जमा राशि को क्षति, गायब सामान, अतिरिक्त उपयोग, बकाया शुल्क, जुर्माने या ग्राहक द्वारा देय अन्य राशियों के विरुद्ध समायोजित किया जा सकता है।",
            "• वाहन के निरीक्षण और सभी बकाया राशियों के निपटान के बाद शेष राशि और दोपहिया वाहन, यदि कोई हो, वापस कर दिया जाएगा।",
          ],
        },
        {
          id: "vehicle-inspection-condition",
          heading: "4. वाहन निरीक्षण और स्थिति",
          body: [
            "• ग्राहक को पिकअप/डिलीवरी के समय वाहन का निरीक्षण करना होगा और किराया शुरू करने से पहले किसी भी मौजूदा क्षति या समस्या की सूचना देनी होगी।",
            "• वाहन की स्थिति के रिकॉर्ड के लिए किराये से पहले और बाद में फ़ोटो/वीडियो लिए जा सकते हैं।",
            "• किराये से पहले दर्ज न की गई क्षति को सत्यापन के अधीन ग्राहक के किराये की अवधि के दौरान हुई क्षति माना जा सकता है।",
          ],
        },
        {
          id: "fuel-charging",
          heading: "5. ईंधन और चार्जिंग",
          body: [
            "• वाहन आमतौर पर एक निर्धारित ईंधन/चार्ज स्तर के साथ प्रदान किया जाएगा।",
            "• ग्राहक को वाहन उसी ईंधन/चार्ज स्तर पर वापस करना होगा जिस स्तर पर वह दिया गया था।",
            "• अतिरिक्त ईंधन/चार्जिंग गैर-रिफंडेबल (Non-Refundable) है।",
          ],
        },
        {
          id: "rental-period-late-return",
          heading: "6. किराया अवधि और देरी से वापसी",
          body: [
            "• ग्राहक को निर्धारित तिथि, समय और स्थान पर वाहन वापस करना होगा।",
            "• देरी से वापसी पर 5 घंटे तक ₹150/- प्रति घंटा अतिरिक्त शुल्क लग सकता है, और 5 घंटे से अधिक की देरी पर पूरे दिन का किराया लिया जाएगा।",
            "• यदि ग्राहक को समय विस्तार चाहिए, तो Zippy Car Rental से पूर्व अनुमोदन अनिवार्य है।",
            "• विस्तार वाहन की उपलब्धता के अधीन है और स्वतः स्वीकृत नहीं होता।",
          ],
        },
        {
          id: "usable-km-usage",
          heading: "7. किराये में उपयोगी किलोमीटर और उपयोग",
          body: [
            "• बुकिंग के समय प्रति दिन 300 किमी की सीमा दी जाएगी।",
            "• 300 किमी/दिन से अधिक किलोमीटर चलने पर ₹10/- प्रति किमी की दर से शुल्क लागू होगा, जो ग्राहक द्वारा देय होगा।",
            "• वाहन का उपयोग जिम्मेदारी से और केवल वैध उद्देश्यों के लिए किया जाना चाहिए।",
          ],
        },
        {
          id: "prohibited-use",
          heading: "8. निषिद्ध उपयोग / ग्राहक उत्तरदायी होगा",
          body: [
            "• यदि रेसिंग, स्पीड टेस्टिंग, ऑफ-रोड ड्राइविंग या अन्य खतरनाक गतिविधियों के लिए उपयोग किया जाता है।",
            "• यदि अवैध माल परिवहन या किसी गैर-कानूनी गतिविधि के लिए उपयोग किया जाता है।",
            "• यदि विशेष रूप से अधिकृत किए बिना वाणिज्यिक यात्री/माल परिवहन के लिए उपयोग किया जाता है।",
            "• यदि पूर्व स्वीकृति के बिना सब-रेंट, स्थानांतरित या किसी अन्य व्यक्ति को दिया जाता है।",
            "• यदि लागू कानून या वाहन निर्माता की आवश्यकताओं का उल्लंघन करने वाले तरीके से उपयोग किया जाता है।",
          ],
        },
        {
          id: "traffic-fines-tolls",
          heading: "9. ट्रैफिक जुर्माना, टोल और अन्य शुल्क",
          body: [
            "• किराये की अवधि के दौरान होने वाले ट्रैफिक जुर्माने, पार्किंग शुल्क, टोल, चालान और अन्य शुल्कों के लिए ग्राहक जिम्मेदार होगा, जब तक कि लिखित रूप में अन्यथा सहमति न हो।",
            "• Zippy Car Rental द्वारा प्रकट किए गए कुछ जुर्मानों या दंडों को प्रोसेस करने के लिए प्रशासनिक शुल्क लागू हो सकते हैं।",
          ],
        },
        {
          id: "damage-accident-breakdown",
          heading: "10. क्षति, दुर्घटना और खराबी",
          body: [
            "• किसी दुर्घटना, टक्कर, चोरी, खराबी या वाहन को किसी भी भौतिक क्षति की स्थिति में ग्राहक को सबसे पहले तुरंत Zippy Car Rental के संपर्क व्यक्ति को सूचित करना होगा।",
            "• दुर्घटना की स्थिति में ग्राहक को आवश्यकतानुसार पुलिस, बीमा प्रदाता और Zippy Car Rental के साथ सहयोग करना होगा।",
            "• सुरक्षा या कानूनी अनुपालन के लिए तत्काल आवश्यक कार्रवाई को छोड़कर, ग्राहक को Zippy Car Rental को सूचित किए बिना दायित्व स्वीकार नहीं करना चाहिए, अनधिकृत मरम्मत नहीं करानी चाहिए या स्वतंत्र रूप से दुर्घटना दावे का निपटान नहीं करना चाहिए।",
            "• क्षति के लिए ग्राहक की वित्तीय जिम्मेदारी लागू समझौते, बीमा शर्तों और घटना की परिस्थितियों के अनुसार निर्धारित की जाएगी।",
          ],
        },
        {
          id: "insurance",
          heading: "11. बीमा (Insurance)",
          body: [
            "• वाहन लागू बीमा पॉलिसी और उसकी शर्तों, अपवादों और सीमाओं के अधीन प्रदान किए जाते हैं।",
            "• बीमा स्वचालित रूप से हर प्रकार की क्षति, हानि या उल्लंघन को कवर नहीं करता है।",
            "• ग्राहक की लापरवाही, निषिद्ध उपयोग, पॉलिसी उल्लंघन या अन्य लागू अपवाद के कारण बीमा कवरेज से बाहर रखी गई कोई भी राशि ग्राहक से वसूल की जा सकती है।",
            "• मामूली या बड़ी दुर्घटना की स्थिति में ग्राहक अधिकृत सर्विस सेंटर के अनुसार सभी शुल्क चुकाने के लिए उत्तरदायी होगा।",
          ],
        },
        {
          id: "theft-loss-vehicle",
          heading: "12. वाहन की चोरी या नुकसान",
          body: [
            "• ग्राहक को वाहन और उसकी चाबियों/दस्तावेजों की उचित देखभाल करनी होगी।",
            "• वाहन, चाबियों, एक्सेसरीज़ या दस्तावेजों के नुकसान या चोरी की सूचना तुरंत Zippy Car Rental को देनी होगी।",
            "• ग्राहक की देयता परिस्थितियों, लागू बीमा कवरेज और किराये के समझौते के आधार पर निर्धारित की जाएगी।",
          ],
        },
        {
          id: "cancellation-refunds",
          heading: "13. रद्दीकरण और रिफंड",
          body: [
            "• रद्दीकरण और रिफंड की पात्रता बुकिंग के समय प्रदर्शित रद्दीकरण नीति द्वारा नियंत्रित होगी।",
            "• रद्दीकरण के समय और बुकिंग शर्तों के आधार पर अग्रिम भुगतान आंशिक या पूर्ण रूप से गैर-रिफंडेबल हो सकते हैं।",
            "• नो-शो (समय पर न पहुंचने) बुकिंग को रद्द माना जा सकता है और उस पर लागू रद्दीकरण शुल्क लग सकता है।",
          ],
        },
        {
          id: "extension-early-return",
          heading: "14. समय विस्तार और समय से पहले वापसी",
          body: [
            "• समय से पहले वाहन वापस करने पर ग्राहक स्वतः अप्रयुक्त किराये के समय के रिफंड का हकदार नहीं होगा।",
            "• किराया विस्तार के लिए पूर्व स्वीकृति आवश्यक है और यह उपलब्धता तथा लागू अतिरिक्त शुल्कों के अधीन है।",
          ],
        },
        {
          id: "vehicle-substitution",
          heading: "15. वाहन प्रतिस्थापन",
          body: [
            "• वाहन में खराबी, रखरखाव आवश्यकता, दुर्घटना या उचित नियंत्रण से परे अन्य परिस्थितियों में, Zippy Car Rental उपलब्धता के अधीन समान श्रेणी का उपलब्ध वाहन प्रदान कर सकता है।",
            "• यदि उपयुक्त प्रतिस्थापन उपलब्ध नहीं है, तो लागू रिफंड/समायोजन बुकिंग शर्तों के अनुसार किया जाएगा।",
          ],
        },
        {
          id: "personal-belongings",
          heading: "16. व्यक्तिगत सामान",
          body: [
            "• ग्राहक वाहन के अंदर छोड़े गए अपने व्यक्तिगत सामान के लिए स्वयं जिम्मेदार हैं।",
            "• लागू कानून द्वारा निर्धारित दायित्व को छोड़कर, वाहन में छोड़े गए व्यक्तिगत सामान के नुकसान या क्षति के लिए Zippy Car Rental जिम्मेदार नहीं है।",
          ],
        },
        {
          id: "customer-conduct",
          heading: "17. ग्राहक आचरण",
          body: [
            "• ग्राहक को वाहन को स्वच्छ और उचित स्थिति में रखना होगा।",
            "• अत्यधिक गंदगी, धूम्रपान से संबंधित क्षति, दाग, जलने के निशान, दुर्गंध या किसी अन्य असामान्य सफाई आवश्यकता पर लागू सफाई/मरम्मत शुल्क लग सकता है।",
          ],
        },
        {
          id: "data-documents",
          heading: "18. डेटा और दस्तावेज़",
          body: [
            "• Zippy Car Rental लागू कानून और कंपनी की गोपनीयता नीति के अधीन बुकिंग सत्यापन, KYC, भुगतान प्रसंस्करण, वाहन प्रबंधन, कानूनी अनुपालन और ग्राहक सेवा के लिए ग्राहक की जानकारी और दस्तावेजों का संग्रह व उपयोग कर सकता है।",
          ],
        },
        {
          id: "right-to-refuse",
          heading: "19. किराया अस्वीकार या रद्द करने का अधिकार",
          body: [
            "• आवश्यक दस्तावेज़ या सत्यापन संतोषजनक नहीं हैं।",
            "• ग्राहक लागू पात्रता आवश्यकताओं को पूरा नहीं करता है।",
            "• धोखाधड़ी, गैर-कानूनी या असुरक्षित उपयोग का संदेह है।",
            "• ग्राहक इन नियमों और शर्तों का उल्लंघन करता है।",
            "• उचित नियंत्रण से परे परिस्थितियों के कारण वाहन अनुपलब्ध हो जाता है।",
          ],
        },
        {
          id: "force-majeure",
          heading: "20. अप्रत्याशित घटना (Force Majeure)",
          body: [
            "• प्राकृतिक आपदाओं, खराब मौसम, सरकारी प्रतिबंधों, हड़ताल, दुर्घटनाओं, नागरिक अशांति या उचित नियंत्रण से परे अन्य अप्रत्याशित घटनाओं के कारण होने वाली देरी या वाहन उपलब्ध कराने में असमर्थता के लिए Zippy Car Rental जिम्मेदार नहीं होगा।",
          ],
        },
        {
          id: "applicable-law",
          heading: "21. लागू कानून और क्षेत्राधिकार",
          body: [
            "• ये नियम और शर्तें भारत के लागू कानूनों द्वारा शासित होंगी। लागू कानून के अधीन, किसी भी विवाद का निपटारा पुणे, महाराष्ट्र के सक्षम न्यायालयों/प्राधिकारियों के क्षेत्राधिकार के अधीन होगा।",
          ],
        },
        {
          id: "acceptance-of-terms",
          heading: "22. शर्तों की स्वीकृति",
          body: [
            "• बुकिंग जारी रखकर, भुगतान करके, या वाहन का कब्जा लेकर, ग्राहक पुष्टि करता है कि उसने इन नियमों व शर्तों तथा Zippy Car Rental द्वारा बताई गई विशिष्ट बुकिंग शर्तों को पढ़, समझ और स्वीकार कर लिया है।",
          ],
        },
      ],
    },
    mr: {
      ...base,
      translation: "reviewed",
      title: "Zippy Car Rental – अटी आणि शर्ती",
      summary:
        "Zippy Car Rental – Self Drive Cars सोबत बुकिंग करून, ग्राहक खालील अटी आणि शर्तींशी सहमत होतात.",
      sections: [
        {
          id: "in-short",
          heading: "थोडक्यात:-",
          body: [
            "1. पिकअपच्या वेळी पूर्ण पेमेंट भरणे आवश्यक आहे.",
            "2. डिपॉझिट (2-व्हीलर) किंवा ₹10,000/- रक्कम.",
            "3. उशिरा परतावा शुल्क ₹150/- प्रति तास.",
            "4. दिवसांच्या वाढीबाबत परतीच्या वेळेच्या 12 तास आधी कळवणे आवश्यक आहे.",
            "5. वाहन परत करताना इंधनाची पातळी पिकअपच्या वेळी दिल्याप्रमाणेच असावी. अतिरिक्त इंधन परत केले जाणार नाही.",
            "6. नुकसान: अधिकृत सर्व्हिस सेंटरनुसार नुकसान खर्च आणि वाहन सर्व्हिस सेंटरमध्ये असेपर्यंत प्रत्येक दिवसाचे निश्चित भाडे भरावे लागेल.",
            "7. दंड/चालान + टोल ग्राहकाने भरणे आवश्यक आहे.",
            "8. मोफत मर्यादा प्रतिदिन 300 किमी, त्यापुढे ₹10 प्रति किमी शुल्क लागू राहील.",
            "9. कार दिल्याप्रमाणेच स्वच्छ स्थितीत परत करणे आवश्यक आहे.",
            "10. शेअर करायची कागदपत्रे:",
            "• आधार कार्ड (वय 21+)",
            "• लाईट बिल",
            "• भाड्याचे घर असल्यास भाडे करारनामा (Rent agreement)",
            "• कुटुंबातील नातेवाईकांचा नंबर",
            "• ड्रायव्हिंग लायसन्स",
            "• डिपॉझिट ठेवलेल्या वाहनाची मूळ आरसी (RC) प्रत",
          ],
        },
        {
          id: "eligibility-driving-licence",
          heading: "1. पात्रता आणि ड्रायव्हिंग लायसन्स",
          body: [
            "• भाडेकरूचे वय किमान 21 वर्षे असणे आवश्यक आहे आणि भाड्याने घेतलेल्या वाहनासाठी लागू असलेल्या पात्रता अटी पूर्ण केल्या पाहिजेत.",
            "• भाडेकरूकडे वैध, मूळ ड्रायव्हिंग लायसन्स असणे आवश्यक आहे आणि Zippy Car Rental ने मागितलेली वैध KYC/ओळख कागदपत्रे सादर करणे आवश्यक आहे.",
            "• वाहन फक्त Zippy Car Rental ने अधिकृत केलेल्या व्यक्ती(नी)च चालवावे.",
            "• अनधिकृत व्यक्तीला वाहन चालवण्यास देणे सक्त मनाई आहे.",
          ],
        },
        {
          id: "booking-payment",
          heading: "2. बुकिंग आणि पेमेंट",
          body: [
            "• आवश्यक आगाऊ रक्कम/सिक्युरिटी डिपॉझिट प्राप्त झाल्यानंतर आणि Zippy Car Rental ने बुकिंगची पुष्टी केल्यानंतरच बुकिंग निश्चित मानली जाते.",
            "• भाडे शुल्क वाहन, बुकिंग कालावधी आणि बुकिंगच्या वेळी निवडलेल्या पॅकेजवर आधारित असते.",
            "• भाडे कालावधीत होणारे कोणतेही अतिरिक्त शुल्क ग्राहकास भरावे लागेल.",
          ],
        },
        {
          id: "security-deposit",
          heading: "3. सुरक्षा ठेव (Security Deposit)",
          body: [
            "• वाहन डिलिव्हरीपूर्वी ₹10,000/- परत करण्यायोग्य सुरक्षा ठेव किंवा एक दोनचाकी वाहन (Two-wheeler) जमा केले जाईल.",
            "• नुकसान, गहाळ वस्तू, अतिरिक्त वापर, थकीत शुल्क, दंड किंवा ग्राहकाने देय असलेल्या इतर रकमेविरुद्ध ही ठेव समायोजित केली जाऊ शकते.",
            "• वाहनाची तपासणी केल्यानंतर आणि सर्व थकीत रक्कम भरल्यानंतर उर्वरित रक्कम आणि दोनचाकी वाहन, असल्यास, परत केले जाईल.",
          ],
        },
        {
          id: "vehicle-inspection-condition",
          heading: "4. वाहन तपासणी आणि स्थिती",
          body: [
            "• ग्राहकाने पिकअप/डिलिव्हरीच्या वेळी वाहनाची तपासणी करावी आणि भाडे सुरू करण्यापूर्वी कोणतेही पूर्वीचे नुकसान किंवा समस्या कळवावी.",
            "• वाहनाच्या स्थितीच्या नोंदीसाठी भाड्यापूर्वी आणि नंतर फोटो/व्हिडिओ घेतले जाऊ शकतात.",
            "• भाड्यापूर्वी नोंदवलेले नसलेले नुकसान पडताळणीच्या अधीन राहून ग्राहकाच्या भाडे कालावधीत झालेले नुकसान मानले जाऊ शकते.",
          ],
        },
        {
          id: "fuel-charging",
          heading: "5. इंधन आणि चार्जिंग",
          body: [
            "• वाहन सामान्यतः निश्चित इंधन/चार्ज पातळीसह दिले जाईल.",
            "• ग्राहकाने वाहन ज्या इंधन/चार्ज पातळीवर दिले होते त्याच पातळीवर परत करावे.",
            "• अतिरिक्त इंधन/चार्जिंग परत केले जाणार नाही (Non-Refundable).",
          ],
        },
        {
          id: "rental-period-late-return",
          heading: "6. भाडे कालावधी आणि उशिरा परतावा",
          body: [
            "• ग्राहकाने ठरलेल्या तारीख, वेळ आणि ठिकाणी वाहन परत करणे आवश्यक आहे.",
            "• उशिरा परत केल्यास 5 तासांपर्यंत ₹150/- प्रति तास अतिरिक्त शुल्क लागू होऊ शकते आणि 5 तासांपेक्षा जास्त उशीर झाल्यास पूर्ण दिवसाचे भाडे आकारले जाईल.",
            "• ग्राहकाला कालावधी वाढवायचा असल्यास Zippy Car Rental ची पूर्व परवानगी अनिवार्य आहे.",
            "• मुदतवाढ ही वाहनाच्या उपलब्धतेवर अवलंबून असते आणि ती आपोआप मंजूर होत नाही.",
          ],
        },
        {
          id: "usable-km-usage",
          heading: "7. भाड्यातील वापरण्यायोग्य किमी आणि वापर",
          body: [
            "• बुकिंगच्या वेळी प्रतिदिन 300 किमी मर्यादा दिली जाईल.",
            "• 300 किमी/दिवस पेक्षा जास्त किलोमीटरसाठी ₹10/- प्रति किमी प्रमाणे शुल्क लागू होईल आणि ते ग्राहकाने भरावे लागेल.",
            "• वाहनाचा वापर जबाबदारीने आणि केवळ कायदेशीर कारणांसाठीच केला पाहिजे.",
          ],
        },
        {
          id: "prohibited-use",
          heading: "8. प्रतिबंधित वापर / ग्राहक जबाबदार असेल",
          body: [
            "• रेसिंग, स्पीड टेस्टिंग, ऑफ-रोड ड्रायव्हिंग किंवा इतर धोकादायक कामांसाठी वापरल्यास.",
            "• बेकायदेशीर वस्तूंची वाहतूक किंवा कोणत्याही बेकायदेशीर कामासाठी वापरल्यास.",
            "• विशेष परवानगीशिवाय व्यावसायिक प्रवासी/मालवाहतुकीसाठी वापरल्यास.",
            "• पूर्व परवानगीशिवाय सब-रेंट, हस्तांतरित किंवा दुसऱ्या व्यक्तीला दिल्यास.",
            "• लागू कायद्याचे किंवा वाहन उत्पादकाच्या नियमांचे उल्लंघन करणाऱ्या पद्धतीने वापरल्यास.",
          ],
        },
        {
          id: "traffic-fines-tolls",
          heading: "9. ट्रॅफिक दंड, टोल आणि इतर शुल्क",
          body: [
            "• लेखी स्वरूपात अन्यथा मान्य केले नसल्यास, भाडे कालावधीत झालेले ट्रॅफिक दंड, पार्किंग शुल्क, टोल, चालान आणि इतर शुल्कांसाठी ग्राहक जबाबदार राहील.",
            "• Zippy Car Rental ने कळवल्यानुसार काही दंड किंवा शुल्कांच्या प्रक्रियेसाठी प्रशासकीय शुल्क लागू होऊ शकते.",
          ],
        },
        {
          id: "damage-accident-breakdown",
          heading: "10. नुकसान, अपघात आणि बिघाड",
          body: [
            "• अपघात, धडक, चोरी, बिघाड किंवा वाहनाचे कोणतेही मोठे नुकसान झाल्यास ग्राहकाने सर्वप्रथम ताबडतोब Zippy Car Rental च्या संपर्क व्यक्तीस कळवावे.",
            "• अपघाताच्या प्रसंगी ग्राहकाने पोलीस, विमा कंपनी आणि Zippy Car Rental यांना आवश्यक सहकार्य करावे.",
            "• सुरक्षितता किंवा कायदेशीर पालनासाठी तातडीची गरज वगळता, ग्राहकाने Zippy Car Rental ला कळवल्याशिवाय जबाबदारी स्वीकारू नये, अनधिकृत दुरुस्ती करू नये किंवा स्वतंत्रपणे अपघात दावा निकाली काढू नये.",
            "• नुकसानाची ग्राहकाची आर्थिक जबाबदारी लागू करार, विमा अटी आणि घटनेच्या परिस्थितीनुसार निश्चित केली जाईल.",
          ],
        },
        {
          id: "insurance",
          heading: "11. विमा (Insurance)",
          body: [
            "• वाहने लागू विमा पॉलिसी आणि तिच्या अटी, अपवाद व मर्यादांच्या अधीन राहून दिली जातात.",
            "• विमा आपोआप प्रत्येक प्रकारचे नुकसान, तोटा किंवा उल्लंघन कव्हर करत नाही.",
            "• ग्राहकाचा निष्काळजीपणा, प्रतिबंधित वापर, पॉलिसी उल्लंघन किंवा इतर लागू अपवादांमुळे विमा कव्हरेजमधून वगळलेली कोणतीही रक्कम ग्राहकाकडून वसूल केली जाऊ शकते.",
            "• किरकोळ किंवा मोठ्या अपघाताच्या बाबतीत ग्राहक अधिकृत सर्व्हिस सेंटरनुसार सर्व खर्च भरण्यास जबाबदार असेल.",
          ],
        },
        {
          id: "theft-loss-vehicle",
          heading: "12. वाहनाची चोरी किंवा नुकसान",
          body: [
            "• ग्राहकाने वाहन आणि त्याच्या चाव्या/कागदपत्रांची योग्य काळजी घेणे आवश्यक आहे.",
            "• वाहन, चाव्या, अॅक्सेसरीज किंवा कागदपत्रे हरवल्यास किंवा चोरीला गेल्यास तात्काळ Zippy Car Rental ला कळवावे.",
            "• ग्राहकाची जबाबदारी परिस्थिती, लागू विमा संरक्षण आणि भाडे करारानुसार निश्चित केली जाईल.",
          ],
        },
        {
          id: "cancellation-refunds",
          heading: "13. रद्दीकरण आणि परतावा",
          body: [
            "• रद्दीकरण आणि परतावा पात्रता बुकिंगच्या वेळी दाखवलेल्या रद्दीकरण धोरणानुसार असेल.",
            "• रद्दीकरणाची वेळ आणि बुकिंगच्या अटींनुसार आगाऊ रक्कम अंशतः किंवा पूर्णपणे न परत करण्यायोग्य (non-refundable) असू शकते.",
            "• नो-शो बुकिंग रद्द मानल्या जाऊ शकतात आणि त्यावर लागू रद्दीकरण शुल्क आकारले जाऊ शकते.",
          ],
        },
        {
          id: "extension-early-return",
          heading: "14. मुदतवाढ आणि वेळेपूर्वी परतावा",
          body: [
            "• वाहन वेळेपूर्वी परत केल्यास वापर न केलेल्या कालावधीच्या परताव्याचा हक्क आपोआप मिळत नाही.",
            "• भाडे मुदतवाढीसाठी पूर्व परवानगी आवश्यक आहे आणि ती उपलब्धता व लागू अतिरिक्त शुल्कांच्या अधीन असते.",
          ],
        },
        {
          id: "vehicle-substitution",
          heading: "15. वाहन बदलून देणे",
          body: [
            "• वाहन बिघाड, देखभाल गरज, अपघात किंवा वाजवी नियंत्रणाबाहेरील इतर परिस्थितीत, Zippy Car Rental उपलब्धतेनुसार समान श्रेणीचे उपलब्ध वाहन देऊ शकते.",
            "• योग्य पर्यायी वाहन उपलब्ध नसल्यास, लागू परतावा/समायोजन बुकिंग अटींनुसार केले जाईल.",
          ],
        },
        {
          id: "personal-belongings",
          heading: "16. वैयक्तिक वस्तू",
          body: [
            "• वाहनात ठेवलेल्या वैयक्तिक वस्तूंसाठी ग्राहक स्वतः जबाबदार असतील.",
            "• लागू कायद्याने निश्चित केलेली जबाबदारी वगळता, वाहनात राहिलेल्या वैयक्तिक वस्तूंच्या नुकसानासाठी Zippy Car Rental जबाबदार राहणार नाही.",
          ],
        },
        {
          id: "customer-conduct",
          heading: "17. ग्राहकाचे वर्तन",
          body: [
            "• ग्राहकाने वाहन स्वच्छ आणि चांगल्या स्थितीत ठेवावे.",
            "• अति प्रमाणात घाण, धूम्रपानामुळे झालेले नुकसान, डाग, जळलेले भाग, दुर्गंधी किंवा असामान्य स्वच्छतेची गरज भासल्यास लागू स्वच्छता/दुरुस्ती शुल्क आकारले जाऊ शकते.",
          ],
        },
        {
          id: "data-documents",
          heading: "18. डेटा आणि कागदपत्रे",
          body: [
            "• Zippy Car Rental बुकिंग पडताळणी, KYC, पेमेंट प्रक्रिया, वाहन व्यवस्थापन, कायदेशीर पालन आणि ग्राहक सेवेसाठी लागू कायदा आणि कंपनीच्या गोपनीयता धोरणाच्या अधीन ग्राहकाची माहिती आणि कागदपत्रे संकलित करून वापरू शकते.",
          ],
        },
        {
          id: "right-to-refuse",
          heading: "19. भाडे नाकारण्याचा किंवा रद्द करण्याचा अधिकार",
          body: [
            "• आवश्यक कागदपत्रे किंवा पडताळणी समाधानकारक नसल्यास.",
            "• ग्राहक लागू पात्रता अटी पूर्ण करत नसल्यास.",
            "• फसवणूक, बेकायदेशीर किंवा असुरक्षित वापराचा संशय असल्यास.",
            "• ग्राहकाने या अटी व शर्तींचे उल्लंघन केल्यास.",
            "• वाजवी नियंत्रणाबाहेरील परिस्थितीमुळे वाहन अनुपलब्ध झाल्यास.",
          ],
        },
        {
          id: "force-majeure",
          heading: "20. अपरिहार्य परिस्थिती (Force Majeure)",
          body: [
            "• नैसर्गिक आपत्ती, खराब हवामान, सरकारी निर्बंध, संप, अपघात, नागरी अशांतता किंवा नियंत्रणाबाहेरील इतर अनपेक्षित घटनांमुळे वाहन देण्यास विलंब झाल्यास किंवा असमर्थता आल्यास Zippy Car Rental जबाबदार राहणार नाही.",
          ],
        },
        {
          id: "applicable-law",
          heading: "21. लागू कायदा आणि अधिकारक्षेत्र",
          body: [
            "• या अटी आणि शर्ती भारताच्या लागू कायद्यांद्वारे नियंत्रित केल्या जातील. लागू कायद्याच्या अधीन राहून, कोणतेही वाद पुणे, महाराष्ट्र येथील सक्षम न्यायालये/प्राधिकरणांच्या अधिकारक्षेत्रातील असतील.",
          ],
        },
        {
          id: "acceptance-of-terms",
          heading: "22. अटींची स्वीकृती",
          body: [
            "• बुकिंग पुढे नेऊन, पेमेंट करून किंवा वाहनाचा ताबा घेऊन, ग्राहक पुष्टी करतो की त्यांनी या अटी व शर्ती तसेच Zippy Car Rental ने कळवलेल्या विशिष्ट बुकिंग अटी वाचल्या, समजून घेतल्या आणि मान्य केल्या आहेत.",
          ],
        },
      ],
    },
  },
};
