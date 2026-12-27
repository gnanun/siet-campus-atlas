import {dict} from './strings.mjs'
import {hindi} from './locale.mjs'

const interfaceRows=`
Language|ಭಾಷೆ|भाषा
Interface|ಪರದೆ ವಿನ್ಯಾಸ|इंटरफ़ेस
Map colours|ನಕ್ಷೆಯ ಬಣ್ಣಗಳು|नक्शे के रंग
Reduce small GPS jumps|ಸಣ್ಣ ಜಿಪಿಎಸ್ ಜಿಗಿತ ಕಡಿಮೆ ಮಾಡಿ|GPS में हल्के बदलाव घटाएँ
Vibrate before turns|ತಿರುವಿಗೆ ಮುನ್ನ ಕಂಪನ|मोड़ से पहले कंपन
Name landmarks at turns|ತಿರುವಿನಲ್ಲಿ ಸ್ಥಳಗಳ ಹೆಸರು|मोड़ पर पहचान के स्थान
Battery saver · lower rendering and next GPS request precision|ಬ್ಯಾಟರಿ ಉಳಿತಾಯ · ದೃಶ್ಯ ವೇಗ ಮತ್ತು ಮುಂದಿನ ಜಿಪಿಎಸ್ ನಿಖರತೆ ಕಡಿಮೆ|बैटरी बचत · दृश्य गति और अगले GPS अनुरोध की सटीकता कम
Apply settings|ಆಯ್ಕೆಗಳನ್ನು ಅನ್ವಯಿಸಿ|सेटिंग लागू करें
Online layers|ಆನ್‌ಲೈನ್ ಪದರಗಳು|ऑनलाइन परतें
Only campus coordinates are requested. These services need internet access.|ಕ್ಯಾಂಪಸ್ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಮಾತ್ರ ಬಳಸುತ್ತೇವೆ. ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯ.|केवल परिसर के निर्देशांक भेजे जाते हैं। इंटरनेट आवश्यक है।
Hide satellite|ಉಪಗ್ರಹ ಚಿತ್ರ ಮರೆಮಾಡಿ|उपग्रह दृश्य छिपाएँ
Satellite · Esri|ಉಪಗ್ರಹ · Esri|उपग्रह · Esri
Load campus weather|ಪರಿಸರದ ಹವಾಮಾನ ನೋಡಿ|परिसर का मौसम देखें
Clear effects|ಪರಿಣಾಮ ತೆಗೆದುಹಾಕಿ|प्रभाव हटाएँ
Saved|ಉಳಿಸಲಾಗಿದೆ|सहेजा गया
Save|ಉಳಿಸಿ|सहेजें
Weather unavailable|ಹವಾಮಾನ ಲಭ್ಯವಿಲ್ಲ|मौसम उपलब्ध नहीं
Missing weather data|ಹವಾಮಾನ ಮಾಹಿತಿ ಇಲ್ಲ|मौसम का डेटा नहीं मिला
Weather effects off|ಹವಾಮಾನ ಪರಿಣಾಮ ನಿಂತಿದೆ|मौसम के प्रभाव बंद
Copied|ನಕಲಿಸಲಾಗಿದೆ|कॉपी हुआ
Directions|ದಿಕ್ಕುಗಳು|दिशाएँ
Start here|ಇಲ್ಲಿ ಪ್ರಾರಂಭಿಸಿ|यहाँ से शुरू करें
Floors|ಮಹಡಿಗಳು|मंज़िलें
Favourites|ಮೆಚ್ಚಿನವು|पसंदीदा
Recent|ಇತ್ತೀಚಿನವು|हाल के स्थान
Clear history|ಇತಿಹಾಸ ಅಳಿಸಿ|इतिहास मिटाएँ
Check entry restrictions before visiting.|ಭೇಟಿಗೂ ಮುನ್ನ ಪ್ರವೇಶ ನಿರ್ಬಂಧ ಪರಿಶೀಲಿಸಿ.|जाने से पहले प्रवेश की पाबंदियाँ जाँचें।
My GPS|ನನ್ನ ಜಿಪಿಎಸ್|मेरा GPS
Near|ಹತ್ತಿರ|आसपास
Find a place or ask “Where is the canteen?”|ಸ್ಥಳ ಹುಡುಕಿ ಅಥವಾ “ಕ್ಯಾಂಟೀನ್ ಎಲ್ಲಿದೆ?” ಎಂದು ಕೇಳಿ|स्थान खोजें या पूछें “कैंटीन कहाँ है?”
Voice search|ಧ್ವನಿ ಹುಡುಕಾಟ|आवाज़ से खोजें
Find|ಹುಡುಕಿ|खोजें
Answers use the campus directory. Your browser may send speech to its voice service.|ಉತ್ತರಗಳು ಸ್ಥಳ ಪಟ್ಟಿಯನ್ನು ಬಳಸುತ್ತವೆ. ಬ್ರೌಸರ್ ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಸೇವೆಗೆ ಕಳುಹಿಸಬಹುದು.|जवाब परिसर सूची से मिलते हैं। ब्राउज़र आवाज़ अपनी सेवा को भेज सकता है।
Try a campus name, hostel, parking, sport or hospital.|ಹಾಸ್ಟೆಲ್, ಪಾರ್ಕಿಂಗ್, ಕ್ರೀಡೆ ಅಥವಾ ಆಸ್ಪತ್ರೆ ಹುಡುಕಿ.|छात्रावास, पार्किंग, खेल या अस्पताल खोजें।
Listening…|ಕೇಳುತ್ತಿದ್ದೇನೆ…|सुन रहे हैं…
No route|ಮಾರ್ಗವಿಲ್ಲ|कोई रास्ता नहीं
Next stop|ಮುಂದಿನ ನಿಲುಗಡೆ|अगला पड़ाव
Add stop|ನಿಲುಗಡೆ ಸೇರಿಸಿ|पड़ाव जोड़ें
Clear|ತೆರವುಗೊಳಿಸಿ|हटाएँ
Open first leg|ಮೊದಲ ಹಂತ ತೆರೆಯಿರಿ|पहला चरण खोलें
Select a different stop|ಬೇರೆ ನಿಲುಗಡೆ ಆಯ್ಕೆಮಾಡಿ|दूसरा पड़ाव चुनें
Up to 12 stops|ಗರಿಷ್ಠ 12 ನಿಲುಗಡೆ|अधिकतम 12 पड़ाव
Optimising…|ಕ್ರಮ ಸುಧಾರಣೆ…|क्रम सुधार रहे हैं…
Shortest stop order|ಕಡಿಮೆ ದೂರದ ಕ್ರಮ|सबसे छोटे मार्ग का क्रम
Next →|ಮುಂದೆ →|अगला →
End|ಮುಕ್ತಾಯ|समाप्त
Walk between landmarks, explore each stop and use Ground preview for a moving view. These are modelled scenes.|ಗುರುತುಗಳ ನಡುವೆ ನಡೆಯಿರಿ. ಚಲಿಸುವ ನೋಟಕ್ಕೆ ನೆಲಮಟ್ಟದ ಮಾದರಿ ಬಳಸಿ.|चिह्नों के बीच चलें। चलते हुए दृश्य के लिए ज़मीनी पूर्वावलोकन चुनें। ये मॉडल हैं।
Engineering orientation|ಎಂಜಿನಿಯರಿಂಗ್ ಪರಿಚಯ|इंजीनियरिंग परिचय
Medical orientation|ವೈದ್ಯಕೀಯ ಪರಿಚಯ|मेडिकल परिचय
Destination|ಗಮ್ಯಸ್ಥಾನ|गंतव्य
Speed on foot · km/h|ನಡಿಗೆ ವೇಗ · ಕಿಮೀ/ಗಂ|पैदल गति · किमी/घंटा
Trip progress|ಪ್ರಯಾಣದ ಪ್ರಗತಿ|यात्रा की प्रगति
Play / pause|ಚಾಲನೆ / ವಿರಾಮ|चलाएँ / रोकें
Simulated progress only. GPS stays unchanged.|ಇದು ಮಾದರಿ ಮಾತ್ರ. ಜಿಪಿಎಸ್ ಬದಲಾಗುವುದಿಲ್ಲ.|केवल सिमुलेशन। GPS नहीं बदलता।
Choose two connected places|ಸಂಪರ್ಕವಿರುವ ಎರಡು ಸ್ಥಳಗಳನ್ನು ಆರಿಸಿ|दो जुड़े स्थान चुनें
Campus parking|ಕ್ಯಾಂಪಸ್ ಪಾರ್ಕಿಂಗ್|परिसर पार्किंग
Save my GPS position|ಜಿಪಿಎಸ್ ಸ್ಥಾನ ಉಳಿಸಿ|मेरा GPS स्थान सहेजें
Show pin on map|ನಕ್ಷೆಯಲ್ಲಿ ಗುರುತು ತೋರಿಸಿ|नक्शे पर पिन दिखाएँ
Remove pin|ಗುರುತು ಅಳಿಸಿ|पिन हटाएँ
The yellow pin is stored on this device until removed. Check parking permissions.|ಹಳದಿ ಗುರುತು ಅಳಿಸುವವರೆಗೆ ಇಲ್ಲೇ ಉಳಿಯುತ್ತದೆ. ಪಾರ್ಕಿಂಗ್ ಅನುಮತಿ ಪರಿಶೀಲಿಸಿ.|पीला पिन हटाए जाने तक यहीं रहता है। पार्किंग अनुमति जाँचें।
A recent campus GPS reading within ±25 m is needed.|±25 ಮೀ ಒಳಗಿನ ಇತ್ತೀಚಿನ ಜಿಪಿಎಸ್ ಬೇಕು.|±25 मी के अंदर हाल का GPS चाहिए।
Class|ತರಗತಿ|कक्षा
Display name|ಪ್ರದರ್ಶನ ಹೆಸರು|प्रदर्शित नाम
Save profile|ವಿವರ ಉಳಿಸಿ|प्रोफ़ाइल सहेजें
Leave guest mode|ಅತಿಥಿ ಸ್ಥಿತಿಯಿಂದ ಹೊರಬನ್ನಿ|अतिथि मोड छोड़ें
Use as guest|ಅತಿಥಿಯಾಗಿ ಬಳಸಿ|अतिथि मोड
Temporary session. Leaving discards guest entries.|ತಾತ್ಕಾಲಿಕ ಬಳಕೆ. ಹೊರಬಂದಾಗ ಅತಿಥಿ ದಾಖಲೆ ಅಳಿಯುತ್ತವೆ.|अस्थायी सत्र। बाहर निकलने पर अतिथि प्रविष्टियाँ मिटेंगी।
Saved on this device. Guest mode hides your personal lists.|ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. ಅತಿಥಿ ಮೋಡ್ ವೈಯಕ್ತಿಕ ಪಟ್ಟಿ ಮರೆಮಾಡುತ್ತದೆ.|इस डिवाइस पर सहेजा। अतिथि मोड निजी सूचियाँ छिपाता है।
Add to schedule|ವೇಳಾಪಟ್ಟಿಗೆ ಸೇರಿಸಿ|समय सारणी में जोड़ें
Exam|ಪರೀಕ್ಷೆ|परीक्षा
Event|ಕಾರ್ಯಕ್ರಮ|कार्यक्रम
Title|ಶೀರ್ಷಿಕೆ|शीर्षक
Local date and time|ಸ್ಥಳೀಯ ದಿನಾಂಕ ಮತ್ತು ಸಮಯ|स्थानीय तारीख और समय
Venue|ಸ್ಥಳ|स्थान
Repeat weekly|ವಾರಕ್ಕೊಮ್ಮೆ|हर सप्ताह
Save to timetable|ವೇಳಾಪಟ್ಟಿಯಲ್ಲಿ ಉಳಿಸಿ|समय सारणी में सहेजें
Enter a title and valid time|ಶೀರ್ಷಿಕೆ ಮತ್ತು ಸಮಯ ನಮೂದಿಸಿ|शीर्षक और सही समय भरें
Lost|ಕಳೆದುಹೋದ|खोया
Found|ಸಿಕ್ಕಿದೆ|मिला
Notice|ಸೂಚನೆ|सूचना
Announcement|ಪ್ರಕಟಣೆ|घोषणा
Message · avoid personal details|ಸಂದೇಶ · ಖಾಸಗಿ ವಿವರ ಬೇಡ|संदेश · निजी जानकारी न दें
Event date, if applicable|ಅನ್ವಯಿಸಿದರೆ ಕಾರ್ಯಕ್ರಮ ದಿನಾಂಕ|लागू हो तो कार्यक्रम की तारीख
Submit for moderation|ಪರಿಶೀಲನೆಗೆ ಕಳುಹಿಸಿ|समीक्षा के लिए भेजें
Save local post|ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಿ|स्थानीय पोस्ट सहेजें
Approved posts become public.|ಅನುಮೋದಿತ ಪ್ರಕಟಣೆ ಸಾರ್ವಜನಿಕವಾಗುತ್ತದೆ.|स्वीकृत पोस्ट सार्वजनिक होती हैं।
These entries stay on this device.|ದಾಖಲೆಗಳು ಈ ಸಾಧನದಲ್ಲೇ ಇರುತ್ತವೆ.|प्रविष्टियाँ इसी डिवाइस पर रहेंगी।
No notices yet.|ಸೂಚನೆಗಳಿಲ್ಲ.|अभी कोई सूचना नहीं।
Add a message|ಸಂದೇಶ ಸೇರಿಸಿ|संदेश जोड़ें
Trusted contact number|ವಿಶ್ವಾಸಾರ್ಹ ಸಂಪರ್ಕ ಸಂಖ್ಯೆ|विश्वसनीय संपर्क नंबर
Save contact|ಸಂಪರ್ಕ ಉಳಿಸಿ|संपर्क सहेजें
Share SOS message|ಸಹಾಯ ಸಂದೇಶ ಹಂಚಿ|SOS संदेश साझा करें
You choose the recipient and confirm sending. No emergency service is contacted automatically.|ಸ್ವೀಕರಿಸುವವರನ್ನು ಆರಿಸಿ ಕಳುಹಿಸಿ. ತುರ್ತು ಸೇವೆಗೆ ಸ್ವಯಂ ಸಂಪರ್ಕವಾಗುವುದಿಲ್ಲ.|प्राप्तकर्ता चुनकर भेजें। आपात सेवा से अपने आप संपर्क नहीं होता।
Report a hazard|ಅಪಾಯ ವರದಿ ಮಾಡಿ|खतरे की सूचना दें
Obstruction or hazard|ತಡೆ ಅಥವಾ ಅಪಾಯ|बाधा या खतरा
Submit hazard|ಅಪಾಯ ಕಳುಹಿಸಿ|खतरा भेजें
Save hazard report|ಅಪಾಯ ವರದಿ ಉಳಿಸಿ|खतरे की रिपोर्ट सहेजें
Check number|ಸಂಖ್ಯೆ ಪರಿಶೀಲಿಸಿ|नंबर जाँचें
Describe the problem|ಸಮಸ್ಯೆ ವಿವರಿಸಿ|समस्या बताएँ
Saved locally. No message sent.|ಇಲ್ಲೇ ಉಳಿಸಲಾಗಿದೆ. ಸಂದೇಶ ಕಳುಹಿಸಿಲ್ಲ.|यहीं सहेजा। कोई संदेश नहीं भेजा।
No record|ದಾಖಲೆ ಇಲ್ಲ|रिकॉर्ड नहीं
Check signs|ಫಲಕ ಪರಿಶೀಲಿಸಿ|संकेत देखें
Staff sign-in ↗|ಸಿಬ್ಬಂದಿ ಪ್ರವೇಶ ↗|कर्मचारी लॉगिन ↗
Two perimeter gates. Access points are estimated. No evacuation guidance.|ಎರಡು ಮುಖ್ಯ ದ್ವಾರಗಳು. ಪ್ರವೇಶ ಅಂದಾಜು. ತುರ್ತು ತೆರವು ಮಾರ್ಗದರ್ಶನವಿಲ್ಲ.|दो मुख्य द्वार। प्रवेश अनुमानित हैं। आपात निकासी निर्देश नहीं हैं।
Share current GPS once|ಈಗಿನ ಜಿಪಿಎಸ್ ಒಮ್ಮೆ ಹಂಚಿ|वर्तमान GPS एक बार साझा करें
Share live link|ನೇರ ಕೊಂಡಿ ಹಂಚಿ|लाइव लिंक साझा करें
Stop sharing|ಹಂಚಿಕೆ ನಿಲ್ಲಿಸಿ|साझा करना रोकें
Start 15-minute sharing|15 ನಿಮಿಷ ಹಂಚಿ|15 मिनट साझा करें
Remove shared pin|ಹಂಚಿದ ಗುರುತು ಅಳಿಸಿ|साझा पिन हटाएँ
No fresh GPS fix|ಹೊಸ ಜಿಪಿಎಸ್ ಓದು ಇಲ್ಲ|ताज़ा GPS नहीं
Unknown campus code|ಅಪರಿಚಿತ ಕ್ಯಾಂಪಸ್ ಕೋಡ್|अज्ञात परिसर कोड
Confirm that this sign matches your location. This sets a manual start.|ಈ ಗುರುತು ನಿಮ್ಮ ಸ್ಥಳಕ್ಕೆ ಹೊಂದಿದರೆ ದೃಢೀಕರಿಸಿ. ಇದು ಆರಂಭದ ಸ್ಥಾನವಾಗುತ್ತದೆ.|संकेत और स्थान का मिलान करें। यह शुरुआत तय करेगा।
I am here|ನಾನು ಇಲ್ಲಿದ್ದೇನೆ|मैं यहाँ हूँ
Use as destination|ಗಮ್ಯಸ್ಥಾನವಾಗಿ ಬಳಸಿ|गंतव्य बनाएँ
Place code or link, e.g. SIET:8|ಸ್ಥಳ ಕೋಡ್ ಅಥವಾ ಕೊಂಡಿ SIET:8|स्थान कोड या लिंक जैसे SIET:8
Check code|ಕೋಡ್ ಪರಿಶೀಲಿಸಿ|कोड जाँचें
Scan with camera|ಕ್ಯಾಮೆರಾದಲ್ಲಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ|कैमरे से स्कैन करें
Open camera|ಕ್ಯಾಮೆರಾ ತೆರೆಯಿರಿ|कैमरा खोलें
Experimental bearing to the selected entrance. It can point through walls. Follow the mapped path. Use outdoors while stationary.|ಪ್ರಾಯೋಗಿಕ ದಿಕ್ಕು ಗೋಡೆ ಮೂಲಕ ತೋರಿಸಬಹುದು. ನಕ್ಷೆಯ ಮಾರ್ಗ ಅನುಸರಿಸಿ. ಹೊರಗೆ ನಿಂತು ಬಳಸಿ.|प्रयोगात्मक दिशा दीवार के पार हो सकती है। नक्शे का मार्ग अपनाएँ। बाहर रुककर इस्तेमाल करें।
Waiting for GPS|ಜಿಪಿಎಸ್ ನಿರೀಕ್ಷೆ|GPS की प्रतीक्षा
Stairs|ಮೆಟ್ಟಿಲು|सीढ़ियाँ
Room|ಕೊಠಡಿ|कमरा
Corridor|ಹಜಾರ|गलियारा
Lift|ಲಿಫ್ಟ್|लिफ्ट
Building|ಕಟ್ಟಡ|भवन
Invalid plan|ತಪ್ಪು ನಕ್ಷೆ|अमान्य नक्शा
Invalid connection|ತಪ್ಪು ಸಂಪರ್ಕ|अमान्य कनेक्शन
Connect levels using paired stairs or paired lifts.|ಜೋಡಿ ಮೆಟ್ಟಿಲು ಅಥವಾ ಲಿಫ್ಟ್ ಮೂಲಕ ಮಹಡಿ ಸಂಪರ್ಕಿಸಿ.|मंज़िलें सीढ़ी या लिफ्ट के जोड़े से जोड़ें।
Storage full. Export your draft.|ಸಂಗ್ರಹ ತುಂಬಿದೆ. ಕರಡು ರಫ್ತು ಮಾಡಿ.|जगह भर गई। ड्राफ़्ट निर्यात करें।
Outdoor directions|ಹೊರಾಂಗಣ ದಾರಿ|बाहरी मार्ग
Level|ಮಹಡಿ|मंज़िल
Search rooms and levels|ಕೊಠಡಿ ಮತ್ತು ಮಹಡಿ ಹುಡುಕಿ|कमरे और मंज़िलें खोजें
Find a room in this diagram|ಈ ನಕ್ಷೆಯಲ್ಲಿ ಕೊಠಡಿ ಹುಡುಕಿ|इस नक्शे में कमरा खोजें
Room or landmark|ಕೊಠಡಿ ಅಥವಾ ಗುರುತು|कमरा या पहचान
Exclude stair nodes|ಮೆಟ್ಟಿಲು ಬಿಟ್ಟು|सीढ़ियों को छोड़ें
Trace indoor route|ಒಳ ಮಾರ್ಗ ತೋರಿಸಿ|अंदर का मार्ग दिखाएँ
Edit floor diagram|ಮಹಡಿ ನಕ್ಷೆ ತಿದ್ದಿ|मंज़िल का नक्शा बदलें
Name a point, choose its type and tap the grid to place it. Drag to adjust. Connect points only along real corridors. Level 0 is ground.|ಹೆಸರು ಮತ್ತು ವಿಧ ಆಯ್ಕೆ ಮಾಡಿ ಜಾಲ ಒತ್ತಿ. ಎಳೆದು ಸರಿಪಡಿಸಿ. ನಿಜವಾದ ಹಜಾರದಲ್ಲೇ ಜೋಡಿಸಿ. 0 ನೆಲಮಹಡಿ.|नाम और प्रकार चुनकर ग्रिड पर दबाएँ। खींचकर बदलें। केवल असली गलियारों पर जोड़ें। 0 भूतल है।
Link From and To|ಆರಂಭ ಮತ್ತು ಅಂತ್ಯ ಜೋಡಿಸಿ|शुरू और अंत जोड़ें
Unlink|ಸಂಪರ್ಕ ತೆಗೆದುಹಾಕಿ|कनेक्शन हटाएँ
Delete To|ಗಮ್ಯ ಬಿಂದು ಅಳಿಸಿ|अंतिम बिंदु हटाएँ
Export JSON|JSON ರಫ್ತು|JSON निर्यात
Import JSON|JSON ಆಮದು|JSON आयात
Load campus plan|ನಕ್ಷೆ ತರಿಸಿ|परिसर नक्शा लाएँ
Publish as admin|ನಿರ್ವಾಹಕರಾಗಿ ಪ್ರಕಟಿಸಿ|व्यवस्थापक के रूप में प्रकाशित करें
Drag to rotate · schematic only|ತಿರುಗಿಸಲು ಎಳೆಯಿರಿ · ಮಾದರಿ ಮಾತ್ರ|घुमाने के लिए खींचें · केवल मॉडल
Leave names blank for automatic numbering. Draw corridors by tapping successive points.|ಸ್ವಯಂ ಸಂಖ್ಯೆಗೆ ಹೆಸರು ಖಾಲಿ ಬಿಡಿ. ಬಿಂದು ಒತ್ತಿ ಹಜಾರ ರಚಿಸಿ.|अपने आप नंबर देने के लिए नाम खाली रखें। बिंदु दबाकर गलियारा बनाएँ।
Floor image · local reference|ಮಹಡಿ ಚಿತ್ರ · ಸ್ಥಳೀಯ ಉಲ್ಲೇಖ|मंज़िल चित्र · स्थानीय संदर्भ
No points yet|ಬಿಂದು ಇಲ್ಲ|कोई बिंदु नहीं
All points connected|ಎಲ್ಲ ಬಿಂದುಗಳು ಸಂಪರ್ಕಿತ|सभी बिंदु जुड़े हैं
No connection recorded.|ಸಂಪರ್ಕ ದಾಖಲಾಗಿಲ್ಲ.|कोई कनेक्शन दर्ज नहीं।
Select two different points.|ಎರಡು ಬೇರೆ ಬಿಂದುಗಳನ್ನು ಆರಿಸಿ.|दो अलग बिंदु चुनें।
No matching rooms|ಕೊಠಡಿ ಸಿಗಲಿಲ್ಲ|कमरा नहीं मिला
File too large|ಫೈಲ್ ದೊಡ್ಡದಾಗಿದೆ|फ़ाइल बहुत बड़ी है
Wrong building|ತಪ್ಪು ಕಟ್ಟಡ|गलत भवन
Place|ಸ್ಥಳ|स्थान
Category|ವರ್ಗ|श्रेणी
No places yet.|ಸ್ಥಳಗಳಿಲ್ಲ.|अभी कोई स्थान नहीं।
★ Saved|★ ಉಳಿಸಲಾಗಿದೆ|★ सहेजा
☆ Save|☆ ಉಳಿಸಿ|☆ सहेजें
day|ಹಗಲು|दिन
night|ರಾತ್ರಿ|रात
sunrise|ಸೂರ್ಯೋದಯ|सूर्योदय
sunset|ಸೂರ್ಯಾಸ್ತ|सूर्यास्त
auto|ಸ್ವಯಂ|स्वचालित
dark|ಗಾಢ|गहरा
light|ಬೆಳಕು|हल्का
classic|ಮೂಲ|मूल
coast|ಕರಾವಳಿ|तट
forest|ಅರಣ್ಯ|वन
sand|ಮರಳು|रेत
walk|ನಡಿಗೆ|पैदल
car|ಕಾರು|कार
bike|ಬೈಕ್|बाइक
cycle|ಸೈಕಲ್|साइकिल
Good|ಉತ್ತಮ|अच्छा
Weak|ದುರ್ಬಲ|कमज़ोर
Fair|ಸಾಧಾರಣ|सामान्य
Stale|ಹಳೆಯ ಓದು|पुराना
Estimated walking speed|ಅಂದಾಜು ನಡಿಗೆ ವೇಗ|अनुमानित चाल
Personal estimate|ವೈಯಕ್ತಿಕ ಅಂದಾಜು|निजी अनुमान
Default pace|ಮೂಲ ವೇಗ|सामान्य चाल
No walks recorded|ನಡಿಗೆ ದಾಖಲಾಗಿಲ್ಲ|कोई पैदल यात्रा नहीं
Calculating…|ಲೆಕ್ಕ ಹಾಕಲಾಗುತ್ತಿದೆ…|गणना जारी…
Ready offline|ಆಫ್‌ಲೈನ್ ಸಿದ್ಧ|ऑफ़लाइन तैयार
Offline cache unavailable|ಆಫ್‌ಲೈನ್ ಸಂಗ್ರಹ ಲಭ್ಯವಿಲ್ಲ|ऑफ़लाइन संग्रह उपलब्ध नहीं
Screen lock active|ಪರದೆ ಸಕ್ರಿಯ|स्क्रीन चालू
Screen lock available|ಪರದೆ ಸಕ್ರಿಯಗೊಳಿಸಬಹುದು|स्क्रीन लॉक उपलब्ध
Screen lock unavailable|ಪರದೆ ಸಕ್ರಿಯಗೊಳಿಸಲಾಗುವುದಿಲ್ಲ|स्क्रीन लॉक उपलब्ध नहीं
Based on reported accuracy and age, not radio strength.|ನಿಖರತೆ ಮತ್ತು ಓದಿನ ಸಮಯ ಆಧರಿಸಿದ ಅಂದಾಜು.|सटीकता और समय पर आधारित अनुमान।
The route link never includes your GPS coordinates.|ಮಾರ್ಗ ಕೊಂಡಿ ನಿಮ್ಮ ಜಿಪಿಎಸ್ ಸ್ಥಾನ ಹಂಚುವುದಿಲ್ಲ.|मार्ग लिंक में आपके GPS निर्देशांक नहीं हैं।
Select a start or wait for GPS|ಆರಂಭ ಆರಿಸಿ ಅಥವಾ ಜಿಪಿಎಸ್ ನಿರೀಕ್ಷಿಸಿ|शुरुआत चुनें या GPS की प्रतीक्षा करें
Try “from Engineering to Hospital”|“ಎಂಜಿನಿಯರಿಂಗ್ ಇಂದ ಆಸ್ಪತ್ರೆ ಗೆ” ಪ್ರಯತ್ನಿಸಿ|“इंजीनियरिंग से अस्पताल तक” आज़माएँ
Vehicles and walkers are simulations. Motion pauses with battery saver or reduced motion.|ವಾಹನಗಳೂ ಪಾದಚಾರಿಗಳೂ ಮಾದರಿಗಳಾಗಿವೆ. ಬ್ಯಾಟರಿ ಉಳಿತಾಯ ಅಥವಾ ಕಡಿಮೆ ಚಲನೆಯಲ್ಲಿ ನಿಲ್ಲುತ್ತವೆ.|वाहन और यात्री सिमुलेशन हैं। बैटरी बचत या कम गति में रुकेंगे।
Enable WebGL and turn off reduced motion.|WebGL ಸಕ್ರಿಯಗೊಳಿಸಿ ಮತ್ತು ಕಡಿಮೆ ಚಲನೆ ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಿ.|WebGL चालू और कम गति बंद करें।
Choose a spot within 20 m of a clear path. The pin snaps to the walking network.|ತೆರೆದ ದಾರಿಯಿಂದ 20 ಮೀ ಒಳಗೆ ಆಯ್ಕೆಮಾಡಿ. ಗುರುತು ದಾರಿಗೆ ಹೊಂದುತ್ತದೆ.|खुले रास्ते के 20 मी के अंदर स्थान चुनें। पिन रास्ते से जुड़ता है।
Open the HTTPS site|HTTPS ತಾಣ ತೆರೆಯಿರಿ|HTTPS साइट खोलें
Reminders appear while the page is open. Walking times use the selected origin.|ಪುಟ ತೆರೆದಾಗ ಜ್ಞಾಪನೆ ಕಾಣುತ್ತದೆ. ನಡಿಗೆ ಸಮಯ ಆಯ್ದ ಆರಂಭದಿಂದ.|पेज खुला होने पर याद दिलाएँगे। चलने का समय चुनी शुरुआत से है।
Match the venue to a campus name. Supports single and weekly events.|ಕ್ಯಾಂಪಸ್ ಹೆಸರಿನ ಸ್ಥಳ ಬಳಸಿ. ಒಮ್ಮೆ ಅಥವಾ ವಾರದ ಕಾರ್ಯಕ್ರಮಗಳು.|परिसर का नाम भरें। एक बार और साप्ताहिक कार्यक्रम समर्थित।
Includes language, map, display and navigation preferences. Excludes GPS, reports, contacts and schedules.|ಭಾಷೆ, ನಕ್ಷೆ, ಪರದೆ ಮತ್ತು ಮಾರ್ಗ ಆಯ್ಕೆಗಳು ಮಾತ್ರ. ಜಿಪಿಎಸ್, ಸಂಪರ್ಕ, ವರದಿ, ವೇಳಾಪಟ್ಟಿ ಸೇರಿಲ್ಲ.|केवल भाषा, नक्शा, प्रदर्शन और मार्ग सेटिंग। GPS, संपर्क, रिपोर्ट और समय सारणी शामिल नहीं।
Use your browser menu to install or add to Home Screen.|ಬ್ರೌಸರ್ ಮೆನುವಿನಿಂದ ಸ್ಥಾಪಿಸಿ ಅಥವಾ ಮುಖಪುಟಕ್ಕೆ ಸೇರಿಸಿ.|ब्राउज़र मेनू से इंस्टॉल करें या होम स्क्रीन पर जोड़ें।
Use the HTTPS website to enable offline access.|ಆಫ್‌ಲೈನ್ ಬಳಕೆಗೆ HTTPS ತಾಣ ತೆರೆಯಿರಿ.|ऑफ़लाइन उपयोग के लिए HTTPS वेबसाइट खोलें।
Reverse route|ಮಾರ್ಗ ಹಿಮ್ಮುಖಗೊಳಿಸಿ|उल्टा मार्ग
Return to start|ಆರಂಭಕ್ಕೆ ಹಿಂತಿರುಗಿ|शुरुआत पर लौटें
Share route|ಮಾರ್ಗ ಹಂಚಿ|मार्ग साझा करें
Amber shows the other route|ಹಳದಿ ಬಣ್ಣ ಪರ್ಯಾಯ ಮಾರ್ಗ|पीला रंग वैकल्पिक मार्ग है
Remaining|ಬಾಕಿ|शेष
Distance remaining|ಉಳಿದ ದೂರ|शेष दूरी
Resume|ಮುಂದುವರಿಸಿ|फिर शुरू करें
Paused|ವಿರಾಮ|रुका हुआ
Repeat turn|ತಿರುವನ್ನು ಪುನರಾವರ್ತಿಸಿ|मोड़ दोहराएँ
GPS restored|ಜಿಪಿಎಸ್ ಮರುಸಂಪರ್ಕ|GPS वापस मिला
Pick a point near an open path|ತೆರೆದ ದಾರಿಯ ಬಳಿ ಆಯ್ಕೆ ಮಾಡಿ|खुले रास्ते के पास चुनें
Tap the map near a path|ದಾರಿ ಬಳಿ ನಕ್ಷೆ ಒತ್ತಿ|रास्ते के पास नक्शे पर दबाएँ
At door · open indoor route|ಬಾಗಿಲ ಬಳಿ · ಒಳ ಮಾರ್ಗ ತೆರೆಯಿರಿ|दरवाज़े पर · अंदर का मार्ग खोलें
Campus flyover|ಪರಿಸರದ ವೈಮಾನಿಕ ನೋಟ|परिसर का हवाई दृश्य
End flyover|ವೈಮಾನಿಕ ನೋಟ ಮುಗಿಸಿ|हवाई दृश्य रोकें
Water and foliage|ನೀರು ಮತ್ತು ಎಲೆಗಳು|पानी और पत्तियाँ
Simulated traffic and pedestrians|ವಾಹನ ಮತ್ತು ಪಾದಚಾರಿ ಮಾದರಿ|वाहन और पैदल यात्री सिमुलेशन
Open roofs|ಛಾವಣಿ ತೆರೆಯಿರಿ|छतें खोलें
Transparent buildings on routes|ಮಾರ್ಗದಲ್ಲಿ ಪಾರದರ್ಶಕ ಕಟ್ಟಡಗಳು|मार्ग पर पारदर्शी इमारतें
Apply in 3D|3D ಯಲ್ಲಿ ಅನ್ವಯಿಸಿ|3D में लागू करें
Daylight|ಹಗಲಿನ ಬೆಳಕು|दिन का प्रकाश
Pick on map|ನಕ್ಷೆಯಲ್ಲಿ ಆರಿಸಿ|नक्शे पर चुनें
Enable GPS|ಜಿಪಿಎಸ್ ಚಾಲನೆ|GPS चालू करें
Keep screen awake during navigation|ಮಾರ್ಗದರ್ಶನದಲ್ಲಿ ಪರದೆ ಸಕ್ರಿಯವಾಗಿರಲಿ|मार्गदर्शन में स्क्रीन चालू रखें
Zoom near turns|ತಿರುವಿನಲ್ಲಿ ನೋಟ ಹಿಗ್ಗಿಸಿ|मोड़ पर ज़ूम करें
Route deviations|ಮಾರ್ಗ ಬದಲಾವಣೆಗಳು|मार्ग से विचलन
Clear deviations|ಬದಲಾವಣೆ ಅಳಿಸಿ|विचलन मिटाएँ
Walking by day|ದಿನದ ನಡಿಗೆ|रोज़ की पैदल दूरी
Frequent arrivals|ಆಗಾಗ್ಗೆ ಭೇಟಿ|अक्सर गए स्थान
Most opened|ಹೆಚ್ಚು ತೆರೆದ ಸ್ಥಳಗಳು|सबसे ज़्यादा खुले स्थान
Reset activity|ಚಟುವಟಿಕೆ ಅಳಿಸಿ|गतिविधि मिटाएँ
Folders|ಕಡತಗಳು|फ़ोल्डर
New folder|ಹೊಸ ಕಡತ|नया फ़ोल्डर
Delete folder|ಕಡತ ಅಳಿಸಿ|फ़ोल्डर हटाएँ
Create|ರಚಿಸಿ|बनाएँ
Add|ಸೇರಿಸಿ|जोड़ें
Remove|ತೆಗೆದುಹಾಕಿ|हटाएँ
Walking from|ನಡಿಗೆ ಆರಂಭ|पैदल शुरुआत
Walking time|ನಡಿಗೆ ಸಮಯ|पैदल समय
Any time|ಯಾವುದೇ ಸಮಯ|कोई भी समय
With photos|ಚಿತ್ರಗಳೊಂದಿಗೆ|फ़ोटो सहित
Favourites only|ಮೆಚ್ಚಿನವು ಮಾತ್ರ|सिर्फ़ पसंदीदा
Suggested for you|ನಿಮಗಾಗಿ ಸಲಹೆ|आपके लिए सुझाव
Recipient GPS|ಸ್ವೀಕರಿಸುವವರ ಜಿಪಿಎಸ್|प्राप्तकर्ता का GPS
Save QR|ಕ್ಯೂಆರ್ ಉಳಿಸಿ|QR सहेजें
Share|ಹಂಚಿ|साझा करें
Departure reminders|ಹೊರಡುವ ಜ್ಞಾಪನೆ|निकलने की याद
Extra minutes|ಹೆಚ್ಚುವರಿ ನಿಮಿಷ|अतिरिक्त मिनट
Remind me when to leave|ಹೊರಡಲು ನೆನಪಿಸಿ|निकलने का समय याद दिलाएँ
Save reminders|ಜ್ಞಾಪನೆ ಉಳಿಸಿ|याद दिलाना सहेजें
Calendar|ಕ್ಯಾಲೆಂಡರ್|कैलेंडर
Export calendar|ಕ್ಯಾಲೆಂಡರ್ ರಫ್ತು|कैलेंडर निर्यात
Import calendar|ಕ್ಯಾಲೆಂಡರ್ ಆಮದು|कैलेंडर आयात
Install app|ಆ್ಯಪ್ ಸ್ಥಾಪಿಸಿ|ऐप इंस्टॉल करें
Check for updates|ನವೀಕರಣ ಪರಿಶೀಲಿಸಿ|अपडेट जाँचें
Update ready · reload|ನವೀಕರಣ ಸಿದ್ಧ · ಮತ್ತೆ ತೆರೆಯಿರಿ|अपडेट तैयार · फिर खोलें
Preferences|ಆದ್ಯತೆಗಳು|पसंद
Back up settings|ಸೆಟ್ಟಿಂಗ್ ನಕಲಿಸಿ|सेटिंग का बैकअप
Restore settings|ಸೆಟ್ಟಿಂಗ್ ಮರುಸ್ಥಾಪಿಸಿ|सेटिंग वापस लाएँ
Duration in minutes|ಅವಧಿ ನಿಮಿಷಗಳಲ್ಲಿ|अवधि मिनटों में
Schedule conflict|ಸಮಯ ಹೊಂದುವುದಿಲ್ಲ|समय का टकराव
Optimise stops|ನಿಲುಗಡೆ ಕ್ರಮ ಸುಧಾರಿಸಿ|पड़ावों का क्रम सुधारें
Check connections|ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ|कनेक्शन जाँचें
Play route|ಮಾರ್ಗ ತೋರಿಸಿ|मार्ग चलाएँ
Floor spacing|ಮಹಡಿಗಳ ನಡುವಿನ ಅಂತರ|मंज़िलों की दूरी
Undo|ರದ್ದುಮಾಡಿ|पूर्ववत
Redo|ಮತ್ತೆ ಮಾಡಿ|फिर करें
Copy to next level|ಮುಂದಿನ ಮಹಡಿಗೆ ನಕಲಿಸಿ|अगली मंज़िल पर कॉपी करें
Draw corridor|ಹಜಾರ ರಚಿಸಿ|गलियारा खींचें
Drag a room|ಕೊಠಡಿ ಎಳೆಯಿರಿ|कमरा खींचें
Remove image|ಚಿತ್ರ ಅಳಿಸಿ|चित्र हटाएँ
Connect outdoor and indoor routes|ಹೊರ ಮತ್ತು ಒಳ ಮಾರ್ಗ ಜೋಡಿಸಿ|बाहरी और अंदरूनी मार्ग जोड़ें
Outdoor door|ಹೊರ ಬಾಗಿಲು|बाहरी दरवाज़ा
Matching indoor entrance|ಒಳ ಪ್ರವೇಶ|अंदर का प्रवेश
Navigate to door, then room|ಬಾಗಿಲಿನಿಂದ ಕೊಠಡಿಗೆ ಮಾರ್ಗ|दरवाज़े से कमरे का मार्ग
No plan recorded for this level|ಈ ಮಹಡಿಗೆ ನಕ್ಷೆ ಇಲ್ಲ|इस मंज़िल का नक्शा नहीं है
`
export function extendLanguage(){
 for(const row of interfaceRows.trim().split('\n')){
  const [en,kn,hi]=row.split('|')
  dict[en]=kn;hindi[en]=hi
 }
}
// Keep imported titles, message bodies and form values untouched.
export function translateInterface(language,t){
 const originals=new WeakMap()
 function visit(node){
  if(node.nodeType===3){
   if(node.parentElement?.closest('script,style,textarea,[data-user]'))return
   const raw=node.nodeValue,token=raw.trim()
   if(!token)return
   const prior=originals.get(node)
   const key=prior?.last===token?prior.key:token
   const result=t(key)
   originals.set(node,{key,last:result})
   if(token!==result)node.nodeValue=raw.replace(token,result)
  }else if(node.nodeType===1){
   if(node.hasAttribute('placeholder')&&node.id!=='query'){
    node.dataset.originalPlaceholder??=node.placeholder
    node.placeholder=t(node.dataset.originalPlaceholder)
   }
   for(const child of node.childNodes)visit(child)
  }
 }
 const observer=new MutationObserver(list=>{
  for(const change of list){
   if(change.type==='attributes')visit(document.body)
   else if(change.type==='characterData')visit(change.target)
   else for(const n of change.addedNodes)visit(n)
  }
 })
 visit(document.body)
 observer.observe(document.body,{subtree:true,childList:true,characterData:true})
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
}
