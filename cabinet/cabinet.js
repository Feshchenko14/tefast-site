/* TEFAST B2B-кабінет (прототип). Дані зберігаються в localStorage браузера. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=n=>Math.round(n).toLocaleString('uk-UA').replace(/ /g,' ')+' ₴';
const D=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d.toISOString()};
const fd=i=>new Date(i).toLocaleDateString('uk-UA',{day:'2-digit',month:'2-digit',year:'numeric'});
const fdm=i=>new Date(i).toLocaleDateString('uk-UA',{day:'numeric',month:'short'});
const dd=i=>Math.round((new Date(i)-new Date())/864e5);
const KEY='tefast-cab-v3';
const ICO={home:'<path d="M3 11 12 3l9 8v10H3z"/><path d="M9 21v-7h6v7"/>',cat:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',bolt:'<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>',cart:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.4 12h11l2-8H6"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',news:'<path d="M4 5h13v14H5a1 1 0 0 1-1-1zM17 9h3v9a1 1 0 0 1-1 1h-2M7 9h7M7 13h7"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',dl:'<path d="M12 3v12m0 0-4-4m4 4 4-4M4 21h16"/>',print:'<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m4 12 5 5L20 6"/>',alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.01"/>',out:'<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',repeat:'<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>',heart:'<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>',filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]||''}</svg>`;
const GICO={'Двері':'cat','Двигуни':'bolt'};

/* ---------- умови кабінету ---------- */
const ACC={name:'СТО «Автотех Київ»',code:'B2B-0147',edrpou:'44123456',mgr:{name:'Олена Мельник',phone:'+380 50 000 00 00',mail:'b2b@tefast.example'},min:5000,defer:14,limit:400000};
const DISC={def:.18,'Кузов':.20,'Колеса':.14,'Двигуни':.12,'Електрика':.18,'Гальмівна система':.22,'Двері':.20,"Інтер'єр і салон":.18,'Охолодження':.18,'Підвіска і трансмісія':.22,'Сайлентблоки та запчастини для ТО':.25};
const disc=p=>DISC[p.grp]??DISC.def;
const price=p=>Math.round(p.price*(1-disc(p)));
const P=id=>PRODUCTS.find(p=>p.id===id);

/* ---------- материнська картка: плаваючий сайлентблок (приклад) ---------- */
const SBIMG='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" fill="#F3F3F4"/><circle cx="120" cy="90" r="64" fill="#3A393F"/><circle cx="120" cy="90" r="50" fill="#55545B"/><circle cx="120" cy="90" r="34" fill="#2B2A2F"/><circle cx="120" cy="90" r="19" fill="#C0C0C0"/><circle cx="120" cy="90" r="9" fill="#29282D"/><path d="M62 90a58 58 0 0 1 22-45" stroke="#8a8991" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/></svg>');
const SBPN=['1044185-00-A','1044185-00-B','1075362-00-A','1075362-00-B','1044186-00-A','1124431-00-A','1124431-00-B','1090725-00-A','1090725-00-C','1131203-00-A'];
const SBN='Сайлентблок плавающий Tesla Model 3';
SBPN.forEach((pn,i)=>PRODUCTS.push({id:'sb-'+pn,name:SBN+' '+pn,pn,code:'TF-'+(40210+i*7),type:'Оригінал',cond:'Новий',models:['Model 3'],grp:'Сайлентблоки та запчастини для ТО',sub:'Сайлентблоки',price:i===9?1570:1450,stock:970,badge:'',img:SBIMG,side:'Передня підвіска',w:'0,35 кг',hit:i===1,hid:1,desc:'Плаваючий сайлентблок переднього важеля Tesla Model 3 (2018–2023). Деталь однакова для всіх партномерів у картці: різниця лише в артикулі виробника.'}));
const MOTHER={id:'sb-m',name:SBN,pn:'',pnAll:SBPN.join(' '),vars:SBPN.map(x=>'sb-'+x),def:'sb-1044185-00-B',type:'Оригінал',cond:'Новий',models:['Model 3'],grp:'Сайлентблоки та запчастини для ТО',sub:'Сайлентблоки',price:1450,stock:970,img:SBIMG,side:'Передня підвіска',w:'0,35 кг',desc:'Плаваючий сайлентблок переднього важеля Tesla Model 3 (2018–2023). Одна деталь продається під десятьма партномерами: обирайте той, що вказаний у вашому замовленні. Залишок спільний для всіх варіантів.'};
const ORST=['Новий','В обробці','Відправлено','Виконано'];
const STC={'Новий':'b-info','В обробці':'b-warn','Відправлено':'b-y','Виконано':'b-ok','Скасовано':'b-bad'};

/* ---------- стан ---------- */
function seed(){
 const mk=(n,ago,st,paid,idx)=>{const items=idx.map(([i,q])=>({id:PRODUCTS[i].id,q,price:price(PRODUCTS[i])}));return{id:'TF-'+n,date:D(-ago),status:st,paid,due:D(-ago+ACC.defer),pay:'defer',del:'Нова пошта',city:'Київ, відділення №42',items,hist:[],cp:['ТОВ «Автотех Київ»','ФОП Коваленко А. В.'][n%2],emp:['Андрій Коваленко','Ірина Бондар'][n%2],ttn:['Відправлено','Виконано'].includes(st)?'2045'+(1000000+n*137):'',rcp:{name:'Андрій Коваленко',phone:'+380 67 000 00 00'},dpay:'Безкоштовна доставка',fav:n%3===0}};
 const o=[mk(1048,1,'Новий',false,[[3,2],[20,4],[41,1]]),mk(1046,3,'В обробці',false,[[7,6],[20,2]]),mk(1041,8,'Відправлено',false,[[12,4],[30,3],[20,2],[3,1]]),mk(1037,15,'Виконано',false,[[8,10],[14,5],[20,3]]),mk(1033,22,'Виконано',false,[[0,1],[18,2],[44,6]]),mk(1029,30,'Виконано',true,[[25,8],[3,4],[44,2]]),mk(1022,44,'Виконано',true,[[9,3],[33,12],[14,2],[3,1]]),mk(1015,60,'Скасовано',false,[[5,1]])];
 o[4].due=D(-22+ACC.defer);o[1].city='';o[1].rcp=null;o[1].dpay='';
 o.forEach(x=>{const k=ORST.indexOf(x.status);x.hist=ORST.slice(0,k+1).map((s,i)=>({s,t:new Date(new Date(x.date).getTime()+i*864e5).toISOString()}));if(x.status==='Скасовано')x.hist=[{s:'Новий',t:x.date},{s:'Скасовано',t:x.date}]});
 return{in:false,cart:[],orders:o,prof:{name:ACC.name,edrpou:ACC.edrpou,iban:'UA21 3223 1300 0002 6007 2335 6600 1',contact:'Андрій Коваленко',phone:'+380 67 000 00 00',mail:'sto@avtotech.example',addr:[{t:'Київ, пр-т Берестейський, 14, відділення НП №42',main:1},{t:'Київ, вул. Автозаводська, 7 (склад СТО)'}]},set:{mail:true,debt:true,stock:false,price:true},read:[]};
}
let S;try{S=JSON.parse(localStorage.getItem(KEY))||seed()}catch(e){S=seed()}
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const otot=o=>o.items.reduce((s,i)=>s+i.q*i.price,0);
const live=o=>o.status!=='Скасовано';
const overdue=o=>live(o)&&!o.paid&&dd(o.due)<0;
const credit=()=>{const u=S.orders.filter(o=>live(o)&&!o.paid),used=u.reduce((s,o)=>s+otot(o),0),od=S.orders.filter(overdue).reduce((s,o)=>s+otot(o),0);return{used,od,avail:Math.max(0,ACC.limit-used)}};
const cartSum=()=>S.cart.reduce((s,c)=>s+c.q*price(P(c.id)),0);
const cartQty=()=>S.cart.reduce((s,c)=>s+c.q,0);
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2200)};
const img=p=>`<img class="im" src="${esc(p.img)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='../logo.png'">`;
function cartAdd(id,q=1){const p=P(id);if(!p||p.stock<1)return false;const c=S.cart.find(x=>x.id===id);if(c)c.q=Math.min(p.stock,c.q+q);else S.cart.push({id,q:Math.min(p.stock,q)});save();badges();return true}
function badges(){const n=cartQty();$$('[data-cn]').forEach(e=>{e.textContent=n;e.style.display=n?'':'none'});const b=$('#cbar');if(!b)return;const on=n&&route()!=='cart';b.classList.toggle('on',!!on);if(on){const s=cartSum(),m=ACC.min;$('#cbi').innerHTML=`<b>${money(s)}</b> <small>${S.cart.length} поз. · ${n} шт.</small>`;const mn=$('#cbm');mn.className='mn'+(s<m?' no':'');mn.textContent=s<m?`До мін. замовлення ще ${money(m-s)}`:'Мін. замовлення досягнуто'}}
const route=()=>(location.hash.replace(/^#\/?/,'').split('?')[0])||'dash';
const nav=h=>{location.hash='#/'+h};
const copy=t=>{navigator.clipboard&&navigator.clipboard.writeText(t);toast('Скопійовано: '+t)};

/* ---------- каркас ---------- */
const NAVS=[['dash','Головна','home'],['catalog','Каталог','cat'],['cart','Кошик','cart'],['orders','Мої замовлення','list'],['news','Новини та інструкції','news'],['profile','Профіль і умови','user']];
function shell(){
 const r=route(),c=credit(),pct=Math.min(100,c.used/ACC.limit*100);
 $('#app').innerHTML=`<div class="app"><aside class="side" id="side">
  <div class="brand"><img src="../logo.png" alt="TEFAST"><div><b>TEFAST</b><small>B2B-кабінет</small></div></div>
  <nav class="nav" aria-label="Розділи кабінету">${NAVS.map(([k,l,i])=>`<a href="#/${k}" class="${r===k?'on':''}">${ic(i)}${l}${k==='cart'?'<span class="bd" data-cn></span>':''}</a>`).join('')}<div class="sep"></div><a href="#/out" id="out">${ic('out')}Вийти</a></nav>
  <div class="mgr"><small>Ваш менеджер</small><b>${ACC.mgr.name}</b><a href="tel:${ACC.mgr.phone.replace(/\s/g,'')}">${ACC.mgr.phone}</a><span>${ACC.mgr.mail}</span></div></aside>
  <div class="main"><header class="top"><button class="burger" id="bg" aria-label="Меню">${ic('menu')}</button>
   <div class="gs">${ic('search')}<input id="gq" autocomplete="off" placeholder="Пошук за артикулом або назвою" aria-label="Пошук за артикулом"><kbd>/</kbd><div class="dd" id="dd"></div></div>
   <div class="tright"><button class="cartbtn" id="cb">${ic('cart')}<span class="mono" id="ct">${money(cartSum())}</span><span class="n" data-cn></span></button>
   <div class="who"><i>${ACC.name.replace(/[«»]/g,'').slice(4,5)}</i><span>${esc(S.prof.name)}<small>${ACC.code}</small></span></div></div></header>
  <div class="lim ${c.od?'bad':''}"><span>Узгоджений ліміт: <b class="ok">${money(ACC.limit)}</b></span><span>Використано: <b>${money(c.used)}</b></span><span>Доступно: <b class="ok">${money(c.avail)}</b></span>${c.od?`<span>Прострочена заборгованість: <b class="no">${money(c.od)}</b></span>`:''}<div class="bar" title="${Math.round(pct)}% ліміту"><i style="width:${pct}%"></i></div><a href="#/orders?f=unpaid">Платежі</a></div>
  <main class="view" id="view" tabindex="-1"></main></div>
  <div class="cbar" id="cbar"><div id="cbi"></div><span id="cbm" class="mn"></span><a class="btn btn-y" href="#/cart">Перейти до кошика</a></div></div>
  <div class="ov" id="ov"></div><aside class="dr" id="dr" aria-label="Деталі"></aside><div class="docov" id="docov"></div>`;
 $('#out').onclick=e=>{e.preventDefault();S.in=false;save();boot()};
 $('#cb').onclick=()=>nav('cart');
 $('#bg').onclick=()=>$('#side').classList.toggle('on');
 $('#ov').onclick=closeDr;
 $$('.nav a').forEach(a=>a.addEventListener('click',()=>$('#side').classList.remove('on')));
 gsearch();badges();
}
function gsearch(){
 const q=$('#gq'),dd=$('#dd');
 const hit=t=>{t=t.trim().toLowerCase();return t?PRODUCTS.filter(p=>(p.pn+' '+p.name+' '+p.sub).toLowerCase().includes(t)):[]};
 q.oninput=()=>{const L=hit(q.value);dd.classList.toggle('on',!!q.value.trim());dd.innerHTML=L.length?L.slice(0,6).map(p=>`<div class="r"><img src="${esc(p.img)}" alt="" onerror="this.src='../logo.png'"><div><b>${esc(p.name)}</b><small>${p.pn} · ${p.stock?p.stock+' шт.':'немає'}</small></div><b>${money(price(p))}</b><button class="add" data-a="${p.id}" ${p.stock?'':'disabled'} aria-label="В кошик">${ic('plus')}</button></div>`).join('')+`<a class="all" href="#/catalog" data-q="${esc(q.value)}">Усі результати (${L.length}) →</a>`:`<div class="none">Нічого не знайдено за «${esc(q.value)}»</div>`};
 dd.onclick=e=>{const a=e.target.closest('[data-a]');if(a){cartAdd(a.dataset.a);toast('Додано в кошик');shell2();return}const l=e.target.closest('.all');if(l){C.q=l.dataset.q;C.page=0;dd.classList.remove('on');q.value=''}};
 q.onkeydown=e=>{if(e.key==='Enter'&&q.value.trim()){C.q=q.value.trim();C.page=0;q.value='';dd.classList.remove('on');if(route()==='catalog')view();else nav('catalog')}if(e.key==='Escape'){dd.classList.remove('on');q.blur()}};
 document.onkeydown=e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();q.focus()}};
 document.onclick=e=>{if(!e.target.closest('.gs'))dd.classList.remove('on')};
}
function shell2(){const t=$('#ct');if(t)t.textContent=money(cartSum());badges()}
function openDr(h,w){$('#dr').classList.toggle('wide',!!w);$('#dr').innerHTML=h;$('#dr').classList.add('on');$('#ov').classList.add('on')}
function closeDr(){$('#dr').classList.remove('on');$('#ov').classList.remove('on')}

/* ---------- головна ---------- */
function dash(){
 const c=credit(),pct=Math.min(100,c.used/ACC.limit*100),ds=Object.values(DISC),unp=S.orders.filter(o=>live(o)&&!o.paid).sort((a,b)=>new Date(a.due)-new Date(b.due));
 const last=S.orders.slice().sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,5);
 return`<div class="ph"><h1>Вітаємо, ${esc(S.prof.contact.split(' ')[0])}</h1><p>${esc(S.prof.name)} · код клієнта ${ACC.code}</p></div>
 <section class="card"><div class="ch"><h3 style="margin:0">Ви часто замовляєте</h3><a href="#/catalog">Весь каталог</a></div><div class="fav">${freq().map(f=>{const p=f.p;return`<div class="fc"><img src="${esc(p.img)}" alt="" onerror="this.onerror=null;this.src='../logo.png'"><div class="fb"><b title="${esc(p.name)}">${esc(p.name)}</b><small class="mono">${p.pn}</small><small>Замовляли ${f.n} ${f.n===1?'раз':f.n<5?'рази':'разів'} · ${fdm(f.last)}</small></div><div class="ff"><span class="pr"><b>${money(price(p))}</b></span><button class="add" data-fa="${p.id}" ${p.stock?'':'disabled'} aria-label="В кошик">${ic('cart')}</button></div></div>`}).join('')}</div></section>
 <div class="dash"><div class="stk">
  <section class="card"><div class="ch"><h3 style="margin:0">Найближчі платежі</h3><a href="#/orders?f=unpaid">Усі неоплачені</a></div>
   ${unp.length?unp.slice(0,5).map(o=>{const d=dd(o.due),od=d<0;return`<div class="pay ${od?'od':''}"><div class="dt">${new Date(o.due).getDate()}<small>${new Date(o.due).toLocaleDateString('uk-UA',{month:'short'})}</small></div><div><b>${o.id}</b><small class="s">${od?`Прострочено на ${-d} дн.`:d===0?'Сьогодні останній день':`Залишилось ${d} дн.`} · від ${fd(o.date)}</small></div><b class="pr">${money(otot(o))}</b><button class="btn btn-l btn-s" data-doc="${o.id}|invoice">Рахунок</button></div>`}).join(''):'<div class="empty"><b>Боргів немає</b>Усі замовлення оплачено</div>'}</section>
  <section class="card"><div class="ch"><h3 style="margin:0">Останні замовлення</h3><a href="#/orders">Уся історія</a></div><div class="tw"><table class="t"><thead><tr><th>№</th><th>Дата</th><th class="r">Сума</th><th>Статус</th><th>Оплата</th></tr></thead><tbody>${last.map(o=>`<tr data-row="${o.id}"><td><b>${o.id}</b></td><td>${fd(o.date)}</td><td class="r pr"><b>${money(otot(o))}</b></td><td>${stb(o)}</td><td>${payb(o)}</td></tr>`).join('')}</tbody></table></div></section>
 </div><div class="stk">
  <section class="card"><div class="ch"><h3 style="margin:0">Новини</h3><a href="#/news">Усі</a></div><div class="news">${NEWS.slice(0,3).map(n=>`<a class="nw" href="#/news"><small>${n.d}</small><b>${n.t}</b></a>`).join('')}</div></section>
 </div></div>`}
const stb=o=>`<span class="badge ${STC[o.status]}">${o.status}</span>`;
const payb=o=>!live(o)?'<span class="badge b-mut">—</span>':o.paid?'<span class="badge b-ok">Оплачено</span>':overdue(o)?`<span class="badge b-bad">Прострочено ${-dd(o.due)} дн.</span>`:`<span class="badge b-warn">До ${fdm(o.due)}</span>`;
function freq(){const m={};S.orders.filter(live).forEach(o=>o.items.forEach(i=>{const p=P(i.id);if(!p)return;const x=m[i.id]||(m[i.id]={p,n:0,last:o.date});x.n++;if(new Date(o.date)>new Date(x.last))x.last=o.date}));return Object.values(m).filter(x=>x.p.stock>0&&!x.p.vars).sort((a,b)=>b.n-a.n||new Date(b.last)-new Date(a.last)).slice(0,6)}
function bindDash(){$$('[data-fa]').forEach(b=>b.onclick=()=>{if(cartAdd(b.dataset.fa,1)){b.classList.add('done');b.innerHTML=ic('check');setTimeout(()=>{b.classList.remove('done');b.innerHTML=ic('cart')},900);toast('Додано в кошик');shell2()}})}

/* ---------- каталог ---------- */
const C={m:'all',g:null,s:null,q:'',kind:'all',stock:false,sort:'name',page:0,per:25};
const MODELS=[['Model 3','img/model-3.jpg','2018–2023'],['Model Y','img/model-y.jpg','2020–2024'],['Model S','img/model-s.jpg','2012–2016']];
const ALL=PRODUCTS.filter(p=>!p.hid).concat([MOTHER]);
const kindOf=p=>p.cond==='Б/В'?'bu':p.type==='Оригінал'?'or':'an';
const KL={or:['Оригінал','o'],an:['Аналог','a'],bu:['Б/в','u']};
const match=(p,q)=>q.toLowerCase().split(/\s+/).every(w=>(p.pn+' '+(p.pnAll||'')+' '+p.name+' '+p.sub+' '+p.grp).toLowerCase().includes(w));
const base=()=>ALL.filter(p=>(C.m==='all'||p.models.includes(C.m))&&(C.kind==='all'||kindOf(p)===C.kind)&&(!C.stock||p.stock>0)&&(!C.q||match(p,C.q)));
function list(){
 const L=base().filter(p=>(!C.g||p.grp===C.g)&&(!C.s||p.sub===C.s));
 const S2={name:(a,b)=>a.name.localeCompare(b.name,'uk'),pa:(a,b)=>price(a)-price(b),pd:(a,b)=>price(b)-price(a),st:(a,b)=>b.stock-a.stock,pn:(a,b)=>a.pn.localeCompare(b.pn)};
 return L.sort(S2[C.sort])}
function catalog(){return`<div class="ph"><h1>Каталог</h1><button class="btn btn-l" id="ex">${ic('dl')}Прайс CSV</button></div><div class="cr" id="cr"></div>`}
function drawCat(keep){
 const B=base(),cnt={},scnt={};B.forEach(p=>{cnt[p.grp]=(cnt[p.grp]||0)+1;scnt[p.grp+'|'+p.sub]=(scnt[p.grp+'|'+p.sub]||0)+1});
 const L=list(),pages=Math.max(1,Math.ceil(L.length/C.per));C.page=Math.min(C.page,pages-1);const rows=L.slice(C.page*C.per,C.page*C.per+C.per);
 const groups=TREE.map(t=>t.g).filter(g=>cnt[g]);
 const mcount=m=>ALL.filter(p=>m==='all'||p.models.includes(m)).length;

 const pool=ALL.filter(p=>(C.kind==='all'||kindOf(p)===C.kind)&&(!C.stock||p.stock>0)&&(!C.q||match(p,C.q)));
 const nm=(m,g,sb)=>pool.filter(p=>(!m||p.models.includes(m))&&(!g||p.grp===g)&&(!sb||p.sub===sb)).length;
 const gi=g=>`<svg viewBox="0 0 24 24" class="i" aria-hidden="true">${(window.GICON&&GICON[g])||ICO.cat}</svg>`;
 const nodes=MODELS.map(([m,im,y])=>{const open=C.m===m;return`<div class="tm"><button class="tn m ${open&&!C.g?'on':''}" data-n="${m}||"><img src="../${im}" alt=""><span>Tesla ${m}<small>${y}</small></span><em>${nm(m)}</em><b class="ch2 ${open?'o':''}">›</b></button>${open?`<div class="tg">${TREE.map(t=>t.g).filter(g=>nm(m,g)).map(g=>{const go=C.g===g;return`<button class="tn g ${go&&!C.s?'on':''}" data-n="${m}|${esc(g)}|">${gi(g)}<span>${esc(g)}</span><em>${nm(m,g)}</em><b class="ch2 ${go?'o':''}">›</b></button>${go?`<div class="ts">${TREE.find(x=>x.g===g).s.filter(x=>nm(m,g,x)).map(x=>`<button class="tn s ${C.s===x?'on':''}" data-n="${m}|${esc(g)}|${esc(x)}"><span>${esc(x)}</span><em>${nm(m,g,x)}</em></button>`).join('')}</div>`:''}`}).join('')}</div>`:''}</div>`}).join('');
 const crumb=[['Усі товари',''],...(C.m!=='all'?[['Tesla '+C.m,'']]:[]),...(C.g?[[C.g,'']]:[]),...(C.s?[[C.s,'']]:[])];
 $('#cr').innerHTML=`<aside class="card tree2"><button class="tn all ${C.m==='all'?'on':''}" data-n="all||">${ic('cat')}<span>Всі товари</span><em>${pool.length}</em></button><div class="tl2">Автомобіль і розділ</div>${nodes}</aside>
 <section style="display:grid;gap:12px;min-width:0;grid-template-columns:minmax(0,1fr)">
  <div class="tool"><div class="sr">${ic('search')}<input class="inp" id="cq" value="${esc(C.q)}" placeholder="Артикул або назва, напр. 1043-02-D або бампер" aria-label="Пошук у каталозі"></div>
   <select class="inp" id="ck" aria-label="Стан"><option value="all">Усі стани</option><option value="or"${C.kind==='or'?' selected':''}>Оригінал, новий</option><option value="an"${C.kind==='an'?' selected':''}>Аналог, новий</option><option value="bu"${C.kind==='bu'?' selected':''}>Б/в</option></select>
   <select class="inp" id="cs" aria-label="Сортування">${[['name','За назвою'],['pa','Ціна ↑'],['pd','Ціна ↓'],['st','Залишок ↓'],['pn','Артикул']].map(([k,l])=>`<option value="${k}"${C.sort===k?' selected':''}>${l}</option>`).join('')}</select>
   <label class="tgl"><input type="checkbox" id="cst" ${C.stock?'checked':''}>Лише в наявності</label><span style="margin-left:auto;color:var(--mut)">Знайдено: <b style="color:var(--ink)">${L.length}</b> · клік по товару — опис і характеристики</span></div>
  <div class="crumb">${crumb.map((c,i)=>i<crumb.length-1?`<span>${esc(c[0])}</span><span>/</span>`:`<b>${esc(c[0])}</b>`).join('')}</div>
  <div class="card" style="padding:4px 4px 10px"><div class="tw"><table class="t ct"><thead><tr><th>Фото</th><th>Назва</th><th>Артикул</th><th class="r">Ваша ціна</th><th class="r">РРЦ</th><th>Залишок</th><th class="r">Кількість</th></tr></thead><tbody>
  ${rows.map(p=>{const mom=!!p.vars,k=KL[kindOf(p)],st=p.stock>=10?['hi','В наявності · '+p.stock]:p.stock>0?['lo','Мало · '+p.stock]:['no','Немає'],d=Math.round(disc(p)*100);return`<tr class="rowp" data-pid="${p.id}" tabindex="0">
   <td class="c-img">${img(p)}</td><td class="c-nm"><div class="nm">${esc(p.name)}<small><span class="${k[1]}">${k[0]}</span><span>${esc(p.models.join(', '))}</span><span>${esc(p.sub)}</span></small></div></td>
   <td class="c-pn">${mom?`<span class="badge b-y">${p.vars.length} партномерів</span>`:`<span class="mono">${p.pn}</span> <button class="cp" data-cp="${p.pn}" aria-label="Копіювати артикул">${ic('copy')}</button>`}</td>
   <td class="r c-pr"><div class="p1 pr">${money(price(p))}<small>−${d}%</small></div></td><td class="r c-rrp rrp pr">${money(p.price)}</td>
   <td class="c-st"><span class="st ${st[0]}">${st[1]}</span></td>
   <td class="c-buy">${mom?`<div class="qc"><button class="btn btn-y btn-s" data-open="${p.id}">Обрати партномер</button></div>`:`<div class="qc"><div class="qty"><button data-q="-1" aria-label="Менше">−</button><input value="1" inputmode="numeric" aria-label="Кількість" data-max="${p.stock}"><button data-q="1" aria-label="Більше">+</button></div><button class="add" data-add="${p.id}" ${p.stock?'':'disabled'} aria-label="Додати в кошик">${ic('cart')}</button></div>`}</td></tr>`}).join('')||`<tr><td colspan="7"><div class="empty"><b>Нічого не знайдено</b>Змініть модель, розділ або пошуковий запит</div></td></tr>`}
  </tbody></table></div>
  <div class="pg"><span>Рядків на сторінці:</span><select id="cpp">${[25,50,100].map(n=>`<option${C.per===n?' selected':''}>${n}</option>`).join('')}</select><span>${L.length?C.page*C.per+1:0}–${Math.min(L.length,C.page*C.per+C.per)} із ${L.length}</span><button class="btn btn-l btn-s" data-pg="-1" ${C.page?'':'disabled'}>←</button><button class="btn btn-l btn-s" data-pg="1" ${C.page<pages-1?'':'disabled'}>→</button></div></div></section>`;
 bindCat(L);
 if(keep){const i=$('#cq');i.focus();i.setSelectionRange(keep,keep)}
}
function bindCat(L){
 const r=$('#cr'),re=()=>drawCat();
 r.onclick=e=>{
  const n=e.target.closest('[data-n]');if(n){const [m,g,sb]=n.dataset.n.split('|');if(m==='all'){C.m='all';C.g=C.s=null}else if(!g){if(C.m===m&&!C.g){C.m='all'}else C.m=m;C.g=C.s=null}else if(!sb){C.m=m;if(C.g===g&&!C.s)C.g=null;else C.g=g;C.s=null}else{C.m=m;C.g=g;C.s=C.s===sb?null:sb}C.page=0;return re()}
  const pg=e.target.closest('[data-pg]');if(pg){C.page+=+pg.dataset.pg;re();window.scrollTo({top:0});return}
  const cp=e.target.closest('[data-cp]');if(cp)return copy(cp.dataset.cp);
  const q=e.target.closest('[data-q]');if(q){const i=q.parentNode.querySelector('input'),mx=+i.dataset.max||999;i.value=Math.max(1,Math.min(mx,(+i.value||1)+ +q.dataset.q));return}
  const a=e.target.closest('[data-add]');if(a){const i=a.parentNode.querySelector('input'),n=Math.max(1,+i.value||1);if(cartAdd(a.dataset.add,n)){a.classList.add('done');a.innerHTML=ic('check');setTimeout(()=>{a.classList.remove('done');a.innerHTML=ic('cart')},900);shell2()}return}
  if(e.target.closest('.qty'))return;
  const o=e.target.closest('[data-open]'),row=e.target.closest('[data-pid]');if(o||row)prodDr((o||row).dataset.open||row.dataset.pid);
 };
 r.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('.qty input')){e.preventDefault();e.target.closest('.qc').querySelector('[data-add]').click()}else if(e.key==='Enter'&&e.target.matches('tr[data-pid]'))prodDr(e.target.dataset.pid)};
 r.onchange=e=>{const t=e.target;if(t.id==='ck'){C.kind=t.value;C.page=0;re()}else if(t.id==='cs'){C.sort=t.value;re()}else if(t.id==='cst'){C.stock=t.checked;C.page=0;re()}else if(t.id==='cpp'){C.per=+t.value;C.page=0;re()}else if(t.matches('.qty input')){const mx=+t.dataset.max||999;t.value=Math.max(1,Math.min(mx,+t.value||1))}};
 r.oninput=e=>{if(e.target.id==='cq'){C.q=e.target.value;C.page=0;drawCat(e.target.selectionStart)}};
 $('#ex').onclick=()=>{const rows=[['Артикул','Назва','Модель','Стан','Ціна B2B','РРЦ','Залишок']].concat(L.map(p=>[p.vars?p.pnAll:p.pn,p.name,p.models.join('/'),KL[kindOf(p)][0],price(p),p.price,p.stock]));const b=new Blob(['﻿'+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\n')],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='tefast-b2b-price.csv';a.click()};
}

/* ---------- картка товару (права панель) ---------- */
function prodDr(id,vsel,tab='d'){
 const p=ALL.find(x=>x.id===id)||P(id);if(!p)return;
 const mom=!!p.vars,v=mom?P(vsel||p.def):p,k=KL[kindOf(p)],d=Math.round(disc(p)*100),vp=price(v),save=v.price-vp;
 const st=v.stock>=10?['hi','В наявності · '+v.stock+' шт.']:v.stock>0?['lo','Мало · '+v.stock+' шт.']:['no','Немає в наявності'];
 const specs=[['Артикул',mom?v.pn:p.pn],...(mom?[['Внутрішній код',v.code]]:[]),['Тип',p.type],['Стан',p.cond],['Розділ',p.grp],['Підрозділ',p.sub],['Сторона',p.side||'—'],['Вага',p.w||'—'],['Сумісні моделі',p.models.join(', ')]];
 openDr(`<div class="hd"><div><h2>${esc(mom?p.name:p.name)}</h2><small class="mono" style="color:var(--mut)">${mom?v.pn:p.pn}</small></div><button class="btn btn-l btn-s" id="dx" aria-label="Закрити">${ic('x')}</button></div>
 <div class="pgal"><img src="${esc(p.img)}" alt="" onerror="this.onerror=null;this.src='../logo.png'"></div>
 <div class="chips" style="margin:10px 0"><span class="badge ${k[1]==='o'?'b-ok':k[1]==='a'?'b-info':'b-warn'}">${k[0]}</span><span class="badge b-mut">${esc(p.models.join(', '))}</span><span class="badge b-mut">${esc(p.sub)}</span></div>
 <div class="pp"><div><small>Ваша ціна</small><b>${money(vp)}</b></div><div><small>РРЦ</small><s>${money(v.price)}</s></div><div><small>Знижка</small><b style="color:var(--ok)">−${Math.round((1-vp/v.price)*100)}%</b></div><div><small>Економія</small><b style="color:var(--ok)">${money(save)}</b></div></div>
 ${mom?`<div class="vbk"><div class="vh"><b>Виберіть партномер</b><small>${p.vars.length} варіантів · залишок спільний</small></div><div class="chips vchips">${p.vars.map(x=>{const q=P(x);return`<button class="mono ${x===v.id?'on':''}" data-v="${x}" ${q.hit?'title="Найпопулярніший"':''}>${q.pn}${q.hit?' ★':''}${q.price!==p.price?` <small>+${money(q.price-p.price)}</small>`:''}</button>`}).join('')}</div><p class="pnote">Деталь однакова для всіх партномерів. Обирайте той, що вказаний у вашому замовленні або на старій деталі. Внутрішній код: <b class="mono">${v.code}</b></p></div>`:''}
 <div class="buy2"><span class="st ${st[0]}">${st[1]}</span><div class="qc"><div class="qty"><button data-q="-1" aria-label="Менше">−</button><input id="dq" value="1" inputmode="numeric" data-max="${v.stock}" aria-label="Кількість"><button data-q="1" aria-label="Більше">+</button></div><button class="btn btn-y" id="da" ${v.stock?'':'disabled'}>${ic('cart')}Додати в кошик</button></div></div>
 <div class="tabs" id="dt" style="margin-top:14px"><button data-t="d" class="${tab==='d'?'on':''}">Опис</button><button data-t="s" class="${tab==='s'?'on':''}">Характеристики</button><button data-t="c" class="${tab==='c'?'on':''}">Сумісність</button></div>
 <div class="tpn" id="tp">${tab==='d'?`<p>${esc(p.desc)}</p><p style="margin-top:8px">Відправка в день замовлення Новою поштою або Delivery. Перед встановленням звіряйте VIN: за запитом надішлемо фото конкретного екземпляра.</p>`:tab==='s'?`<table class="spec">${specs.map(([a,b])=>`<tr><th>${a}</th><td>${esc(b)}</td></tr>`).join('')}</table>`:`<div class="compat">${MODELS.map(([m,,y])=>`<span class="${p.models.includes(m)?'y':''}">${m} · ${y}${p.models.includes(m)?' ✓':''}</span>`).join('')}</div><p class="pnote" style="margin-top:10px">Точну сумісність за VIN підтвердить менеджер.</p>`}</div>`,true);
 $('#dx').onclick=closeDr;
 $$('[data-v]',$('#dr')).forEach(b=>b.onclick=()=>prodDr(id,b.dataset.v,tab));
 $$('#dt [data-t]').forEach(b=>b.onclick=()=>prodDr(id,v.id,b.dataset.t));
 $$('#dr [data-q]').forEach(b=>b.onclick=()=>{const i=$('#dq');i.value=Math.max(1,Math.min(+i.dataset.max,(+i.value||1)+ +b.dataset.q))});
 const da=$('#da');if(da)da.onclick=()=>{const n=Math.max(1,+$('#dq').value||1);if(cartAdd(v.id,n)){da.classList.add('done');da.innerHTML=ic('check')+'Додано';toast('Додано: '+v.name);shell2();setTimeout(()=>{da.classList.remove('done');da.innerHTML=ic('cart')+'Додати в кошик'},1100)}};
}

/* ---------- кошик ---------- */
const CO={del:'np',pay:'defer',addr:0,note:''};
function cart(){
 const s=cartSum(),c=credit(),ok=s>=ACC.min,fee=s>=15000||CO.del==='pick'?0:CO.del==='np'?250:350,total=s+fee;
 const lim=CO.pay==='defer'&&total>c.avail,block=!S.cart.length||!ok||lim;
 if(!S.cart.length)return`<div class="ph"><h1>Кошик</h1></div><div class="card empty"><b>Кошик порожній</b>Додайте товари з <a class="link" href="#/catalog">каталогу</a></div>`;
 return`<div class="ph"><h1>Кошик</h1><button class="btn btn-l btn-s" id="cl">Очистити</button></div>
 <div class="cartg"><div style="display:grid;gap:18px;min-width:0"><section class="card" style="padding:6px 6px 10px"><div class="tw"><table class="t"><thead><tr><th>Товар</th><th class="r">Ціна</th><th class="r">Кількість</th><th class="r">Сума</th><th></th></tr></thead><tbody>
 ${S.cart.map(i=>{const p=P(i.id);return`<tr data-id="${p.id}"><td><div style="display:flex;gap:10px;align-items:center">${img(p).replace('class="im"','class="im" style="width:44px;height:44px;border-radius:10px;object-fit:cover"')}<div><b>${esc(p.name)}</b><br><small class="mono" style="color:var(--mut)">${p.pn} · є ${p.stock}</small></div></div></td><td class="r pr">${money(price(p))}</td><td class="r"><div class="qty"><button data-d="-1" aria-label="Менше">−</button><input value="${i.q}" data-max="${p.stock}" inputmode="numeric" aria-label="Кількість"><button data-d="1" aria-label="Більше">+</button></div></td><td class="r pr"><b>${money(price(p)*i.q)}</b></td><td><button class="cp" data-rm="${p.id}" aria-label="Видалити">${ic('x')}</button></td></tr>`}).join('')}</tbody></table></div></section>
 <section class="card"><h3>Доставка</h3><div class="chk">${[['np','Нова пошта','1–2 дні · 250 ₴, безкоштовно від 15 000 ₴'],['dl','Delivery','1–2 дні · 350 ₴, безкоштовно від 15 000 ₴'],['pick','Самовивіз зі складу в Києві','Сьогодні, після підтвердження']].map(([k,l,s2])=>`<label class="o"><input type="radio" name="dl" value="${k}" ${CO.del===k?'checked':''}><span><b>${l}</b><small>${s2}</small></span></label>`).join('')}</div>
  <label class="fl" style="margin-top:12px">Адреса доставки<select class="inp" id="ad">${S.prof.addr.map((a,i)=>`<option value="${i}"${CO.addr===i?' selected':''}>${esc(a.t)}</option>`).join('')}</select></label>
  <label class="fl" style="margin-top:12px">Коментар до замовлення<textarea class="inp" id="nt" placeholder="Напр.: потрібен VIN-підбір, фото перед відправкою">${esc(CO.note)}</textarea></label></section></div>
 <aside class="sum card"><h3>Ваше замовлення</h3>
  <div class="row"><span>Товарів: ${cartQty()} шт.</span><b>${money(s)}</b></div><div class="row d"><span>Ви економите vs РРЦ</span><b>−${money(S.cart.reduce((a,i)=>a+i.q*(P(i.id).price-price(P(i.id))),0))}</b></div>
  <div class="row"><span>Доставка</span><b>${fee?money(fee):'Безкоштовно'}</b></div><div class="row g"><span>Разом</span><span>${money(total)}</span></div>
  ${ok?'':`<div class="alert warn">${ic('alert')}<span>Мінімальне замовлення ${money(ACC.min)}. Додайте ще на ${money(ACC.min-s)}.<div class="mnp" style="margin-top:6px"><i style="width:${s/ACC.min*100}%"></i></div></span></div>`}
  <h3 style="font-size:13px;margin-top:4px">Оплата</h3><div class="chk"><label class="o"><input type="radio" name="py" value="defer" ${CO.pay==='defer'?'checked':''}><span><b>Відстрочка ${ACC.defer} днів</b><small>Доступно в ліміті: ${money(c.avail)}</small></span></label><label class="o"><input type="radio" name="py" value="pre" ${CO.pay==='pre'?'checked':''}><span><b>Передоплата за рахунком</b><small>Ліміт не використовується</small></span></label></div>
  ${lim?`<div class="alert bad">${ic('alert')}<span>Перевищено доступний ліміт на ${money(total-c.avail)}. Оберіть передоплату або зменште замовлення.</span></div>`:''}
  ${c.od&&CO.pay==='defer'?`<div class="alert warn">${ic('alert')}<span>Є прострочений платіж ${money(c.od)}. Менеджер може попросити погасити його перед відправкою.</span></div>`:''}
  <button class="btn btn-y" id="go" ${block?'disabled':''} style="min-height:48px">Оформити замовлення</button></aside></div>`}
function bindCart(){
 const rr=()=>{view();shell2()};
 const cl=$('#cl');if(cl)cl.onclick=()=>{if(confirm('Очистити кошик?')){S.cart=[];save();rr()}};
 $$('[data-rm]').forEach(b=>b.onclick=()=>{S.cart=S.cart.filter(x=>x.id!==b.dataset.rm);save();rr()});
 $$('tr[data-id]').forEach(tr=>{const it=S.cart.find(x=>x.id===tr.dataset.id),inp=$('input',tr),set=v=>{it.q=Math.max(1,Math.min(+inp.dataset.max,v||1));save();rr()};$$('[data-d]',tr).forEach(b=>b.onclick=()=>set(it.q+ +b.dataset.d));inp.onchange=()=>set(+inp.value)});
 $$('input[name=dl]').forEach(i=>i.onchange=()=>{CO.del=i.value;CO.note=$('#nt').value;rr()});
 $$('input[name=py]').forEach(i=>i.onchange=()=>{CO.pay=i.value;CO.note=$('#nt').value;rr()});
 const ad=$('#ad');if(ad)ad.onchange=()=>CO.addr=+ad.value;
 const go=$('#go');if(go)go.onclick=()=>{
  const n=Math.max(...S.orders.map(o=>+o.id.slice(3)))+1,now=new Date().toISOString(),dl={np:'Нова пошта',dl:'Delivery',pick:'Самовивіз'}[CO.del];
  S.orders.unshift({id:'TF-'+n,date:now,status:'Новий',paid:false,due:D(ACC.defer),pay:CO.pay,del:dl,city:S.prof.addr[CO.addr].t,note:$('#nt').value,items:S.cart.map(i=>({id:i.id,q:i.q,price:price(P(i.id))})),hist:[{s:'Новий',t:now}],cp:S.prof.name,emp:S.prof.contact,ttn:'',rcp:{name:S.prof.contact,phone:S.prof.phone},dpay:fee?'Оплачує отримувач при отриманні':'Безкоштовна доставка',fav:false});
  S.cart=[];CO.note='';save();toast('Замовлення TF-'+n+' створено');nav('orders?o=TF-'+n)};
}

/* ---------- замовлення ---------- */
const OF={f:'all',q:'',fav:false};
const SCOL={'Новий':'#1D4ED8','В обробці':'#D97706','Відправлено':'#8A6D00','Виконано':'#1B7F3B','Скасовано':'#B3261E'};
const payTxt=o=>!live(o)?'':o.paid?'<b class="pst ok">Сплачено</b>':overdue(o)?`<b class="pst bad">Прострочено ${-dd(o.due)} дн.</b>`:'<b class="pst bad">Не сплачено</b>';
const noDel=o=>o.del!=='Самовивіз'&&!o.city;
function orders(){
 const L=S.orders.filter(o=>(OF.f==='all'||(OF.f==='unpaid'?live(o)&&!o.paid:o.status===OF.f))&&(!OF.fav||o.fav)&&(!OF.q||(o.id+' '+(o.ttn||'')+' '+o.items.map(i=>P(i.id).name+' '+P(i.id).pn).join(' ')).toLowerCase().includes(OF.q.toLowerCase())));
 const n=f=>S.orders.filter(o=>f==='all'||(f==='unpaid'?live(o)&&!o.paid:o.status===f)).length;
 return`<div class="ph"><h1>Мої замовлення</h1></div>
 <div class="tool"><div class="chips" id="of">${[['all','Усі'],['unpaid','Не сплачені'],['Новий','Нові'],['В обробці','В обробці'],['Відправлено','Відправлені'],['Виконано','Виконані'],['Скасовано','Скасовані']].map(([k,l])=>`<button data-f="${k}" class="${OF.f===k?'on':''}">${l}<small>${n(k)}</small></button>`).join('')}</div>
 <div class="sr" style="max-width:260px;margin-left:auto">${ic('search')}<input class="inp" id="oq" value="${esc(OF.q)}" placeholder="№, ТТН, товар, артикул"></div>
 <label class="tgl">Тільки обрані<span class="swt"><input type="checkbox" id="ofv" ${OF.fav?'checked':''}><i></i></span></label></div>
 <div class="ol">${L.map(o=>`<article class="oc" data-oid="${o.id}" tabindex="0">
  <div class="or1"><b class="on">№${o.id.slice(3)}</b><span class="mt">Дата створення: <b>${fd(o.date)}</b></span><span class="mt">Співробітник: <b>${esc(o.emp||'—')}</b></span><span class="oa"><button class="hrt ${o.fav?'on':''}" data-fav="${o.id}" aria-label="В обрані">${ic('heart')}</button>
   <details class="mn2"><summary aria-label="Дії">⋯</summary><div><button data-doc="${o.id}|invoice">Рахунок</button><button data-doc="${o.id}|waybill" ${o.status==='Новий'||!live(o)?'disabled':''}>Накладна</button><button data-rp="${o.id}">Повторити замовлення</button></div></details></span></div>
  <div class="or2" style="color:${SCOL[o.status]}">${o.status} ›</div>
  <div class="or3"><span class="mt">Контрагент: <b>${esc(o.cp||S.prof.name)}</b></span><span class="mt ttn">Номер ТТН: <b>${o.ttn||'-'}</b>${noDel(o)&&live(o)?`<em class="wd">${ic('alert')}Не вказані дані доставки</em>`:''}</span><span class="sm"><b>${money(otot(o))}</b>${payTxt(o)}</span></div></article>`).join('')||'<div class="card empty"><b>Замовлень не знайдено</b>Змініть фільтр або пошук</div>'}</div>`}
function bindOrders(){
 $('#of').onclick=e=>{const b=e.target.closest('[data-f]');if(b){OF.f=b.dataset.f;view()}};
 $('#ofv').onchange=e=>{OF.fav=e.target.checked;view()};
 $('#oq').oninput=e=>{OF.q=e.target.value;const p=e.target.selectionStart;view();const i=$('#oq');i.focus();i.setSelectionRange(p,p)};
 const ol=$('.ol');
 ol.onclick=e=>{
  const f=e.target.closest('[data-fav]');if(f){e.stopPropagation();const o=S.orders.find(x=>x.id===f.dataset.fav);o.fav=!o.fav;save();return view()}
  const r=e.target.closest('[data-rp]');if(r){const o=S.orders.find(x=>x.id===r.dataset.rp);o.items.forEach(i=>cartAdd(i.id,i.q));toast('Позиції додано в кошик');return shell2()}
  if(e.target.closest('details')||e.target.closest('[data-doc]'))return;
  const c=e.target.closest('[data-oid]');if(c)nav('orders?o='+c.dataset.oid)};
 ol.onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.oid)nav('orders?o='+e.target.dataset.oid)};
}
function orderPage(id){
 const o=S.orders.find(x=>x.id===id);if(!o)return`<div class="card empty"><b>Замовлення не знайдено</b><a class="link" href="#/orders">До списку</a></div>`;
 const t=otot(o),rt=o.items.reduce((s,i)=>s+i.q*P(i.id).price,0),qty=o.items.reduce((s,i)=>s+i.q,0),pk=o.del==='Самовивіз';
 const steps=live(o)?ORST:['Новий','Скасовано'];
 return`<div class="ph"><a class="btn btn-l btn-s" href="#/orders">← Усі замовлення</a><h1>Замовлення №${o.id.slice(3)}</h1><button class="hrt ${o.fav?'on':''}" id="of1" aria-label="В обрані">${ic('heart')}</button>
  <span style="color:${SCOL[o.status]};font-weight:700">${o.status}</span></div>
 <div class="ph" style="gap:8px"><button class="btn btn-y" data-doc="${o.id}|invoice">${ic('print')}Рахунок</button><button class="btn btn-l" data-doc="${o.id}|waybill" ${o.status==='Новий'||!live(o)?'disabled':''}>${ic('print')}Накладна</button><button class="btn btn-l" id="rp">${ic('repeat')}Повторити замовлення</button></div>
 <div class="grid2">
 <section class="card"><h3>Інформація по замовленню</h3><dl class="kv big"><div><dt>Контрагент</dt><dd>${esc(o.cp||S.prof.name)}</dd></div><div><dt>Загальна кількість товарів</dt><dd>${qty} шт. (${o.items.length} поз.) на суму ${money(t)}</dd></div><div><dt>Статус оплати</dt><dd>${payTxt(o)||'—'}${live(o)&&!o.paid?`<br><small style="color:var(--mut);font-weight:500">${o.pay==='defer'?'Відстрочка до '+fd(o.due):'Передоплата за рахунком'}</small>`:''}</dd></div><div><dt>Статус замовлення</dt><dd style="color:${SCOL[o.status]}">${o.status}</dd></div><div><dt>Дата створення</dt><dd>${fd(o.date)}</dd></div><div><dt>Співробітник</dt><dd>${esc(o.emp||'—')}</dd></div>${o.note?`<div><dt>Коментар</dt><dd>${esc(o.note)}</dd></div>`:''}</dl>
  <div class="tl">${steps.map(s=>{const h=o.hist.find(x=>x.s===s);return`<div class="${h?'d':''}"><span>${s}${h?` <small style="color:var(--mut)">· ${fd(h.t)}</small>`:''}</span></div>`}).join('')}</div></section>
 <section class="card"><h3>Дані доставки</h3>${noDel(o)&&live(o)?`<div class="alert warn" style="margin-bottom:10px">${ic('alert')}<span>Не вказані дані доставки. Зверніться до менеджера або вкажіть адресу в профілі.</span></div>`:''}<dl class="kv big"><div><dt>Спосіб доставки</dt><dd>${esc(o.del)}</dd></div><div><dt>${pk?'Пункт видачі':'Адреса / відділення'}</dt><dd>${esc(pk?'Склад TEFAST, Київ':(o.city||'—'))}</dd></div><div><dt>Дані отримувача</dt><dd>${o.rcp?esc(o.rcp.name)+'<br><small style="color:var(--mut);font-weight:500">'+esc(o.rcp.phone)+'</small>':'—'}</dd></div><div><dt>Оплата за доставку</dt><dd>${esc(o.dpay||'—')}</dd></div><div><dt>Номер ТТН</dt><dd class="mono">${o.ttn||'—'}</dd></div></dl></section></div>
 <section class="card" style="padding:6px 6px 10px"><h3 style="padding:12px 12px 0">Список товарів</h3><div class="tw"><table class="t"><thead><tr><th>Фото</th><th>Назва</th><th>Артикул</th><th class="r">Ціна</th><th class="r">К-сть</th><th class="r">Сума</th></tr></thead><tbody>${o.items.map(i=>{const p=P(i.id);return`<tr><td>${img(p).replace('class="im"','class="im" style="width:44px;height:44px;border-radius:10px;object-fit:cover"')}</td><td><b>${esc(p.name)}</b></td><td class="mono">${p.pn}</td><td class="r pr">${money(i.price)}</td><td class="r">${i.q}</td><td class="r pr"><b>${money(i.q*i.price)}</b></td></tr>`}).join('')}</tbody></table></div>
 <div class="otot"><div><span>За роздрібними цінами</span><b>${money(rt)}</b></div><div class="ok"><span>Ваша економія</span><b>−${money(rt-t)}</b></div><div class="g"><span>Разом</span><b>${money(t)}</b></div></div></section>`}
function bindOrderPage(id){const o=S.orders.find(x=>x.id===id);if(!o)return;$('#of1').onclick=()=>{o.fav=!o.fav;save();view()};$('#rp').onclick=()=>{o.items.forEach(i=>cartAdd(i.id,i.q));toast('Позиції додано в кошик');nav('cart')}}

/* ---------- документи ---------- */
function showDoc(id,type){
 const o=S.orders.find(x=>x.id===id),T={invoice:'Рахунок на оплату',waybill:'Видаткова накладна'}[type],num=(type==='invoice'?'РФ-':'ВН-')+id.slice(3),t=otot(o),pdv=t/6;
 $('#docov').innerHTML=`<div class="docbar"><button class="btn btn-y" onclick="window.print()">${ic('print')}Друк / PDF</button><button class="btn btn-l" id="dcl">${ic('x')}Закрити</button></div>
 <div class="doc"><div class="dh"><div><h2>${T} № ${num}</h2><div>від ${fd(o.date)} · до замовлення ${o.id}</div></div><img src="../logo.png" alt="TEFAST"></div>
 <div class="two"><div><b>Постачальник</b><br>ТОВ «ТЕФАСТ» (приклад)<br>код ЄДРПОУ 00000000<br>р/р UA00 0000 0000 0000 0000 0000 0000 0</div><div><b>Покупець</b><br>${esc(S.prof.name)}<br>код ЄДРПОУ ${esc(S.prof.edrpou)}<br>${esc(o.city)}</div></div>
 <table><thead><tr><th>№</th><th>Артикул</th><th>Назва</th><th class="r">К-сть</th><th class="r">Ціна</th><th class="r">Сума</th></tr></thead><tbody>${o.items.map((i,n)=>{const p=P(i.id);return`<tr><td>${n+1}</td><td>${p.pn}</td><td>${esc(p.name)}</td><td class="r">${i.q}</td><td class="r">${money(i.price)}</td><td class="r">${money(i.q*i.price)}</td></tr>`}).join('')}</tbody></table>
 <div class="tt">Разом: ${money(t)}</div><div class="tt" style="font-weight:500;font-size:13px">у т.ч. ПДВ 20%: ${money(pdv)}</div>
 ${type==='invoice'?`<p style="margin-top:10px">Оплатити до ${fd(o.due)}. ${o.pay==='defer'?'Відстрочка '+ACC.defer+' днів.':'Передоплата.'}</p>`:''}
 <div class="sg"><span>Виписав: ______________</span><span>Отримав: ______________</span></div><p style="margin-top:16px;color:#777;font-size:12px">Демонстраційний документ. Реквізити та суми умовні.</p></div>`;
 $('#docov').classList.add('on');$('#dcl').onclick=()=>$('#docov').classList.remove('on');
}

/* ---------- новини та інструкції (блог) ---------- */
const CV=[['#29282D','#FFDE01'],['#FFDE01','#29282D'],['#C0C0C0','#29282D'],['#3A393F','#fff']];
const NEWS=[
 {d:'12 грудня 2026',cv:'Нові надходження',t:'Нові надходження: фари Highland і комплекти ТО для Model Y',b:['На склад у Києві прийшли передні фари Highland (оригінал і аналог) та комплекти для планового ТО.','Ціни в кабінеті вже оновлені з урахуванням вашої знижки. Залишки оновлюються в реальному часі.']},
 {d:'8 грудня 2026',cv:'Плаваючі сайлентблоки',t:'Плаваючі сайлентблоки Model 3: десять партномерів в одній картці',b:['Тепер деталь, що продається під кількома партномерами, показується одним рядком. Партномер обирається всередині картки, а залишок спільний для всіх варіантів.','Знайти деталь можна за будь-яким із партномерів у пошуку.']},
 {d:'5 грудня 2026',cv:'Зимовий графік',t:'Зимовий графік відправок',b:['У грудні замовлення, підтверджені до 16:00, відправляємо в той самий день.','У вихідні відправки не здійснюються, самовивіз із київського складу за попереднім записом.']},
 {d:'28 листопада 2026',cv:'Додаткова знижка 2%',t:'Додаткова знижка для СТО з обігом від 100 000 ₴ на місяць',b:['Додаткова знижка 2% діє на розділи «Підвіска і трансмісія» та «Гальмівна система».','Нараховується автоматично, окремо нічого оформлювати не потрібно.']},
 {d:'15 листопада 2026',cv:'Кредитний ліміт',t:'Як збільшити кредитний ліміт',b:['Збільшити ліміт можна через менеджера після трьох закритих замовлень без прострочення.','Рішення приймаємо протягом одного робочого дня.']},
 {d:'2 листопада 2026',cv:'Оновлення кабінету',t:'Оновили B2B-кабінет: новий каталог і документи',b:['Автомобіль і розділ тепер обираються у два кліки, а клік по товару відкриває опис, характеристики й сумісність.','Рахунки та накладні доступні в кожному замовленні.']}];
const GUIDE=[
 {d:'3 хв читання',cv:'Як оформити замовлення',t:'Як оформити замовлення',b:['1. Оберіть автомобіль і розділ у каталозі або знайдіть деталь за артикулом у рядку пошуку.','2. Клікніть по товару, щоб побачити опис і характеристики. Вкажіть кількість і додайте в кошик.','3. У кошику виберіть доставку й оплату та підтвердіть замовлення.']},
 {d:'2 хв читання',cv:'Відстрочка і ліміт',t:'Як працюють відстрочка й кредитний ліміт',b:['Відстрочка діє '+ACC.defer+' днів з дати відвантаження. Сума неоплачених замовлень входить у використаний ліміт, після оплати ліміт звільняється.','Якщо є прострочений платіж, нові замовлення у відстрочку можуть бути призупинені до погашення.']},
 {d:'2 хв читання',cv:'Партномери',t:'Деталь з кількома партномерами',b:['Якщо одна деталь продається під кількома партномерами, у каталозі вона показується одним рядком із позначкою «партномерів».','Відкрийте картку, оберіть потрібний партномер і додайте його в кошик. Залишок спільний, ціна зазвичай однакова.']},
 {d:'1 хв читання',cv:'Рахунок і накладна',t:'Де взяти рахунок і накладну',b:['У «Моїх замовленнях» біля кожного замовлення є кнопки «Рахунок» і «Накладна». Накладна стає доступною після відправки.','Документ можна роздрукувати або зберегти в PDF.']},
 {d:'2 хв читання',cv:'Повернення і гарантія',t:'Повернення та гарантія',b:['Нові деталі можна повернути протягом 14 днів, якщо вони не були встановлені й збережений товарний вигляд.','Гарантія: 6 місяців на нові деталі, 14 днів на Б/в. Для звернення напишіть менеджеру з номером замовлення.']}];
const cover=(x,i,big)=>{const c=CV[i%CV.length];return`<div class="cv ${big?'big':''}" style="background:${c[0]};color:${c[1]}"><span>${esc(x.cv)}</span><i></i></div>`};
function news(t='n'){const L=t==='n'?NEWS:GUIDE;return`<div class="ph"><h1>Новини та інструкції</h1></div><div class="tabs" id="nt"><button data-t="n" class="${t==='n'?'on':''}">Новини</button><button data-t="g" class="${t==='g'?'on':''}">Інструкції</button></div>
 <div class="blog">${L.map((x,i)=>`<article class="bl" data-i="${i}" tabindex="0">${cover(x,i)}<div class="bt"><small>${x.d}</small><h3>${esc(x.t)}</h3></div></article>`).join('')}</div>`}
function artDr(t,i){const x=(t==='n'?NEWS:GUIDE)[i];openDr(`<div class="hd"><small style="color:var(--mut)">${x.d}</small><button class="btn btn-l btn-s" id="dx" aria-label="Закрити">${ic('x')}</button></div>${cover(x,i,true)}<h2 class="at">${esc(x.t)}</h2><div class="ab">${x.b.map(p=>`<p>${esc(p)}</p>`).join('')}</div>`,true);$('#dx').onclick=closeDr}

/* ---------- профіль і умови ---------- */
function profile(t){
 const ds=TREE.map(x=>x.g).filter(g=>PRODUCTS.some(p=>p.grp===g));
 const tabs=[['co','Компанія'],['ad','Адреси'],['terms','Умови співпраці'],['nf','Сповіщення']];
 let b='';
 if(t==='co')b=`<form class="card grid2" id="pf" style="align-content:start"><label class="fl">Назва<input class="inp" name="name" value="${esc(S.prof.name)}"></label><label class="fl">ЄДРПОУ<input class="inp" name="edrpou" value="${esc(S.prof.edrpou)}"></label><label class="fl">Контактна особа<input class="inp" name="contact" value="${esc(S.prof.contact)}"></label><label class="fl">Телефон<input class="inp" name="phone" value="${esc(S.prof.phone)}"></label><label class="fl">Email<input class="inp" name="mail" value="${esc(S.prof.mail)}"></label><label class="fl">IBAN<input class="inp mono" name="iban" value="${esc(S.prof.iban)}"></label><div><button class="btn btn-y" type="submit">Зберегти</button></div></form>`;
 if(t==='ad')b=`<section class="card"><h3>Адреси доставки</h3>${S.prof.addr.map((a,i)=>`<div class="sw"><span>${esc(a.t)}${a.main?' <span class="badge b-y">Основна</span>':''}</span>${S.prof.addr.length>1?`<button class="btn btn-l btn-s" data-rm="${i}">Видалити</button>`:''}</div>`).join('')}<form id="af" class="quick" style="margin-top:12px"><input class="inp" name="t" placeholder="Нова адреса: місто, вулиця, відділення НП" required><button class="btn btn-y" type="submit">Додати</button></form></section>`;
 if(t==='terms')b=`<div class="grid2"><section class="card"><h3>Основні умови</h3><div class="terms"><div><span>Договір</span><b>№ Б2Б-0147 від 01.09.2026</b></div><div><span>Мінімальне замовлення</span><b>${money(ACC.min)}</b></div><div><span>Відстрочка платежу</span><b>${ACC.defer} днів</b></div><div><span>Кредитний ліміт</span><b>${money(ACC.limit)}</b></div><div><span>Безкоштовна доставка</span><b>від 15 000 ₴</b></div><div><span>Повернення</span><b>14 днів для нових деталей</b></div><div><span>Гарантія</span><b>6 міс. нові · 14 днів Б/в</b></div></div><button class="btn btn-l" style="margin-top:14px" id="ct1">${ic('dl')}Договір (PDF)</button></section>
 <section class="card"><h3>Знижки за розділами</h3><div class="terms">${ds.map(g=>`<div><span>${esc(g)}</span><b>−${Math.round((DISC[g]??DISC.def)*100)}%</b></div>`).join('')}</div></section></div>`;
 if(t==='nf')b=`<section class="card"><h3>Сповіщення</h3>${[['mail','Статуси замовлень на email','Нове, відправлено, виконано'],['debt','Нагадування про платіж','За 3 дні до кінця відстрочки'],['stock','Надходження товару','Коли з\'являється те, чого не було'],['price','Зміна цін і акцій','Щотижневий дайджест']].map(([k,l,s])=>`<div class="sw"><span>${l}<small>${s}</small></span><label class="swt"><input type="checkbox" data-n="${k}" ${S.set[k]?'checked':''}><i></i></label></div>`).join('')}</section>`;
 return`<div class="ph"><h1>Профіль і умови</h1></div><div class="tabs" id="pt2">${tabs.map(([k,l])=>`<button data-t="${k}" class="${t===k?'on':''}">${l}</button>`).join('')}</div>${b}`}
function bindProfile(t){
 $('#pt2').onclick=e=>{const b=e.target.closest('[data-t]');if(b)nav('profile?t='+b.dataset.t)};
 const pf=$('#pf');if(pf)pf.onsubmit=e=>{e.preventDefault();new FormData(pf).forEach((v,k)=>S.prof[k]=v);save();toast('Збережено');shell()};
 const af=$('#af');if(af)af.onsubmit=e=>{e.preventDefault();S.prof.addr.push({t:af.t.value});save();view()};
 $$('[data-rm]').forEach(b=>b.onclick=()=>{S.prof.addr.splice(+b.dataset.rm,1);if(!S.prof.addr.some(a=>a.main))S.prof.addr[0].main=1;save();view()});
 $$('[data-n]').forEach(i=>i.onchange=()=>{S.set[i.dataset.n]=i.checked;save();toast('Збережено')});
 const c=$('#ct1');if(c)c.onclick=()=>toast('У робочій версії тут буде PDF договору');
}

/* ---------- вхід і маршрутизація ---------- */
function login(){$('#app').innerHTML=`<div class="login"><div class="box"><img src="../logo.png" alt="TEFAST"><h1>B2B-кабінет для СТО</h1><p>Оптові ціни, відстрочка платежу, швидке замовлення за артикулом.</p><label class="fl">Email<input class="inp" value="${esc(S.prof.mail)}" readonly></label><label class="fl">Пароль<input class="inp" type="password" value="demo-password" readonly></label><button class="btn btn-y" id="li" style="min-height:48px">Увійти</button><small style="color:var(--mut)">Демо-прототип: дані умовні й зберігаються лише в цьому браузері. <a class="link" href="#" id="rs">Скинути демо-дані</a></small></div></div>`;
 $('#li').onclick=()=>{S.in=true;save();boot()};$('#rs').onclick=e=>{e.preventDefault();S=seed();save();toast('Дані скинуто')}}
function view(){
 const r=route(),qs=new URLSearchParams(location.hash.split('?')[1]||''),v=$('#view');
 if(!v)return;
 $$('.nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#/'+r));
 if(r==='dash'){v.innerHTML=dash();bindDash()}
 else if(r==='catalog'){v.innerHTML=catalog();drawCat()}
 else if(r==='cart'){v.innerHTML=cart();bindCart()}
 else if(r==='orders'){if(qs.get('o')){v.innerHTML=orderPage(qs.get('o'));bindOrderPage(qs.get('o'))}else{if(qs.get('f'))OF.f=qs.get('f');v.innerHTML=orders();bindOrders()}}
 else if(r==='news'){const draw=t=>{v.innerHTML=news(t);$('#nt').onclick=e=>{const b=e.target.closest('[data-t]');if(b)draw(b.dataset.t)};$$('.bl').forEach(a=>{a.onclick=()=>artDr(t,+a.dataset.i);a.onkeydown=e=>{if(e.key==='Enter')a.click()}})};draw('n')}
 else if(r==='profile'){const t=qs.get('t')||'co';v.innerHTML=profile(t);bindProfile(t)}
 else{v.innerHTML=dash();bindDash()}
 v.onclick=e=>{const d=e.target.closest('[data-doc]');if(d){e.stopPropagation();const [id,t]=d.dataset.doc.split('|');return showDoc(id,t)}const row=e.target.closest('tr[data-row]');if(row)nav('orders?o='+row.dataset.row)};
 badges();
}
function boot(){if(!S.in)return login();shell();view()}
window.addEventListener('hashchange',()=>{if(S.in){if(!$('#view'))shell();closeDr();$('#dd')&&$('#dd').classList.remove('on');view();window.scrollTo(0,0)}});
document.addEventListener('click',e=>{const d=e.target.closest('[data-doc]');if(d&&d.closest('#dr')){const [id,t]=d.dataset.doc.split('|');showDoc(id,t)}});
boot();
})();
