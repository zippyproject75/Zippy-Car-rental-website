import type { Localized } from "@/types/content";

/**
 * Editorial guides. Every fact stated here must be verifiable against
 * `src/data/legal/terms-and-conditions.ts`, `src/data/site.ts`, or the live
 * fleet in `src/data/cars.ts`. Prices are never stated — rates are confirmed
 * per enquiry by Zippy Car Rental.
 */

export type GuideBlock =
  | { type: "paragraph"; text: Localized<string> }
  | { type: "list"; items: Localized<string[]> };

export type GuideSection = {
  heading: Localized<string>;
  blocks: GuideBlock[];
};

export type GuideFaq = {
  question: Localized<string>;
  answer: Localized<string>;
};

export type Guide = {
  slug: string;
  /** Only approved guides are indexable and listed publicly. */
  status: "approved" | "draft";
  /** Primary English search keywords this guide supports (research, not metrics). */
  targetKeywords: string[];
  publishedDate: string;
  updatedDate: string;
  content: {
    title: Localized<string>;
    /** Meta description per locale. */
    description: Localized<string>;
    intro: Localized<string>;
    sections: GuideSection[];
    faqs: GuideFaq[];
  };
};

export const guides: readonly Guide[] = [
  {
    slug: "self-drive-car-rental-pune-guide",
    status: "approved",
    targetKeywords: [
      "self drive car rental in pune",
      "self drive cars in pune",
      "how to rent a self drive car in pune",
      "car rental pune guide",
    ],
    publishedDate: "2026-12-15",
    updatedDate: "2026-12-15",
    content: {
      title: {
        en: "Self-Drive Car Rental in Pune: The Complete Guide",
        hi: "पुणे में सेल्फ-ड्राइव कार रेंटल: संपूर्ण गाइड",
        mr: "पुण्यात सेल्फ-ड्राइव्ह कार भाडे: संपूर्ण मार्गदर्शक",
      },
      description: {
        en: "Everything you need to know about renting a self-drive car in Pune with Zippy Car Rental — how enquiries work, documents required, deposit, kilometre allowance and popular road trips.",
        hi: "Zippy Car Rental के साथ पुणे में सेल्फ-ड्राइव कार किराए पर लेने के बारे में सब कुछ — पूछताछ कैसे काम करती है, ज़रूरी दस्तावेज़, जमा राशि, किलोमीटर भत्ता और लोकप्रिय रोड ट्रिप।",
        mr: "Zippy Car Rentalसोबत पुण्यात सेल्फ-ड्राइव्ह कार भाड्याने घेण्याबद्दल सर्व काही — चौकशी कशी होते, लागणारी कागदपत्रे, डिपॉझिट, किमी भत्ता आणि लोकप्रिय रोडट्रिप.",
      },
      intro: {
        en: "Self-drive car rental means you pick up a car from Zippy Car Rental, drive it yourself, and return it at the agreed time. There is no driver and no chauffeur — you decide the route, the music and the stops. This guide explains how the process works at Zippy, what it costs, what documents you need, and which of our cars fits which kind of trip.",
        hi: "सेल्फ-ड्राइव कार रेंटल का मतलब है कि आप Zippy Car Rental से कार लेकर खुद चलाते हैं और तय समय पर वापस करते हैं। कोई ड्राइवर या चौफ़र नहीं — रास्ता, संगीत और रुकावटें आप तय करते हैं। यह गाइड बताती है कि Zippy पर प्रक्रिया कैसे काम करती है, लागत क्या है, कौन से दस्तावेज़ चाहिए और कौन सी कार किस तरह की यात्रा के लिए सही है।",
        mr: "सेल्फ-ड्राइव्ह कार भाडे म्हणजे तुम्ही Zippy Car Rentalकडून कार घेता, स्वतः चालवता आणि ठरलेल्या वेळी परत करता. ड्रायव्हर किंवा चोफर नाही — मार्ग, संगीत आणि थांबे तुम्ही ठरवता. हा मार्गदर्शक स्पष्ट करतो की Zippy वर प्रक्रिया कशी चालते, खर्च किती आहे, कोणती कागदपत्रे लागतात आणि आमच्या पैकी कोणती कार कोणत्या प्रवासासाठी योग्य आहे.",
      },
      sections: [
        {
          heading: {
            en: "How self-drive rental works at Zippy",
            hi: "Zippy पर सेल्फ-ड्राइव रेंटल कैसे काम करता है",
            mr: "Zippy वर सेल्फ-ड्राइव्ह भाडे कसे चालते",
          },
          blocks: [
            {
              type: "paragraph",
              text: {
                en: "Zippy Car Rental is a self-drive service based in Pune. You browse the fleet, choose a car, pick a pickup branch and your dates, then send an enquiry. Zippy confirms availability and the final price directly with you — usually on WhatsApp or a call — before any vehicle is reserved.",
                hi: "Zippy Car Rental पुणे स्थित एक सेल्फ-ड्राइव सेवा है। आप बेड़े को देखकर कार चुनते हैं, पिकअप शाखा और तारीखें तय करते हैं, फिर पूछताछ भेजते हैं। Zippy सीधे आपसे — आमतौर पर WhatsApp या फ़ोन पर — उपलब्धता और अंतिम कीमत की पुष्टि करता है, तभी कोई वाहन आरक्षित होता है।",
                mr: "Zippy Car Rental ही पुणे येथील सेल्फ-ड्राइव्ह सेवा आहे. तुम्ही ताफा पाहता, कार निवडता, पिकअप शाखा आणि तारखा ठरवता, मग चौकशी पाठवता. Zippy थेट तुमच्याशी — सहसा WhatsApp किंवा फोनवर — उपलब्धता आणि अंतिम किंमत निश्चित करते, त्यानंतरच कोणतीही गाडी राखीव होते.",
              },
            },
            {
              type: "list",
              items: {
                en: [
                  "Step 1 — Browse the fleet and pick a car that fits your trip.",
                  "Step 2 — Choose a pickup location (Khadi Machine Chowk, Ganga Dham or Undri) or doorstep delivery in Pune.",
                  "Step 3 — Select pickup and return dates and times.",
                  "Step 4 — Send the enquiry via WhatsApp or the booking form.",
                  "Step 5 — Zippy confirms the car, price and terms; full payment is made at pickup.",
                ],
                hi: [
                  "चरण 1 — बेड़ा देखें और अपनी यात्रा के लिए सही कार चुनें।",
                  "चरण 2 — पिकअप स्थान (खादी मशीन चौक, गंगा धाम या उंड्री) या पुणे में डोरस्टेप डिलीवरी चुनें।",
                  "चरण 3 — पिकअप और वापसी की तारीख व समय चुनें।",
                  "चरण 4 — WhatsApp या बुकिंग फ़ॉर्म से पूछताछ भेजें।",
                  "चरण 5 — Zippy कार, कीमत और शर्तों की पुष्टि करता है; पूरी भुगतान पिकअप पर होती है।",
                ],
                mr: [
                  "पायरी 1 — ताफा पहा आणि तुमच्या प्रवासासाठी योग्य गाडी निवडा.",
                  "पायरी 2 — पिकअप ठिकाण (खादी मशीन चौक, गंगा धाम किंवा उंड्री) किंवा पुण्यात डोरस्टेप डिलिव्हरी निवडा.",
                  "पायरी 3 — पिकअप आणि परतीची तारीख व वेळ निवडा.",
                  "पायरी 4 — WhatsApp किंवा बुकिंग फॉर्मद्वारे चौकशी पाठवा.",
                  "पायरी 5 — Zippy गाडी, किंमत आणि अटी निश्चित करते; संपूर्ण पैसे पिकअपवेळी दिले जातात.",
                ],
              },
            },
          ],
        },
        {
          heading: {
            en: "Which Zippy car should you choose?",
            hi: "आपको कौन सी Zippy कार चुननी चाहिए?",
            mr: "तुम्ही कोणती Zippy गाडी निवडावी?",
          },
          blocks: [
            {
              type: "paragraph",
              text: {
                en: "Zippy's fleet is five Maruti Suzuki vehicles. All are manual transmission; the Fronx, Baleno, Ertiga and XL6 run on petrol-CNG and the Brezza is diesel.",
                hi: "Zippy का बेड़ा पाँच Maruti Suzuki वाहनों का है। सभी मैनुअल ट्रांसमिशन हैं; Fronx, Baleno, Ertiga और XL6 पेट्रोल-CNG पर चलते हैं और Brezza डीज़ल है।",
                mr: "Zippy चा ताफा पाच Maruti Suzuki वाहनांचा आहे. सर्व मॅन्युअल ट्रान्समिशन आहेत; Fronx, Baleno, Ertiga आणि XL6 पेट्रोल-CNG वर चालतात आणि Brezza डिझेल आहे.",
              },
            },
            {
              type: "list",
              items: {
                en: [
                  "Compact SUV — Maruti Suzuki Fronx or Brezza: good for city driving, Pune–Lonavala–Mahabaleshwar routes and small families. Brezza's diesel engine suits longer highway runs.",
                  "Hatchback — Maruti Suzuki Baleno: the most economical city option for solo trips, airport runs and short getaways.",
                  "7-seater MPV — Maruti Suzuki Ertiga or XL6: for families and groups; two Ertiga/XL6 units are available as Vehicle 1 and Vehicle 2.",
                ],
                hi: [
                  "कॉम्पैक्ट SUV — Maruti Suzuki Fronx या Brezza: शहरी ड्राइविंग, पुणे–लोनावला–महाबलेश्वर रूट और छोटे परिवारों के लिए अच्छा। Brezza का डीज़ल इंजन लंबे हाईवे ट्रिप के लिए उपयुक्त है।",
                  "हैचबैक — Maruti Suzuki Baleno: सोलो यात्रा, एयरपोर्ट और छोटी ट्रिप के लिए सबसे किफायती शहरी विकल्प।",
                  "7-सीटर MPV — Maruti Suzuki Ertiga या XL6: परिवारों और समूहों के लिए; Ertiga/XL6 की दो इकाइयाँ Vehicle 1 और Vehicle 2 के रूप में उपलब्ध हैं।",
                ],
                mr: [
                  "कॉम्पॅक्ट SUV — Maruti Suzuki Fronx किंवा Brezza: शहरी ड्रायव्हिंग, पुणे–लोणावळा–महाबलेश्वर मार्ग आणि लहान कुटुंबांसाठी चांगले. Brezza चे डिझेल इंजिन लांब हायवे प्रवासासाठी योग्य आहे.",
                  "हॅचबॅक — Maruti Suzuki Baleno: एकट्या प्रवास, विमानतळ आणि छोट्या सहलींसाठी सर्वात किफायतशीर शहरी पर्याय.",
                  "7-सीटर MPV — Maruti Suzuki Ertiga किंवा XL6: कुटुंबे आणि गटांसाठी; Ertiga/XL6 चे दोन घटक Vehicle 1 आणि Vehicle 2 म्हणून उपलब्ध आहेत.",
                ],
              },
            },
          ],
        },
        {
          heading: {
            en: "Documents and eligibility",
            hi: "दस्तावेज़ और पात्रता",
            mr: "कागदपत्रे आणि पात्रता",
          },
          blocks: [
            {
              type: "paragraph",
              text: {
                en: "You must be at least 21 years old and hold a valid driving licence. At pickup, carry your driving licence plus identity/KYC documents — typically Aadhaar and an address proof such as an electricity bill or rent agreement. A refundable security deposit of ₹10,000 is required, or a two-wheeler deposit arrangement as specified by Zippy.",
                hi: "आपकी उम्र कम से कम 21 वर्ष होनी चाहिए और आपके पास वैध ड्राइविंग लाइसेंस होना चाहिए। पिकअप पर ड्राइविंग लाइसेंस के साथ पहचान/KYC दस्तावेज़ — आमतौर पर आधार और बिजली बिल या रेंट एग्रीमेंट जैसा पता प्रमाण — साथ रखें। Zippy द्वारा निर्धारित refundable ₹10,000 की जमा राशि आवश्यक है, या दोपहिया जमा व्यवस्था।",
                mr: "तुमचे वय किमान 21 वर्ष असावे आणि तुमच्याकडे वैध ड्रायव्हिंग लायसन्स असावे. पिकअपवेळी ड्रायव्हिंग लायसन्ससोबत ओळख/KYC कागदपत्रे — सहसा आधार आणि वीज बिल किंवा भाडे कराराप्रमाणे पत्ता पुरावा — सोबत ठेवा. Zippy ने ठरवल्याप्रमाणे ₹10,000 परत करण्यायोग्य डिपॉझिट आवश्यक आहे, किंवा दुचाकी डिपॉझिट व्यवस्था.",
              },
            },
            {
              type: "paragraph",
              text: {
                en: "Full details are in our Terms and Conditions and the documents guide. When in doubt, ask on WhatsApp before your trip — Zippy confirms the exact list for your booking.",
                hi: "पूरी जानकारी हमारी Terms and Conditions और दस्तावेज़ गाइड में है। संदेह हो तो यात्रा से पहले WhatsApp पर पूछें — Zippy आपकी बुकिंग के लिए सही सूची की पुष्टि करता है।",
                mr: "संपूर्ण माहिती आमच्या Terms and Conditions आणि कागदपत्रे मार्गदर्शकात आहे. शंका असल्यास प्रवासापूर्वी WhatsApp वर विचारा — Zippy तुमच्या बुकिंगसाठी अचूक यादी निश्चित करते.",
              },
            },
          ],
        },
        {
          heading: {
            en: "What does it cost?",
            hi: "लागत कितनी है?",
            mr: "खर्च किती आहे?",
          },
          blocks: [
            {
              type: "paragraph",
              text: {
                en: "Rates depend on the car, duration and your dates, and Zippy confirms the final price with every enquiry — the website never shows an unapproved price. The rental includes a daily kilometre allowance of 300 km; additional kilometres are charged at ₹10 per km. Fuel must be returned at the same level it was received. Full payment is due at pickup.",
                hi: "दरें कार, अवधि और आपकी तारीखों पर निर्भर करती हैं, और Zippy हर पूछताछ के साथ अंतिम कीमत की पुष्टि करता है — वेबसाइट कभी अनमंज़ूर कीमत नहीं दिखाती। किराये में 300 किमी प्रतिदिन की दूरी भत्ता शामिल है; अतिरिक्त किलोमीटर ₹10 प्रति किमी पर charged होते हैं। ईंधन उसी स्तर पर वापस करना होगा जिस पर मिला था। पूरी भुगतान पिकअप पर देय है।",
                mr: "दर गाडी, कालावधी आणि तुमच्या तारखांवर अवलंबून असतात, आणि Zippy प्रत्येक चौकशीसोबत अंतिम किंमत निश्चित करते — वेबसाइट कधीही मंजूर न झालेला दर दाखवत नाही. भाड्यात 300 किमी दररोजचा किमी भत्ता समाविष्ट आहे; अतिरिक्त किलोमीटर ₹10 प्रति किमी शुल्क आकारले जाते. इंधन ज्या पातळीवर मिळाले होते त्याच पातळीवर परत करावे लागते. संपूर्ण पैसे पिकअपवेळी देय असतात.",
              },
            },
            {
              type: "paragraph",
              text: {
                en: "You can estimate your cost on the calculator page, but treat it as an estimate only — Zippy's confirmation is the final word.",
                hi: "आप कैलकुलेटर पेज पर अपनी लागत का अनुमान लगा सकते हैं, लेकिन इसे केवल अनुमान मानें — Zippy की पुष्टि ही अंतिम अधिकार है।",
                mr: "तुम्ही कॅल्क्युलेटर पेजवर तुमचा खर्च अंदाजू शकता, पण तो फक्त अंदाज माना — Zippy ची पुष्टीच अंतिम मानली जाते.",
              },
            },
          ],
        },
        {
          heading: {
            en: "Popular road trips from Pune",
            hi: "पुणे से लोकप्रिय रोड ट्रिप",
            mr: "पुण्याहून लोकप्रिय रोडट्रिप",
          },
          blocks: [
            {
              type: "paragraph",
              text: {
                en: "Pune is one of Maharashtra's best self-drive bases. Approximate distances: Lonavala about 65 km, Mahabaleshwar about 120 km, Lavasa about 165 km and Alibaug about 150 km via the expressway. All are comfortably inside a 300 km daily allowance, so a single-day or weekend rental works well — confirm the route with Zippy when you enquire.",
                hi: "पुणे Maharashtra की सबसे अच्छी सेल्फ-ड्राइव शुरुआतों में से एक है। अनुमानित दूरियां: लोणावला लगभग 65 किमी, महाबलेश्वर लगभग 120 किमी, लावासा लगभग 165 किमी और अलिबाग एक्सप्रेसवे से लगभग 150 किमी। ये सभी 300 किमी दैनिक भत्ते के भीतर हैं, इसलिए एक-दिवसीय या वीकेंड रेंटल ठीक रहता है — पूछताछ के समय Zippy से रूट की पुष्टि करें।",
                mr: "पुणे हे महाराष्ट्रातील सर्वोत्तम सेल्फ-ड्राइव्ह ठिकाणांपैकी एक आहे. अंदाजे अंतर: लोणावळा सुमारे 65 किमी, महाबलेश्वर सुमारे 120 किमी, लावासा सुमारे 165 किमी आणि अलिबागला एक्सप्रेसव मार्गे सुमारे 150 किमी. हे सर्व 300 किमी दैनंदिन भत्त्याच्या आत येतात, म्हणून एका दिवसाची किंवा वीकेंड भाडे उपयुक्त ठरते — चौकशीवेळी Zippy शी मार्ग निश्चित करा.",
              },
            },
          ],
        },
      ],
      faqs: [
        {
          question: {
            en: "How much does self-drive car rental cost in Pune?",
            hi: "पुणे में सेल्फ-ड्राइव कार रेंटल की लागत कितनी है?",
            mr: "पुण्यात सेल्फ-ड्राइव्ह कार भाड्याची किंमत किती आहे?",
          },
          answer: {
            en: "The price depends on the car and your rental duration. Zippy confirms the exact rate for your dates when it replies to your enquiry. The website calculator gives an estimate only.",
            hi: "कीमत कार और आपकी किराये की अवधि पर निर्भर करती है। Zippy आपकी पूछताछ का जवाब देते समय आपकी तारीखों के लिए सही दर की पुष्टि करता है। वेबसाइट कैलकुलेटर केवल अनुमान देता है।",
            mr: "किंमत गाडी आणि तुमच्या भाडे कालावधीवर अवलंबून असते. Zippy तुमच्या चौकशीला उत्तर देताना तुमच्या तारखांसाठी अचूक दर निश्चित करते. वेबसाइट कॅल्क्युलेटर फक्त अंदाज देते.",
          },
        },
        {
          question: {
            en: "Can I rent a car for just one day or a weekend?",
            hi: "क्या मैं कार सिर्फ एक दिन या वीकेंड के लिए किराए पर ले सकता हूँ?",
            mr: "मी फक्त एका दिवसासाठी किंवा वीकेंडसाठी गाडी भाड्याने घेऊ शकतो का?",
          },
          answer: {
            en: "Yes. You choose your pickup and return date and time in the enquiry, and Zippy confirms availability for short rentals just like longer ones.",
            hi: "हां। आप पूछताछ में पिकअप और वापसी की तारीख व समय चुनते हैं, और Zippy छोटी अवधि के लिए भी लंबी अवधि की तरह उपलब्धता की पुष्टि करता है।",
            mr: "हो. तुम्ही चौकशीत पिकअप आणि परतीची तारीख व वेळ निवडता, आणि Zippy लहान कालावधीसाठीही लांब कालावधीप्रमाणेच उपलब्धता निश्चित करते.",
          },
        },
        {
          question: {
            en: "Is a security deposit required?",
            hi: "क्या सुरक्षा जमा राशि (डिपॉज़िट) आवश्यक है?",
            mr: "सुरक्षा डिपॉझिट आवश्यक आहे का?",
          },
          answer: {
            en: "Yes — a refundable deposit of ₹10,000 is required at pickup, or a two-wheeler deposit arrangement as specified by Zippy Car Rental.",
            hi: "हां — पिकअप पर ₹10,000 की refundable जमा राशि आवश्यक है, या Zippy Car Rental द्वारा निर्धारित दोपहिया जमा व्यवस्था।",
            mr: "हो — पिकअपवेळी ₹10,000 परत करण्यायोग्य डिपॉझिट आवश्यक आहे, किंवा Zippy Car Rental ने ठरवल्याप्रमाणे दुचाकी डिपॉझिट व्यवस्था.",
          },
        },
        {
          question: {
            en: "Can I travel outside Pune with the rental car?",
            hi: "क्या मैं किराये की कार से पुणे के बाहर यात्रा कर सकता हूँ?",
            mr: "मी भाड्याच्या गाडीसह पुण्याबाहेर प्रवास करू शकतो का?",
          },
          answer: {
            en: "Trips to nearby destinations like Lonavala, Mahabaleshwar and Lavasa are common. Tell Zippy your planned route in the enquiry so the kilometre allowance and any conditions are confirmed up front.",
            hi: "लोणावला, महाबलेश्वर और लावासा जैसे पास के गंतव्यों की यात्राएं आम हैं। पूछताछ में Zippy को अपनी योजना बताएं ताकि किलोमीटर भत्ता और शर्तें पहले से तय हों।",
            mr: "लोणावळा, महाबलेश्वर आणि लावासा सारख्या जवळच्या ठिकाणांचा प्रवास सामान्य आहे. चौकशीत Zippy ला तुमचा नियोजित मार्ग सांगा म्हणजे किमी भत्ता आणि अटी आधीच निश्चित होतील.",
          },
        },
      ],
    },
  },
  {
    slug: "documents-required-self-drive-car-rental",
    status: "approved",
    targetKeywords: [
      "documents required for self drive car rental",
      "self drive car rental documents pune",
      "car rental eligibility india",
      "driving licence car rental pune",
    ],
    publishedDate: "2026-12-15",
    updatedDate: "2026-12-15",
    content: {
      title: {
        en: "Documents & Eligibility for Self-Drive Car Rental in India",
        hi: "सेल्फ-ड्राइव कार रेंटल के लिए ज़रूरी दस्तावेज़ और पात्रता",
        mr: "सेल्फ-ड्राइव्ह कार भाड्यासाठी लागणारी कागदपत्रे आणि पात्रता",
      },
      description: {
        en: "What you need to rent a self-drive car from Zippy Car Rental in Pune — age and licence rules, KYC documents, the ₹10,000 refundable deposit and what to carry at pickup.",
        hi: "Zippy Car Rental से पुणे में सेल्फ-ड्राइव कार किराए पर लेने के लिए क्या चाहिए — उम्र और लाइसेंस नियम, KYC दस्तावेज़, ₹10,000 refundable डिपॉज़िट और पिकअप पर क्या लाएं।",
        mr: "Zippy Car Rentalकडून पुण्यात सेल्फ-ड्राइव्ह गाडी भाड्याने घेण्यासाठी काय लागते — वय व लायसन्स नियम, KYC कागदपत्रे, ₹10,000 परत करण्यायोग्य डिपॉझिट आणि पिकअपवेळी काय घ्यावे.",
      },
      intro: {
        en: "Before you can drive off in a Zippy car, you need to meet the eligibility rules and carry the right documents to pickup. This guide lists exactly what Zippy Car Rental requires, based on our published terms — nothing more, nothing invented.",
        hi: "Zippy की कार लेकर निकलने से पहले आपको पात्रता नियम पूरे करने और पिकअप पर सही दस्तावेज़ लाने होंगे। यह गाइड बताती है कि Zippy Car Rental को ठीक क्या चाहिए — हमारी प्रकाशित शर्तों के आधार पर, न अधिक न कम।",
        mr: "Zippy ची गाडी घेऊन निघण्यापूर्वी तुम्हाला पात्रता नियम पूर्ण करावे लागतात आणि पिकअपवेळी योग्य कागदपत्रे आणावीत लागतात. हा मार्गदर्शक स्पष्ट करतो की Zippy Car Rental ला नेमके काय हवे — आमच्या प्रकाशित अटींवर आधारित, न जास्त न कमी.",
      },
      sections: [
        {
          heading: {
            en: "Eligibility: age and driving licence",
            hi: "पात्रता: उम्र और ड्राइविंग लाइसेंस",
            mr: "पात्रता: वय आणि ड्रायव्हिंग लायसन्स",
          },
          blocks: [
            {
              type: "list",
              items: {
                en: [
                  "Minimum age: 21 years.",
                  "A valid driving licence is mandatory.",
                  "Only drivers named in the booking agreement may drive the vehicle.",
                ],
                hi: [
                  "न्यूनतम उम्र: 21 वर्ष।",
                  "वैध ड्राइविंग लाइसेंस अनिवार्य है।",
                  "केवल बुकिंग करार में नामित ड्राइवर ही गाड़ी चला सकते हैं।",
                ],
                mr: [
                  "किमान वय: 21 वर्ष.",
                  "वैध ड्रायव्हिंग लायसन्स आवश्यक आहे.",
                  "केवळ बुकिंग करारात नाव असलेले ड्रायव्हरच गाडी चालवू शकतात.",
                ],
              },
            },
          ],
        },
        {
          heading: {
            en: "Documents to carry at pickup",
            hi: "पिकअप पर लाने वाले दस्तावेज़",
            mr: "पिकअपवेळी आणायची कागदपत्रे",
          },
          blocks: [
            {
              type: "paragraph",
              text: {
                en: "Zippy's terms list the following documents that may be requested. Carry originals — photocopies may not be accepted.",
                hi: "Zippy की शर्तों में निम्नलिखित दस्तावेज़ों का उल्लेख है जो माँगे जा सकते हैं। मूल दस्तावेज़ साथ रखें — फोटोकॉपी स्वीकार नहीं हो सकती।",
                mr: "Zippy च्या अटींमध्ये खालील कागदपत्रांचा उल्लेख आहे जी मागितली जाऊ शकतात. मूळ कागदपत्रे आणा — फोटोकॉपी स्वीकारल्या जाऊ शकत नाहीत.",
              },
            },
            {
              type: "list",
              items: {
                en: [
                  "Driving licence",
                  "Aadhaar card",
                  "Address proof such as an electricity bill or rent agreement (where applicable)",
                  "A family or relative contact number",
                  "Original registration certificate of a vehicle, only if you use the two-wheeler deposit option",
                ],
                hi: [
                  "ड्राइविंग लाइसेंस",
                  "आधार कार्ड",
                  "बिजली बिल या रेंट एग्रीमेंट जैसा पता प्रमाण (जहाँ लागू हो)",
                  "परिवार या रिश्तेदार का संपर्क नंबर",
                  "वाहन का मूल रजिस्ट्रेशन सर्टिफिकेट — केवल यदि आप दोपहिया जमा विकल्प चुनते हैं",
                ],
                mr: [
                  "ड्रायव्हिंग लायसन्स",
                  "आधार कार्ड",
                  "वीज बिल किंवा भाडे कराराप्रमाणे पत्ता पुरावा (लागू असल्यास)",
                  "कौटुंबिक किंवा नातेवाईक संपर्क क्रमांक",
                  "वाहनाचे मूळ नोंदणी प्रमाणपत्र — फक्त तुम्ही दुचाकी डिपॉझिट पर्याय निवडल्यास",
                ],
              },
            },
          ],
        },
        {
          heading: {
            en: "Security deposit explained",
            hi: "सुरक्षा जमा राशि (डिपॉज़िट) समझें",
            mr: "सुरक्षा डिपॉझिट समजून घ्या",
          },
          blocks: [
            {
              type: "paragraph",
              text: {
                en: "A refundable security deposit of ₹10,000 is collected at pickup. If you prefer, Zippy also offers a two-wheeler deposit arrangement — you leave the original registration certificate of your own vehicle instead. The deposit is returned after the vehicle is inspected on return; deductions, if any, follow the damage terms in our Terms and Conditions.",
                hi: "पिकअप पर ₹10,000 की refundable सुरक्षा जमा राशि ली जाती है। यदि आप चाहें तो Zippy दोपहिया जमा व्यवस्था भी देता है — आप अपने वाहन का मूल रजिस्ट्रेशन सर्टिफिकेट देते हैं। वाहन की वापसी पर निरीक्षण के बाद डिपॉज़िट वापस होती है; यदि कोई कटौती होती है तो वह हमारी Terms and Conditions की क्षति शर्तों के अनुसार होती है।",
                mr: "पिकअपवेळी ₹10,000 परत करण्यायोग्य सुरक्षा डिपॉझिट घेतले जाते. तुम्हाला आवडत असल्यास Zippy दुचाकी डिपॉझिट व्यवस्था देखील देते — तुम्ही तुमच्या वाहनाचे मूळ नोंदणी प्रमाणपत्र देता. परतीवेळी वाहनाची तपासणी झाल्यानंतर डिपॉझिट परत केला जातो; कोणताही कपात असल्यास तो आमच्या Terms and Conditions च्या नुकसानाच्या अटींनुसार होतो.",
              },
            },
          ],
        },
        {
          heading: {
            en: "At pickup and return",
            hi: "पिकअप और वापसी पर",
            mr: "पिकअप आणि परतीवेळी",
          },
          blocks: [
            {
              type: "list",
              items: {
                en: [
                  "Inspect the vehicle and report any existing damage before you start — photos or videos may be used to document condition.",
                  "Note the fuel level and odometer reading at pickup.",
                  "Return the vehicle at the agreed time with the same fuel level; late returns attract ₹150 per hour up to five hours, then a full day's charge.",
                  "You are responsible for traffic fines, challans and tolls during the rental.",
                ],
                hi: [
                  "शुरू करने से पहले वाहन का निरीक्षण करें और मौजूदा क्षति रिपोर्ट करें — स्थिति दर्ज करने के लिए फोटो या वीडियो उपयोग हो सकते हैं।",
                  "पिकअप पर ईंधन स्तर और ओडोमीटर रीडिंग नोट करें।",
                  "सहमत समय पर उसी ईंधन स्तर के साथ वाहन वापस करें; देरी पर पाँच घंटे तक ₹150 प्रति घंटा और उसके बाद पूरे दिन का शुल्क लगता है।",
                  "किराये की अवधि के दौरान ट्रैफ़िक चालान और टोल की जिम्मेदारी आपकी है।",
                ],
                mr: [
                  "सुरू करण्यापूर्वी वाहनाची तपासणी करा आणि विद्यमान नुकसान नोंदवा — स्थिती नोंदवण्यासाठी फोटो किंवा व्हिडिओ वापरले जाऊ शकतात.",
                  "पिकअपवेळी इंधन पातळी आणि ओडोमीटर रीडिंग नोंदवा.",
                  "ठरलेल्या वेळी त्याच इंधन पातळीसोबत वाहन परत करा; उशीर केल्यास पाच तासांपर्यंत ₹150 प्रति तास आणि त्यानंतर एका दिवसाचे शुल्क लागू होते.",
                  "भाडे कालावधीत ट्रॅफिक दंड, चलन आणि टोलची जबाबदारी तुमची आहे.",
                ],
              },
            },
          ],
        },
      ],
      faqs: [
        {
          question: {
            en: "What is the minimum age to rent a self-drive car?",
            hi: "सेल्फ-ड्राइव कार किराए पर लेने की न्यूनतम उम्र क्या है?",
            mr: "सेल्फ-ड्राइव्ह गाडी भाड्याने घेण्याचे किमान वय किती आहे?",
          },
          answer: {
            en: "You must be at least 21 years old and hold a valid driving licence.",
            hi: "आपकी उम्र कम से कम 21 वर्ष होनी चाहिए और आपके पास वैध ड्राइविंग लाइसेंस होना चाहिए।",
            mr: "तुमचे वय किमान 21 वर्ष असावे आणि तुमच्याकडे वैध ड्रायव्हिंग लायसन्स असावे.",
          },
        },
        {
          question: {
            en: "Is a security deposit refundable?",
            hi: "क्या सुरक्षा जमा राशि वापस मिलती है?",
            mr: "सुरक्षा डिपॉझिट परत मिळतो का?",
          },
          answer: {
            en: "Yes. The ₹10,000 deposit (or the two-wheeler arrangement) is refundable and is settled after the vehicle inspection on return, subject to the damage terms.",
            hi: "हां। ₹10,000 डिपॉझिट (या दोपहिया व्यवस्था) refundable है और वापसी पर वाहन निरीक्षण के बाद क्षति शर्तों के अधीन निपटाया जाती है।",
            mr: "हो. ₹10,000 डिपॉझिट (किंवा दुचाकी व्यवस्था) परत करण्यायोग्य आहे आणि परतीवेळी वाहन तपासणीनंतर नुकसानाच्या अटींअंतर्गत निकाली काढले जाते.",
          },
        },
        {
          question: {
            en: "Can someone else drive the car if I am the renter?",
            hi: "क्या मैं रेंटर होते हुए कोई और गाड़ी चला सकता है?",
            mr: "मी भाडेकरू असताना दुसरा कोणी गाडी चालवू शकतो का?",
          },
          answer: {
            en: "Only drivers named in the booking agreement may operate the vehicle. Unauthorized drivers are prohibited.",
            hi: "केवल बुकिंग करार में नामित ड्राइवर ही वाहन चला सकते हैं। अनधिकृत ड्राइवर वर्जित हैं।",
            mr: "केवळ बुकिंग करारात नाव असलेले ड्रायव्हरच वाहन चालवू शकतात. अनधिकृत ड्रायव्हरना मनाई आहे.",
          },
        },
      ],
    },
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug && g.status === "approved");
}

export function getApprovedGuides(): Guide[] {
  return guides.filter((g) => g.status === "approved");
}
