import {dict} from './strings.mjs'
import {hindi} from './locale.mjs'

const interfaceRows=`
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
