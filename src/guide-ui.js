(function guideUI(){
 'use strict';
 const $=id=>document.getElementById(id),data=CyberGuideData,m=CyberNetwork,engine=CyberGuideEngine(m,data),storage='eh-cyberlab-network-v2';
 let state=engine.begin(data[0].id);
 function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
 function button(label,fn,alt=false){const b=el('button',label,alt?'btn alt':'btn');b.type='button';b.addEventListener('click',fn);return b;}
 function saved(){try{const v=JSON.parse(localStorage.getItem(storage)||'[]');return Array.isArray(v)?v:[];}catch{return [];}}
 function mark(id){try{localStorage.setItem(storage,JSON.stringify([...new Set([...saved(),id])]));}catch{}document.dispatchEvent(new CustomEvent('cyberlab:guided-complete',{detail:id}));}
 function change(action,value){const prev=state.stage;state=engine.act(state,action,value);if(state.stage==='done'&&prev!=='done')mark(state.id);render(true);}
 function load(id){state=engine.begin(id);render(true);}
 function fact(label,value){const d=el('div',undefined,'guide-fact');d.append(el('span',label),el('strong',value));return d;}
 function render(focus=false){
 const l=data.find(x=>x.id===state.id),i=data.indexOf(l),c=state.config,done=state.stage==='done',list=$('guide-list'),body=$('guide-card');list.replaceChildren();
 for(const [j,item] of data.entries()){const b=button(`${j+1}। ${item.name}${saved().includes(item.id)?' ✓':''}`,()=>load(item.id),item.id!==state.id);b.setAttribute('aria-pressed',String(item.id===state.id));list.append(b);}
 $('guide-count').textContent=`অনুশীলন ${i+1} / ${data.length}`;
 body.replaceChildren();
 const heading=el('h3',l.name);heading.id='guide-step-title';heading.tabIndex=-1;body.append(heading,el('p',l.meaning),el('h4','আজকের কাজ'),el('p',l.task));
 const diagram=el('div',undefined,'guide-diagram');
 diagram.append(fact('আপনার কম্পিউটার',c.ip||'এখনো IP নেই'));
 if(l.id==='dhcp'){diagram.append(el('span','↔','guide-arrow'),fact('DHCP সার্ভার','ঠিকানা দেয়'));}
 else if(l.id==='local'){diagram.append(el('span','↔','guide-arrow'),fact('সুইচ','একই অফিসের নেটওয়ার্ক'),el('span','↔','guide-arrow'),fact('অফিসের সার্ভার','192.168.1.20'));}
 else if(l.id==='dns'){diagram.append(el('span','↔','guide-arrow'),fact('DNS','নাম থেকে IP খোঁজে'));}
 else{diagram.append(el('span','↔','guide-arrow'),fact('রাউটার','বাইরের নেটওয়ার্কের পথ'),el('span','↔','guide-arrow'),fact('বাইরের সার্ভার','203.0.113.10'));}
 body.append(diagram,el('p',l.id==='dhcp'?'প্রথমে DHCP থেকে ঠিকানা পাওয়া যাবে। এরপর অফিসের সার্ভার 192.168.1.20 এর সঙ্গে যোগাযোগ পরীক্ষা করবেন।':l.id==='dns'?'DNS শুধু ঠিকানা খুঁজে দেয়। তারপর রাউটার দিয়ে ওয়েব সার্ভারে যোগাযোগ হবে।':'ছবিটি শেখার জন্য সরল করা হয়েছে। আসল কোনো ডিভাইসে যোগাযোগ করা হচ্ছে না।','small'));
 const action=el('div',undefined,'guide-action');action.append(el('h4',done?'আমি কী শিখলাম?':state.stage==='fix'?'এবার ভুলটি ঠিক করুন':state.stage==='test'?'এবার পরীক্ষা করুন':'প্রথমে যা করবেন'));
 if(state.result){const out=el('p',state.result.ok?'যোগাযোগ সফল। '+(done?l.after:state.result.message):'যোগাযোগ হয়নি। '+state.result.message,state.result.ok?'guide-success':'guide-error');out.setAttribute('role','status');action.append(out);}
 if(done){action.append(el('p',l.takeaway));const real=el('details');real.append(el('summary','নিজের কম্পিউটারে কীভাবে দেখবেন?'),el('p',l.real));action.append(real);if(i+1<data.length)action.append(button('পরের অনুশীলন',()=>load(data[i+1].id)));else{action.append(el('p','এটি শেষ নির্দেশিত অনুশীলন। অন্য অনুশীলনগুলো বাকি থাকলে সেগুলোও করুন। এরপর নিজে অনুশীলন করতে পারেন।'),button('নিজে অনুশীলন করুন',()=>{$('mode-practice').click();}));}action.append(button('আবার চেষ্টা করুন',()=>load(l.id),true));}
 else if(l.field==='dhcp'&&state.stage==='start'){action.append(el('p','কোনো ঘরে কিছু লিখবেন না। নিচের বোতামটি চাপুন।'),button('DHCP দিয়ে IP ঠিকানা নিন',()=>change('lease')));}
 else if(state.stage==='fix'){action.append(el('p',l.fix),el('p',`${l.fieldName}: ${c[l.field]}`));const opts=el('div',undefined,'guide-options');for(const choice of l.choices)opts.append(button(choice,()=>change('choose',choice),true));action.append(opts);}
 else{if(l.field==='dhcp'){const facts=el('div',undefined,'guide-settings');facts.append(fact('IP',c.ip),fact('Subnet Mask','255.255.255.0'),fact('Gateway',c.gateway),fact('DNS',c.dns));action.append(el('p','খেয়াল করুন, চারটি তথ্য নিজে থেকেই এসেছে। কোনো ফর্ম পূরণ করার দরকার নেই।'),facts);}else{action.append(el('p',`${l.fieldName}: ${c[l.field]}${l.id==='local'?' /25':''}`),el('p',state.stage==='start'?'এখন কিছু বদলাবেন না। আগে পরীক্ষা করে দেখুন।':'আপনার বেছে নেওয়া সেটিংস দিয়ে আবার পরীক্ষা করুন।'));}action.append(button('যোগাযোগ পরীক্ষা করুন',()=>change('test')));}
 body.append(action);
 if(focus){heading.focus({preventScroll:true});const target=action.querySelector('button');if(target)target.focus({preventScroll:true});action.scrollIntoView({block:'nearest'});}
 }
 function mode(guided){$('guided-learning').hidden=!guided;$('independent-practice').hidden=guided;$('mode-guided').setAttribute('aria-pressed',String(guided));$('mode-practice').setAttribute('aria-pressed',String(!guided));if(guided){render();$('guide-step-title').focus({preventScroll:true});}else{$('exercise').focus({preventScroll:true});}}
 $('mode-guided').addEventListener('click',()=>mode(true));$('mode-practice').addEventListener('click',()=>mode(false));
 $('open-network').addEventListener('click',()=>mode(true));document.addEventListener('cyberlab:practice-complete',()=>render());render();
})();
