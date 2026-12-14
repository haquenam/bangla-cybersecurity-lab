'use strict';
const CyberRouter = (function factory(){
 const security={
 open:{label:"Open",crypto:"কোনো ওয়াইফাই এনক্রিপশন নেই",note:"নেটওয়ার্কের বেতার সংযোগ সুরক্ষিত নয়। HTTPS থাকলে ওয়েব যোগাযোগ আলাদাভাবে সুরক্ষিত হতে পারে।"},
 wep:{label:"WEP",crypto:"RC4",note:"পুরোনো ও ভেঙে ফেলা যায় এমন নিরাপত্তা পদ্ধতি। ব্যবহারযোগ্য নয়।"},
 wpa:{label:"WPA",crypto:"TKIP",note:"পুরোনো নিরাপত্তা পদ্ধতি। এখন ব্যবহার করা উচিত নয়।"},
 wpa2:{label:"WPA2 Personal",crypto:"AES CCMP",note:"শেয়ার করা পাসওয়ার্ড দিয়ে সংযোগ যাচাই করে। দুর্বল পাসওয়ার্ড হলে ধারণ করা হ্যান্ডশেকের বিরুদ্ধে অফলাইন অনুমানের ঝুঁকি থাকে।"},
 wpa3:{label:"WPA3 Personal",crypto:"SAE + AES CCMP (মডেলের উদাহরণ)",note:"SAE পাসওয়ার্ডভিত্তিক সংযোগ যাচাই উন্নত করে এবং নিষ্ক্রিয়ভাবে ধারণ করা তথ্য দিয়ে অফলাইন পাসওয়ার্ড অনুমানের ঝুঁকি কমায়। এটি সব আক্রমণ ঠেকায় না।"}
 };
 const ids=["router","wifi","vpn"];
 const initial=()=>({dhcp:true,nat:true,phone:null,ssid:"Demo Home",security:"open",guest:false,vpn:false,seenFail:false,seenJoin:false,seenWpa2:false,seenWpa3:false,seenDirect:false,seenTunnel:false,last:""});
 function derive(s){
 const online=Boolean(s.nat); // existing wired laptop has static lease in this model
 const tunnel=online&&s.vpn;
 return {online,tunnel,publicIP:online?(tunnel?"198.51.100.25":"203.0.113.10"):"",path:online?(tunnel?"ল্যাপটপ → রাউটার → আইএসপি → ভিপিএন সার্ভার → ওয়েবসাইট":"ল্যাপটপ → রাউটার → আইএসপি → ওয়েবসাইট"):"ল্যাপটপ → রাউটার (এই মডেলে বাইরের যোগাযোগ বন্ধ)",phone:s.phone,guestReach:s.guest?"অতিথি থেকে মূল নেটওয়ার্কে প্রবেশ বন্ধ":"অতিথি নেটওয়ার্ক বন্ধ",goals:{router:s.seenFail&&s.seenJoin,wifi:s.seenWpa2&&s.seenWpa3&&s.security==="wpa3",vpn:s.seenDirect&&s.seenTunnel}};
 }
 function transition(old,action,value){
 let s={...old,last:""};
 switch(action){
 case "dhcp": s.dhcp=Boolean(value);s.last=s.dhcp?"ডিএইচসিপি চালু। নতুন ডিভাইস যুক্ত করে দেখুন।":"ডিএইচসিপি বন্ধ। আগে পাওয়া লিজ এখনই মুছে যায় না।";break;
 case "nat":s.nat=Boolean(value);s.last=s.nat?"ন্যাট চালু। এই মডেলের বাইরের যোগাযোগ সম্ভব।":"ন্যাট বন্ধ। এই মডেলে বিকল্প রাউটিং নেই। তাই বাইরের যোগাযোগ বন্ধ।";break;
 case "join":s.phone=s.dhcp?"192.168.10.20":null;if(s.phone){if(s.seenFail)s.seenJoin=true;s.last="নতুন সংযোগে ডিএইচসিপি থেকে আইপি, গেটওয়ে ও DNS পাওয়া গেল।";}else{s.seenFail=true;s.last="নতুন সংযোগে ডিএইচসিপি থেকে IPv4 ঠিকানা পাওয়া গেল না।";}break;
 case "ssid":s.ssid=String(value).trim().slice(0,32)||"Demo Home";s.last="কাল্পনিক নেটওয়ার্কের নাম বদলেছে। নাম পরিবর্তন এনক্রিপশন নয়।";break;
 case "security":if(!Object.hasOwn(security,value))return old;s.security=value;if(value==="wpa2")s.seenWpa2=true;if(value==="wpa3")s.seenWpa3=true;s.last=security[value].note;break;
 case "guest":s.guest=Boolean(value);s.last=s.guest?"অতিথি নেটওয়ার্ক আলাদা সাবনেটে। এই মডেলে মূল নেটওয়ার্কে প্রবেশ বন্ধ।":"অতিথি নেটওয়ার্ক বন্ধ।";break;
 case "vpn":s.vpn=Boolean(value);s.last=s.vpn?"ভিপিএন সংযোগের অনুরোধ চালু। এবার যোগাযোগ পরীক্ষা করুন।":"ভিপিএন বন্ধ। এবার যোগাযোগ পরীক্ষা করুন।";break;
 case "browse":if(s.nat){if(s.vpn){if(s.seenDirect)s.seenTunnel=true;}else s.seenDirect=true;s.last=s.vpn?"ভিপিএন সার্ভার পর্যন্ত এনক্রিপ্টেড টানেল। এরপর HTTPS ওয়েব যোগাযোগ আলাদাভাবে সুরক্ষিত।":"সাধারণ পথ দিয়ে HTTPS ওয়েব যোগাযোগ সফল।";}else{s.last="বাইরের সংযোগ নেই। আগে ন্যাট চালু করুন।";}break;
 default:return old;
 }
 return s;
 }
 return {security,ids,initial,derive,transition};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CyberRouter;
