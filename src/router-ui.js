'use strict';
(function(){
 const m=CyberRouter,$=id=>document.getElementById(id),bn=n=>String(n).replace(/[0-9]/g,x=>"০১২৩৪৫৬৭৮৯"[Number(x)]),storage="cyberlab.router.completed.v1";
 let s=m.initial(),step="router",guided=true,completed=new Set();
 try{const saved=JSON.parse(localStorage.getItem(storage)||"[]");if(Array.isArray(saved))completed=new Set(saved.filter(id=>m.ids.includes(id)));}catch{}
 function put(id,v){$(id).textContent=v}
 function view(focus=false){
 const d=m.derive(s),sec=m.security[s.security];
 for(const id of m.ids)if(d.goals[id])completed.add(id);
 try{localStorage.setItem(storage,JSON.stringify([...completed]))}catch{}
 put("r-count",bn(completed.size)+" / ৩");$("r-progress").value=completed.size;
 $("r-guided").setAttribute("aria-pressed",String(guided));$("r-free").setAttribute("aria-pressed",String(!guided));
 $("r-guided").classList.toggle("alt",!guided);$("r-free").classList.toggle("alt",guided);
 document.querySelectorAll("[data-panel]").forEach(p=>p.hidden=guided&&p.dataset.panel!==step);
 document.querySelectorAll("[data-step]").forEach(b=>{if(b.dataset.step===step)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current");b.textContent=({"router":"১। রাউটার","wifi":"২। ওয়াইফাই","vpn":"৩। ভিপিএন"})[b.dataset.step]+(completed.has(b.dataset.step)?" ✓":"");});
 $("r-dhcp").checked=s.dhcp;$("r-nat").checked=s.nat;$("r-guest").checked=s.guest;$("r-vpn").checked=s.vpn;$("r-security").value=s.security;
 put("r-phone",s.phone||"আইপি পায়নি");put("r-ssid-map",s.ssid);put("r-router-map","DHCP "+(s.dhcp?"চালু":"বন্ধ")+" · NAT "+(s.nat?"চালু":"বন্ধ"));
 put("r-online",d.online?"সংযোগ আছে":"সংযোগ নেই");put("r-public",d.online?"WAN: 203.0.113.10":"বাইরের পথ নেই");
 put("r-lease",s.phone||"এখনো পায়নি");put("r-dns",s.phone?"192.168.10.1 (রাউটারের DNS ফরওয়ার্ডার)":"এখনো পায়নি");
 put("r-security-label",sec.label);put("r-crypto",sec.crypto);put("r-security-note",sec.note);put("r-guest-result",d.guestReach);
 put("r-exit-ip",d.publicIP||"সংযোগ নেই");put("r-tunnel",d.tunnel?"চালু: ল্যাপটপ থেকে ভিপিএন সার্ভার পর্যন্ত":"সক্রিয় নয়");
 const path=$("r-path");path.replaceChildren();const names=d.online?(d.tunnel?["ল্যাপটপ","রাউটার","আইএসপি","ভিপিএন সার্ভার","HTTPS ওয়েবসাইট"]:["ল্যাপটপ","রাউটার","আইএসপি","HTTPS ওয়েবসাইট"]):["ল্যাপটপ","রাউটার","বাইরের যোগাযোগ বন্ধ"];
 names.forEach((name,i)=>{if(i){const arrow=document.createElement("span");arrow.textContent="→";arrow.setAttribute("aria-hidden","true");path.append(arrow);}const node=document.createElement("span");node.textContent=name;if(d.tunnel&&i<=3)node.className="r-tunnel-node";path.append(node);});
 put("r-task-router",d.goals.router?"কাজ সম্পন্ন। চাইলে NAT বন্ধ করে ইন্টারনেটের অবস্থা দেখুন।":!s.seenFail?(s.dhcp?"আজকের কাজ: DHCP বন্ধ করুন। তারপর নতুন মোবাইলের আইপি নিন।":"এবার নতুন মোবাইলের আইপি নিন।"):(s.dhcp?"এবার আবার নতুন মোবাইলের আইপি নিন।":"DHCP চালু করুন, তারপর আবার আইপি নিন।"));
 put("r-task-wifi",d.goals.wifi?"কাজ সম্পন্ন। এবার SSID বা অতিথি নেটওয়ার্ক পরীক্ষা করতে পারেন।":!s.seenWpa2?"আজকের কাজ: WPA2 Personal নির্বাচন করুন এবং ব্যাখ্যা পড়ুন।":"এবার WPA3 Personal নির্বাচন করুন এবং পার্থক্য পড়ুন।");
 put("r-task-vpn",d.goals.vpn?"কাজ সম্পন্ন। এবার দুই পথের পার্থক্য নিজের ভাষায় বলুন।":!d.online?"আগে রাউটারের NAT চালু করুন।":!s.seenDirect?"আজকের কাজ: ভিপিএন বন্ধ রেখে ওয়েব যোগাযোগ পরীক্ষা করুন।":"ভিপিএন চালু করে আবার ওয়েব যোগাযোগ পরীক্ষা করুন।");
 $("r-next").hidden=!guided||step==="vpn"||!d.goals[step];
 if(focus){$("r-title-"+step).focus();$("r-title-"+step).scrollIntoView({block:"start"});}
 }
 function dispatch(k,v){s=m.transition(s,k,v);view();put("r-feedback",s.last||"আবার পরীক্ষা করুন।");}
 for(const [id,k] of [["r-dhcp","dhcp"],["r-nat","nat"],["r-guest","guest"],["r-vpn","vpn"]])$(id).addEventListener("change",e=>dispatch(k,e.target.checked));
 $("r-security").addEventListener("change",e=>dispatch("security",e.target.value));$("r-name").addEventListener("click",()=>{dispatch("ssid",$("r-ssid").value);$("r-ssid").value=s.ssid});
 $("r-join").addEventListener("click",()=>dispatch("join"));$("r-browse").addEventListener("click",()=>dispatch("browse"));
 $("r-guided").addEventListener("click",()=>{guided=true;view(true)});$("r-free").addEventListener("click",()=>{guided=false;view(true)});
 document.querySelectorAll("[data-step]").forEach(b=>b.addEventListener("click",()=>{step=b.dataset.step;view(true)}));
 $("r-next").addEventListener("click",()=>{step=m.ids[m.ids.indexOf(step)+1];view(true);put("r-feedback","নতুন অনুশীলনের নির্দেশনা অনুসরণ করুন।")});
 $("r-reset").addEventListener("click",()=>{s=m.initial();$("r-ssid").value=s.ssid;view();put("r-feedback","সেটিংস আগের অবস্থায় ফিরেছে।")});
 view();
})();