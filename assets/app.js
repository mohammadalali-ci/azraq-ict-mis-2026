const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let db;try{db=JSON.parse(localStorage.getItem("azraqops"))}catch{}
db={...structuredClone(SEED),...db};
let token;
const save=()=>{if(token){const m=location.hash.slice(1);fetch("/api/data/"+m,{method:"PUT",headers:{Authorization:token},body:JSON.stringify(db[m])}).then(r=>{if(!r.ok)alert("Not saved: "+r.status)});return}try{localStorage.setItem("azraqops",JSON.stringify(db))}catch{}};
const SLA={Critical:1,High:2,Medium:4,Low:7}; // days
const late=t=>t.status!=="Resolved"&&(Date.now()-new Date(t.created))/864e5>SLA[t.priority];
const TITLES={tickets:"ICT help desk",assets:"ICT asset register",training:"Training programmes",needs:"Community needs"};
const MOD=Object.fromEntries(Object.entries(SCHEMA).map(([k,fields])=>[k,{title:TITLES[k],fields}]));
function overview(){const n=Math.round(CAMP.population/100),max=Math.max(...CAMP.trend.map(t=>t[1]));
return `<section class="hero"><h1>${T("Azraq refugee camp, Jordan")}</h1><p>${lang==="ar"?`يعيش في المخيم نحو ${CAMP.population.toLocaleString()} لاجئ سوري (منتصف 2026). كل نقطة تمثل قرابة 100 شخص، واللون الذهبي يمثل الأطفال، وهم نحو ${CAMP.childrenPct}% (حسب حزيران 2025).`:`About ${CAMP.population.toLocaleString()} Syrian refugees (${CAMP.asOf}). Each dot is about 100 people; amber shows the roughly ${CAMP.childrenPct}% who are children (share as of Jun 2025).`}</p>
<div class="dots" role="img" aria-label="${CAMP.childrenPct}% children">${Array.from({length:n},(_,i)=>`<i class="${i<n*CAMP.childrenPct/100?"c":""}"></i>`).join("")}</div></section>
<div class="stats">${CAMP.facts.map(f=>`<div><strong><bdi dir="ltr">${f[0]}</bdi></strong>${T(f[1])}</div>`).join("")}</div><h2>${T("Camp location")}</h2><iframe title="map" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=36.50,31.86,36.66,31.95&marker=31.9054,36.5809"></iframe><p><bdi dir="ltr">31.9054° N, 36.5809° E</bdi></p><h2>${T("Population trend")}</h2><div class="panel">
${CAMP.trend.map(([d,v])=>`<div class="bar"><span>${T(d)}</span><i style="width:${v/max*60}%"></i>${v.toLocaleString()}</div>`).join("")}</div>`}
function kpis(k){const d=db[k],c=s=>d.filter(r=>r.status===s).length;
const sum=f=>d.reduce((a,r)=>a+Number(r[f]),0);
return (k==="training"?[["Courses",d.length],["seats",sum("seats")],["enrolled",sum("enrolled")],["Free seats",Math.max(0,sum("seats")-sum("enrolled"))]]:k==="needs"?[["Open needs",d.length-c("Resolved")],["In progress",c("In progress")],["Resolved",c("Resolved")]]:k==="tickets"?[["Open",c("Open")],["In progress",c("In progress")],["Overdue",d.filter(late).length],["Resolved",c("Resolved")]]:[["Total assets",d.length],["Online",c("Online")],["Offline",c("Offline")],["In maintenance",c("Maintenance")]]).map(([n,v])=>`<div><strong>${v}</strong>${T(n)}</div>`).join("")}
function module(key){const m=MOD[key],cols=Object.keys(m.fields);
return `<h1>${T(m.title)}</h1><p>${T("Demo data only. Changes stay in this browser.")}</p>
<div class="stats" id="kpi"></div><form id="add">${cols.map(c=>Array.isArray(m.fields[c])?`<select name="${c}" aria-label="${T(c)}">${m.fields[c].map(o=>`<option value="${o}">${T(o)}</option>`).join("")}</select>`:`<input name="${c}" ${m.fields[c]==="int"?'type="number" min="0" max="999999"':'maxlength="120"'} placeholder="${T(c)}" required>`).join("")}<button>${T("Add record")}</button></form>
<div class="tools"><input id="q" placeholder="${T("Search")}" aria-label="${T("Search")}"><button id="csv">${T("Export CSV")}</button><button id="reset">${T("Reset demo data")}</button></div><div class="scroll" id="list"></div>`}
function list(key){const m=MOD[key],cols=Object.keys(m.fields),q=$("#q").value.toLowerCase();
$("#kpi").innerHTML=kpis(key);
$("#list").innerHTML=`<table><tr>${cols.map(c=>`<th>${T(c)}</th>`).join("")}<th></th></tr>${db[key].map((r,i)=>[r,i]).filter(([r])=>Object.values(r).flatMap(v=>[v,T(v)]).join(" ").toLowerCase().includes(q)).map(([r,i])=>`<tr>${cols.map(c=>c==="status"?`<td><select data-i="${i}">${m.fields.status.map(o=>`<option value="${o}" ${o===r.status?"selected":""}>${T(o)}</option>`).join("")}</select></td>`:`<td>${esc(T(r[c]))}</td>`).join("")}<td>${key==="tickets"&&late(r)?'<span class="late">${T("SLA overdue")}</span>':""}<button data-del="${i}">${T("Delete")}</button></td></tr>`).join("")}</table>`}
function exportCsv(key){const cols=Object.keys(MOD[key].fields),cell=v=>`"${String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`;
const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+[cols.map(T),...db[key].map(r=>cols.map(c=>r[c]))].map(r=>r.map(cell).join(",")).join("\n")],{type:"text/csv"}));a.download=key+".csv";a.click()}
function render(){document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";
document.querySelectorAll("[data-t]").forEach(e=>e.textContent=T(e.dataset.t));$("#lang").textContent=lang==="ar"?"English":"العربية";
const p=location.hash.slice(1)||"overview";
document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("on",a.hash==="#"+p));
if(MOD[p]){$("#app").innerHTML=module(p);list(p);$("#q").oninput=()=>list(p);$("#csv").onclick=()=>exportCsv(p);
$("#add").onsubmit=e=>{e.preventDefault();db[p].unshift({...Object.fromEntries(new FormData(e.target)),created:new Date().toISOString().slice(0,10)});save();e.target.reset();list(p)};
$("#list").onchange=e=>{db[p][e.target.dataset.i].status=e.target.value;save();list(p)};
$("#list").onclick=e=>{const i=e.target.dataset.del;if(i!==undefined&&confirm(T("Delete this record?"))){db[p].splice(i,1);save();list(p)}};
$("#reset").onclick=()=>{if(confirm(T("Replace your changes with the demo data?"))){db=structuredClone(SEED);save();list(p)}}}
else $("#app").innerHTML=p==="sources"?`<h1>${T("Data sources")}</h1><ul>${SOURCES.map(s=>`<li><a href="${s[1]}">${T(s[0])}</a></li>`).join("")}</ul>`:overview()}
$("#lang").onclick=()=>{lang=lang==="ar"?"en":"ar";try{localStorage.setItem("azraqlang",lang)}catch{}render()};
onhashchange=render;render();

if(["localhost","127.0.0.1"].includes(location.hostname))$("#login").hidden=false;
$("#login").onclick=()=>$("#dlg").showModal();
$("#dlg form").onsubmit=async()=>{const r=await fetch("/api/login",{method:"POST",body:JSON.stringify({password:$("#pw").value})});$("#pw").value="";if(!r.ok)return alert("Sign in failed");token=(await r.json()).token;db=await(await fetch("/api/data",{headers:{Authorization:token}})).json();render()};
