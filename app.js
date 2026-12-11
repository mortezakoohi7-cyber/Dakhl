'use strict';
const KEY='familyLedgerV2',OLD='familyLedgerV1',$=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const D='۰۱۲۳۴۵۶۷۸۹',A='٠١٢٣٤٥٦٧٨٩';
const num=s=>Number(String(s).replace(/[۰-۹]/g,d=>D.indexOf(d)).replace(/[٠-٩]/g,d=>A.indexOf(d)).replace(/[,٬،\s]/g,''))||0;
const fmt=n=>Number(n||0).toLocaleString('fa-IR');
const today=()=>new Date().toLocaleDateString('fa-IR-u-ca-persian',{day:'numeric',month:'long'});
// f: [کلید, عنوان, نوع(n=عدد، l=لیست پیشنهادی)، پیشنهادها]
const T={
income:{t:'درآمدها',n:'درآمد',r:'source',f:[['date','تاریخ'],['source','منبع / مشتری'],['type','نوع','l',['ماساژ','حقوق','معیشت','کارانه','سایر']],['amount','مبلغ (تومان)','n']]},
expenses:{t:'هزینه‌ها',n:'هزینه',r:'desc',f:[['date','تاریخ'],['desc','شرح'],['cat','دسته','l',['درمان، رفت‌وآمد و تفریح','اقساط و بازپرداخت‌ها','سگ و حیوان خانگی','خوراک و خرید خانه','مدرسه و بچه‌ها','قبوض و نگهداری خانه','ماهانه همسر','هزینه کار ماساژ']],['amount','مبلغ (تومان)','n']]},
clients:{t:'حساب مشتریان ماساژ',n:'مشتری',r:'name',bal:1,f:[['name','نام مشتری'],['phone','تلفن'],['addr','محل سکونت'],['reg','تاریخ ثبت'],['sess','جلسه / توضیح'],['bill','صورتحساب','n'],['paid','پرداختی','n']]},
debts:{t:'بدهی‌های ثبت‌شده',n:'بدهی',r:'title',f:[['title','عنوان'],['amount','مانده (تومان)','n'],['note','توضیح']]},
loans:{t:'وام‌های بانکی (ریال)',n:'وام',r:'title',f:[['title','وام'],['rem','باقی‌مانده','n'],['monthly','قسط ماهانه','n'],['overdue','معوقه','n'],['penalty','جریمه','n']]},
fund:{t:'گردش‌های صندوق ساختمان',n:'گردش',r:'desc',nosum:1,f:[['desc','شرح'],['amount','مبلغ (تومان)','n'],['type','نوع','l',['برداشت','واریز','بازپرداخت/تسویه']]]},
S:{n:'تنظیمات',one:1,f:[['sub','عنوان زیر سرتیتر'],['gold','صندوق طلا (تومان)','n'],['repInc','درآمد طبق گزارش مبنا','n'],['repExp','هزینه طبق گزارش مبنا','n']]},
F:{n:'ارقام صندوق',one:1,f:[['fundApp','بدهی ثبت‌شده در اپ','n'],['fundShort','کسری طبق صورت صندوق','n'],['fundActual','موجودی واقعی گزارش‌شده','n']]}
};
const KINDS=['income','expenses','clients','debts','loans','fund'];
const OLDMAP={income:['date','source','amount','type'],expenses:['date','desc','amount','cat'],clients:['name','sess','bill','paid','phone','addr','reg']};
const blank=()=>({v:2,income:[],expenses:[],clients:[],debts:[],loans:[],fund:[],s:{sub:'داشبورد مالی خانواده · واحد: تومان',gold:0,repInc:0,repExp:0,fundApp:0,fundShort:0,fundActual:0}});
function norm(d){const o=blank();if(!d||typeof d!=='object')return o;
KINDS.forEach(k=>{o[k]=(Array.isArray(d[k])?d[k]:[]).map(x=>{if(Array.isArray(x)&&OLDMAP[k])x=Object.fromEntries(OLDMAP[k].map((key,j)=>[key,x[j]]));const r={};T[k].f.forEach(([key,,kind])=>r[key]=kind==='n'?num(x[key]):String(x[key]??''));return r})});
Object.keys(o.s).forEach(key=>{if(d.s&&d.s[key]!=null)o.s[key]=typeof o.s[key]==='number'?num(d.s[key]):String(d.s[key])});return o}
let data;
try{data=norm(JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(OLD)))}catch(e){data=blank()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){alert('ذخیره در مرورگر ممکن نشد. لطفاً پشتیبان بگیرید.')}}
const sum=(a,k)=>a.reduce((s,x)=>s+(+x[k]||0),0);
const bal=x=>(+x.bill||0)-(+x.paid||0);
const balTxt=b=>b>0?`<span class="neg">${fmt(b)} بدهکار</span>`:b<0?`<span class="pos">${fmt(-b)} بستانکار</span>`:'۰';
function tbl(k){const c=T[k],q=($('q-'+k).value||'').trim().toLowerCase();
const rows=data[k].map((x,i)=>[x,i]).filter(([x])=>!q||c.f.some(f=>String(x[f[0]]).toLowerCase().includes(q)));
let h='<table><thead><tr>'+c.f.map(f=>`<th>${f[1]}</th>`).join('')+(c.bal?'<th>مانده</th>':'')+'<th>عملیات</th></tr></thead><tbody>';
h+=rows.map(([x,i])=>'<tr>'+c.f.map(f=>`<td>${f[2]==='n'?fmt(x[f[0]]):esc(x[f[0]])||'—'}</td>`).join('')+(c.bal?`<td>${balTxt(bal(x))}</td>`:'')+`<td><button class="btn ghost small" onclick="edit('${k}',${i})">ویرایش</button> <button class="btn danger small" onclick="del('${k}',${i})">حذف</button></td></tr>`).join('')||`<tr><td colspan="9" class="empty">موردی ثبت نشده است</td></tr>`;
h+='</tbody>';
if(!c.nosum&&rows.length){const xs=rows.map(r=>r[0]);h+='<tfoot><tr>'+c.f.map((f,j)=>`<td>${j===0?'جمع':f[2]==='n'?fmt(sum(xs,f[0])):''}</td>`).join('')+(c.bal?`<td>${balTxt(xs.reduce((s,x)=>s+bal(x),0))}</td>`:'')+'<td></td></tr></tfoot>'}
$('t-'+k).innerHTML=h+'</table>'}
function metric(l,v,n){return `<div class="card metric"><small>${l}</small><strong>${fmt(v)}</strong>${n?`<div class="note">${n}</div>`:''}</div>`}
function render(){const s=data.s;$('sub').textContent=s.sub;KINDS.forEach(tbl);
const inc=sum(data.income,'amount'),ex=sum(data.expenses,'amount'),ms=sum(data.income.filter(x=>x.type==='ماساژ'),'amount'),rec=data.clients.reduce((a,x)=>a+Math.max(bal(x),0),0);
$('metrics').innerHTML=metric('درآمد ثبت‌شده',inc,'جمع ردیف‌های درآمد')+metric('هزینه ثبت‌شده',ex,'جمع ردیف‌های هزینه')+metric('درآمد ماساژ',ms,'نوع «ماساژ»')+metric('صندوق طلا',s.gold,'پس‌انداز')+metric('طلب از مشتریان',rec,'جمع مانده‌های بدهکار');
const cats={};data.expenses.forEach(x=>cats[x.cat||'بدون دسته']=(cats[x.cat||'بدون دسته']||0)+x.amount);
$('categoryBars').innerHTML=Object.entries(cats).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div style="margin:13px 0"><div class="row"><span>${esc(k)}</span><b>${fmt(v)} تومان</b></div><div class="bar"><i style="width:${Math.min(100,v/Math.max(ex,1)*100)}%"></i></div></div>`).join('')||'<div class="empty">هنوز هزینه‌ای ثبت نشده است</div>';
const df=inc-ex;$('summary').innerHTML=`<p>تفاوت درآمد و هزینه بر اساس ردیف‌های واردشده: <b class="${df>=0?'pos':'neg'}">${fmt(df)} تومان</b></p>`+(s.repInc||s.repExp?`<p class="muted small">گزارش مبنا: درآمد ${fmt(s.repInc)} · هزینه ${fmt(s.repExp)} تومان. ${inc===s.repInc&&ex===s.repExp?'با ردیف‌های واردشده برابر است.':`اختلاف با ردیف‌ها: درآمد ${fmt(inc-s.repInc)} · هزینه ${fmt(ex-s.repExp)}`}</p>`:'');
const gap=s.fundShort-s.fundApp;
$('fundMetrics').innerHTML=metric('بدهی ثبت اپ',s.fundApp)+metric('کسری طبق صورت صندوق',s.fundShort)+metric('اختلاف تطبیق',gap,'خودکار: کسری − بدهی اپ')+metric('موجودی واقعی',s.fundActual);
$('fundAlert').innerHTML=gap?`بدهی ثبت‌شده ${fmt(s.fundApp)} تومان است اما کسری صورت صندوق ${fmt(s.fundShort)} تومان؛ اختلاف ${fmt(gap)} تومان نیاز به تطبیق دارد.`:'بدهی اپ و کسری صندوق یکسان است.';$('fundAlert').hidden=!(s.fundApp||s.fundShort)}
// ویرایش / افزودن
let ed=null;
function edit(k,i){const c=T[k],x=c.one?data.s:i==null?{}:data[k][i];ed=[k,i];
$('dt').textContent=(c.one?'ویرایش ':i==null?'افزودن ':'ویرایش ')+c.n;
$('df').innerHTML=c.f.map(([key,lb,kind,sg],j)=>{let v=x[key];if(v==null)v=(key==='date'||key==='reg')?today():'';if(kind==='n'&&!v)v='';
const L=kind==='l'?[...new Set([...sg,...data[k].map(r=>r[key]).filter(Boolean)])]:null;
return `<label class="${c.one&&j===0?'wide2':''}">${lb}<input name="${key}" value="${esc(v)}" ${kind==='n'?'inputmode="decimal"':''} ${L?`list="dl-${key}"`:''} autocomplete="off">${L?`<datalist id="dl-${key}">${L.map(o=>`<option value="${esc(o)}">`).join('')}</datalist>`:''}</label>`}).join('');
$('dlg').showModal()}
function saveItem(e){e.preventDefault();const [k,i]=ed,c=T[k],fd=new FormData($('frm')),r={};
c.f.forEach(([key,,kind])=>{const v=String(fd.get(key)||'').trim();r[key]=kind==='n'?num(v):v});
if(c.r&&!r[c.r])return alert('«'+c.f.find(f=>f[0]===c.r)[1]+'» را وارد کنید'),false;
if(c.one)Object.assign(data.s,r);else if(i==null)data[k].push(r);else data[k][i]=r;
save();render();$('dlg').close();return false}
function del(k,i){if(confirm('این ردیف حذف شود؟')){data[k].splice(i,1);save();render()}}
// پشتیبان‌گیری
function exportData(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='backup-dakhl-kharj.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function importData(inp){const f=inp.files[0];inp.value='';if(!f)return;
try{const d=norm(JSON.parse(await f.text()));if(!confirm('اطلاعات فعلی با این پشتیبان جایگزین شود؟'))return;data=d;save();render()}catch(e){alert('فایل پشتیبان معتبر نیست')}}
function resetData(){if(confirm('همه اطلاعات پاک شود؟ (قبلاً پشتیبان بگیرید)')){data=blank();save();render()}}
// تب‌ها و ساختار
const TABS=[['home','نمای کلی'],['income','درآمدها'],['expenses','هزینه‌ها'],['clients','مشتریان ماساژ'],['debts','بدهی‌ها و وام‌ها'],['fund','صندوق ساختمان']];
function show(id){if(!TABS.some(t=>t[0]===id))id='home';document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('active',b.dataset.tab===id));document.querySelectorAll('.section').forEach(x=>x.classList.toggle('active',x.id===id));history.replaceState(null,'','#'+id)}
$('tabs').innerHTML=TABS.map(([id,l])=>`<button data-tab="${id}" onclick="show('${id}')">${l}</button>`).join('');
KINDS.forEach(k=>$('b-'+k).innerHTML=`<div class="row"><h2>${T[k].t}</h2><button class="btn primary" onclick="edit('${k}')">+ ${T[k].n} جدید</button></div><input class="search" id="q-${k}" placeholder="جست‌وجو..." oninput="tbl('${k}')"><div class="tablewrap" id="t-${k}"></div>`);
render();show(location.hash.slice(1));
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
