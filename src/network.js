/* Isolated educational model. No real network activity. */
const CyberNetwork = (function networkModel(){
  'use strict';
  const R='192.168.1.1',L='192.168.1.20',D='192.168.1.53',W='203.0.113.10';
  const base={ip:'192.168.1.10',prefix:'24',gateway:R,dns:D,target:'local',protocol:'ICMP',port:'',assigned:false};
  const lease={ip:'192.168.1.100',prefix:'24',gateway:R,dns:D,assigned:true};
  function ipNumber(s){if(typeof s!=='string'||!/^(0|[1-9]\d{0,2})(\.(0|[1-9]\d{0,2})){3}$/.test(s))return null;const a=s.split('.').map(Number);return a.some(x=>x>255)?null:a.reduce((n,x)=>n*256+x,0)>>>0;}
  function ipText(n){return [n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join('.');}
  function sameSubnet(a,b,p){const x=ipNumber(a),y=ipNumber(b);if(x===null||y===null||!Number.isInteger(p)||p<0||p>32)return false;const m=p===0?0:(0xffffffff<<(32-p))>>>0;return (x&m)===(y&m);}
  function subnet(s,p){const n=ipNumber(s);p=Number(p);if(n===null||![24,25,26,27].includes(p))return null;const size=2**(32-p),start=Math.floor(n/size)*size;return {network:ipText(start),mask:ipText(2**32-size),broadcast:ipText(start+size-1),first:ipText(start+1),last:ipText(start+size-2),hosts:size-2};}
  function addressType(s){const n=ipNumber(s);if(n===null)return 'invalid';const a=n>>>24,b=(n>>>16)&255;if(a===10||a===172&&b>=16&&b<=31||a===192&&b===168)return 'private';if(a===127)return 'loopback';if(a===169&&b===254)return 'linklocal';if(a===100&&b>=64&&b<=127)return 'shared';if(sameSubnet(s,'192.0.2.0',24)||sameSubnet(s,'198.51.100.0',24)||sameSubnet(s,'203.0.113.0',24))return 'documentation';if(a===0||a>=224||sameSubnet(s,'198.18.0.0',15)||sameSubnet(s,'192.0.0.0',24)||sameSubnet(s,'192.88.99.0',24))return 'special';return 'other';}
  const scenarios={
    local:{group:'guided',title:'১। একই নেটওয়ার্কে যোগাযোগ',config:{ip:'192.168.1.130',prefix:'25'},goal:{target:'local',protocol:'ICMP',port:''},instruction:'অফিসের কম্পিউটারটি স্থানীয় সার্ভারের সঙ্গে কথা বলতে পারছে না। কম্পিউটারের IP অথবা সাবনেট ঠিক করে যোগাযোগ করুন।',hint:'192.168.1.10 এবং /24 দিয়ে শুরু করুন। /25 হলে .20 ও .130 একই সাবনেটে পড়ে না।'},
    dhcp:{group:'guided',title:'২। DHCP দিয়ে ঠিকানা পাওয়া',config:{ip:'',gateway:'',dns:'',target:'local'},goal:{target:'local',protocol:'ICMP',port:'',dhcp:true},instruction:'নতুন কম্পিউটার অফিসে এসেছে। নিজে IP না লিখে DHCP বোতাম চাপুন এবং স্থানীয় সার্ভারে যোগাযোগ পরীক্ষা করুন।',hint:'DHCP থেকে IP, subnet, gateway ও DNS একসঙ্গে আসবে।'},
    gateway:{group:'guided',title:'৩। গেটওয়ে দিয়ে বাইরের নেটওয়ার্ক',config:{gateway:'192.168.1.254',target:'external'},goal:{target:'external',protocol:'ICMP',port:''},instruction:'স্থানীয় নেটওয়ার্কের বাইরে থাকা সার্ভারে যোগাযোগ হচ্ছে না। রাউটারের ঠিকানা পরীক্ষা করুন।',hint:'এই ল্যাবের গেটওয়ে 192.168.1.1।'},
    dns:{group:'guided',title:'৪। DNS দিয়ে ওয়েবসাইট খুঁজে পাওয়া',config:{dns:'192.168.1.99',target:'name',protocol:'TCP',port:'443'},goal:{target:'name',protocol:'TCP',port:'443'},instruction:'example.test নামের ওয়েবসাইট খুলছে না। DNS ঠিক করে HTTPS যোগাযোগ পরীক্ষা করুন।',hint:'এই ল্যাবের DNS সার্ভার 192.168.1.53। HTTPS এর পোর্ট TCP 443।'},
    ports:{group:'guided',title:'৫। পোর্ট ও প্রোটোকল',config:{target:'external',protocol:'UDP',port:'443'},goal:{target:'external',protocol:'TCP',port:'443'},instruction:'ওয়েব সার্ভারে HTTPS দিয়ে যোগাযোগ করুন। শুধু IP ঠিক থাকলেই হবে না, প্রোটোকল ও পোর্টও মিলতে হবে।',hint:'এই ল্যাবের HTTPS সার্ভিস TCP 443 ব্যবহার করে। QUIC এখানে নেই।'},
    subnet:{group:'challenge',title:'চ্যালেঞ্জ ১। সাবনেটের ভুল',config:{ip:'192.168.1.70',prefix:'26'},goal:{target:'local',protocol:'ICMP',port:''},instruction:'স্থানীয় সার্ভার 192.168.1.20। কোথায় ভুল তা খুঁজে ঠিক করুন।',hint:'নেটওয়ার্কের ঠিকানা ও ব্যবহারযোগ্য IP এর সীমা মিলিয়ে দেখুন।'},
    service:{group:'challenge',title:'চ্যালেঞ্জ ২। সার্ভিসের ভুল',config:{target:'local',protocol:'TCP',port:'443'},goal:{target:'local',protocol:'TCP',port:'80'},instruction:'অফিসের স্থানীয় ওয়েব সার্ভার শুধু HTTP চালায়। ঠিক প্রোটোকল ও পোর্ট ব্যবহার করুন।',hint:'HTTP এই মডেলে TCP 80।'},
    combined:{group:'challenge',title:'চ্যালেঞ্জ ৩। একাধিক সমস্যা',config:{ip:'192.168.1.130',prefix:'25',gateway:'192.168.1.254',dns:'192.168.1.99',target:'name',protocol:'TCP',port:'80'},goal:{target:'name',protocol:'TCP',port:'443'},instruction:'একজন কর্মীর HTTPS ওয়েবসাইট কাজ করছে না। একাধিক ভুল আছে। ফলাফল দেখে একটি একটি করে ঠিক করুন।',hint:'সাবনেট, DNS, গেটওয়ে ও সার্ভিস সবই পরীক্ষা করুন।'},
    free:{group:'free',title:'নিজের মতো অনুশীলন',config:{},goal:null,instruction:'ঠিকানা, সাবনেট, গেটওয়ে, DNS, প্রোটোকল ও পোর্ট বদলে পরীক্ষা করুন।',hint:'ICMP দিয়ে যোগাযোগ আর TCP দিয়ে ওয়েব সার্ভিস পরীক্ষা এক নয়।'}
  };
  function scenario(id){const s=scenarios[id]||scenarios.free;return {...s,config:{...base,...s.config}};}
  function simulate(c){
    const trace=[],step=(device,message)=>trace.push({device,message}),fail=(code,message)=>({ok:false,code,message,trace}),success=message=>({ok:true,code:'ok',message,trace});
    const p=Number(c.prefix),s=subnet(c.ip,p),ip=ipNumber(c.ip);
    if(!s)return fail('ip','IP ঠিকানা বা সাবনেট ঠিকভাবে লিখুন। প্রতিটি IP অংশ ০ থেকে ২৫৫।');
    if(c.ip===s.network||c.ip===s.broadcast||['192.168.1.0','192.168.1.255',R,L,D].includes(c.ip))return fail('reserved','এই IP নেটওয়ার্ক, ব্রডকাস্ট বা অন্য ডিভাইসের জন্য রাখা আছে। কম্পিউটারের জন্য অন্য ঠিকানা দিন।');
    if(!sameSubnet(c.ip,R,24))return fail('lan','এই কল্পিত অফিসের LAN হলো 192.168.1.0/24। সেই সীমার মধ্যে IP দিন।');
    if(!['local','external','name','dns'].includes(c.target)||!['ICMP','TCP','UDP'].includes(c.protocol))return fail('input','গন্তব্য ও প্রোটোকল বেছে নিন।');
    const port=Number(c.port);if(c.protocol!=='ICMP'&&(!/^\d{1,5}$/.test(String(c.port))||port<1||port>65535))return fail('port','TCP অথবা UDP এর জন্য ১ থেকে ৬৫৫৩৫ এর মধ্যে পোর্ট লিখুন।');
    step('PC',`${c.ip}/${p} থেকে যোগাযোগ শুরু।`);
    step('Switch','স্থানীয় LAN এর মধ্যে তথ্য আদান প্রদান।');
    if(c.target==='name'||c.target==='dns'){
      step('DNS','example.test নামের ঠিকানা জানতে DNS অনুরোধ।');
      if(c.dns!==D||!sameSubnet(c.ip,D,p))return fail('dns','DNS সার্ভারের ঠিকানা বা সাবনেট ঠিক নেই। এই মডেলে DNS স্থানীয় নেটওয়ার্কে সরাসরি পৌঁছাতে হবে।');
      if(c.target==='dns'&&(c.protocol!=='UDP'||port!==53))return fail('service','এই মডেলে DNS অনুরোধের জন্য UDP 53 দিন।');
      step('DNS',`example.test = ${W} (কল্পিত ঠিকানা)।`);
      if(c.target==='dns')return success('DNS থেকে IP ঠিকানা পাওয়া গেছে।');
    }
    if(c.target==='local'){
      if(!sameSubnet(c.ip,L,p))return fail('subnet','স্থানীয় সার্ভারটি আপনার সাবনেটের বাইরে। এই মডেলে স্থানীয় যোগাযোগ সরাসরি হয়।');
      step('LAN server',`${L} ঠিকানায় পৌঁছেছে।`);
    }else{
      if(c.gateway!==R||!sameSubnet(c.ip,R,p))return fail('gateway','বাইরের নেটওয়ার্কে যেতে সঠিক ও পৌঁছানো যায় এমন গেটওয়ে দরকার।');
      step('Router',`${R} দিয়ে বাইরের নেটওয়ার্কের পথে।`);
      step('WAN',`${W} ঠিকানার কল্পিত সার্ভারে পৌঁছেছে।`);
    }
    if(c.protocol==='ICMP'){step('ICMP','Echo Reply এসেছে। কোনো TCP বা UDP পোর্ট ব্যবহার হয়নি।');return success('যোগাযোগ সফল। এটি শুধু IP স্তরে পৌঁছানোর পরীক্ষা, ওয়েব সার্ভিস চালু আছে কি না তার প্রমাণ নয়।');}
    const expected=c.target==='local'?80:443;
    if(c.protocol!=='TCP'||port!==expected)return fail('service',`সার্ভারে পৌঁছানো গেছে, কিন্তু নির্বাচিত সার্ভিসটি এই মডেলে চালু নেই। ${c.target==='local'?'HTTP TCP 80':'HTTPS TCP 443'} ব্যবহার করুন।`);
    step(c.target==='local'?'HTTP':'HTTPS',`TCP ${port} সার্ভিস থেকে উত্তর এসেছে।`);return success('নির্বাচিত সার্ভিসের সঙ্গে যোগাযোগ সফল।');
  }
  function meetsGoal(id,c,r){const g=scenarios[id]?.goal;return !!(g&&r.ok&&c.target===g.target&&c.protocol===g.protocol&&(g.protocol==='ICMP'||String(c.port)===g.port)&&(!g.dhcp||(c.assigned===true&&Object.entries(lease).every(([k,v])=>c[k]===v))));}
  return {ipNumber,sameSubnet,subnet,addressType,simulate,scenario,scenarios,meetsGoal,base,lease};
})();
if(typeof module!=='undefined')module.exports=CyberNetwork;
