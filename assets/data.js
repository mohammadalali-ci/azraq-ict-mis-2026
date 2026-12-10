// PUBLIC aggregate figures (UNHCR). See SOURCES.
const CAMP={population:33000,asOf:"mid-2026",childrenPct:60,
trend:[["Jan 2024",41000],["Dec 2024",41000],["Jun 2025",38000],["Mid 2026",33000]],
facts:[["14.7 km²","Camp area, four villages (mid-2026)"],["~10,500","Shelters, about 9,000 allocated (Dec 2024)"],["94%","Households using mobile wallets (Jun 2025)"],["11,000+","Families with energy dispensers (Jun 2026)"],["30","Community centres (Jun 2025)"],["~5%","Persons with disabilities (Jun 2025)"]]};
const SOURCES=[["UNHCR Jordan: Where we work","https://www.unhcr.org/jo/where-we-work"],["Azraq factsheet, Dec 2024","https://data.unhcr.org/ar/documents/download/114825"],["Azraq factsheet, Jun 2025","https://data.unhcr.org/en/documents/download/119324"],["Azraq factsheet, Jan 2024","https://data.unhcr.org/en/documents/download/106926"],["Jordan factsheet, Jun 2026","https://data.unhcr.org/en/documents/download/123584"]];
// SYNTHETIC demo records. Not real operations or people.
const ago=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
const SEED={
tickets:[{title:"Wi-Fi down at community centre",site:"Village A",priority:"High",status:"Open",created:ago(1)},{title:"Registration PC will not boot",site:"Reception",priority:"Critical",status:"In progress",created:ago(0)},{title:"Printer queue stuck",site:"Village B",priority:"Low",status:"Resolved",created:ago(9)}],
training:[{course:"Digital skills",centre:"Centre 1",seats:20,enrolled:17,status:"Running",created:ago(5)},{course:"Data entry and Excel",centre:"Centre 2",seats:15,enrolled:6,status:"Planned",created:ago(2)}],
needs:[{issue:"Power cuts from network overload",sector:"Energy",priority:"High",status:"Open",created:ago(3)},{issue:"Few jobs after training",sector:"Livelihoods",priority:"High",status:"In progress",created:ago(8)}],
assets:[{name:"Core router",type:"Network",site:"Operations office",status:"Online"},{name:"Access point 07",type:"Network",site:"Village A",status:"Offline"},{name:"Lab laptop 12",type:"Computer",site:"Learning centre",status:"Maintenance"}]};
