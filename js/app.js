{
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const now=()=>new Date().toLocaleTimeString('sq-AL',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
const toast=(t)=>{const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),2600)};
const SEV_LABEL={critical:'Kritik',high:'I lartë',moderate:'Mesatar',info:'Informativ'};
const SEV_RANK={critical:3,high:2,moderate:1,info:0};

/* =========================================================
   TË DHËNAT KLINIKE (fiktive për pacientët; rregullat nga burime klinike)
   ========================================================= */
const DRUGS=[
 {id:'amoxicillin',n:'Amoksicilinë',d:500,u:'mg',f:3,c:['penicillin','betalactam','antibiotic'],max:4000,ped:[50,90]},
 {id:'cefuroxime',n:'Cefuroksim aksetil',d:500,u:'mg',f:2,c:['ceph2','betalactam','antibiotic'],max:1000,ped:[20,30]},
 {id:'ceftriaxone',n:'Ceftriakson (IV)',d:1000,u:'mg',f:1,c:['ceph3','betalactam','antibiotic'],max:4000,ped:[50,100]},
 {id:'clarithromycin',n:'Klaritromicinë',d:500,u:'mg',f:2,c:['macrolide','antibiotic'],max:1000,qt:1,ped:[15,15]},
 {id:'azithromycin',n:'Azitromicinë',d:500,u:'mg',f:1,c:['macrolide','antibiotic'],max:500,qt:1,ped:[10,10]},
 {id:'ciprofloxacin',n:'Ciprofloksacinë',d:500,u:'mg',f:2,c:['fluoroquinolone','antibiotic'],max:1500,qt:1},
 {id:'tmpsmx',n:'Trimetoprim-sulfametoksazol',d:960,u:'mg',f:2,c:['sulfa-abx','antibiotic'],max:1920},
 {id:'nitrofurantoin',n:'Nitrofurantoinë',d:100,u:'mg',f:2,c:['antibiotic'],max:400},
 {id:'doxycycline',n:'Doksiciklinë',d:100,u:'mg',f:2,c:['tetracycline','antibiotic'],max:200},
 {id:'linezolid',n:'Linezolid',d:600,u:'mg',f:2,c:['antibiotic','maoi'],max:1200},
 {id:'fluconazole',n:'Flukonazol',d:150,u:'mg',f:1,c:['azole'],max:800,qt:1},
 {id:'paracetamol',n:'Paracetamol',d:1000,u:'mg',f:3,c:['analgesic'],max:4000,ped:[40,75]},
 {id:'ibuprofen',n:'Ibuprofen',d:400,u:'mg',f:3,c:['nsaid'],max:3200,ped:[20,40]},
 {id:'diclofenac',n:'Diklofenak',d:50,u:'mg',f:3,c:['nsaid'],max:150},
 {id:'aspirin',n:'Acid acetilsalicilik (aspirinë)',d:100,u:'mg',f:1,c:['antiplatelet','salicylate'],max:4000},
 {id:'tramadol',n:'Tramadol',d:50,u:'mg',f:3,c:['opioid','serotonergic'],max:400},
 {id:'codeine',n:'Kodeinë',d:30,u:'mg',f:4,c:['opioid'],max:240},
 {id:'ondansetron',n:'Ondansetron',d:8,u:'mg',f:2,c:['antiemetic'],max:24,qt:1},
 {id:'sertraline',n:'Sertralinë',d:50,u:'mg',f:1,c:['ssri','serotonergic'],max:200},
 {id:'citalopram',n:'Citalopram',d:20,u:'mg',f:1,c:['ssri','serotonergic'],max:40,qt:1},
 {id:'warfarin',n:'Warfarinë',d:5,u:'mg',f:1,c:['vka','anticoagulant'],max:15},
 {id:'enoxaparin',n:'Enoksaparinë',d:80,u:'mg',f:2,c:['lmwh','anticoagulant'],max:200},
 {id:'clopidogrel',n:'Klopidogrel',d:75,u:'mg',f:1,c:['antiplatelet'],max:600},
 {id:'amiodarone',n:'Amiodaron',d:200,u:'mg',f:1,c:['antiarrhythmic'],max:1200,qt:1},
 {id:'lisinopril',n:'Lisinopril',d:10,u:'mg',f:1,c:['acei'],max:80},
 {id:'spironolactone',n:'Spironolakton',d:25,u:'mg',f:1,c:['ksparing'],max:400},
 {id:'kcl',n:'Klorur kaliumi',d:20,u:'mmol',f:2,c:['potassium'],max:100},
 {id:'furosemide',n:'Furosemid',d:40,u:'mg',f:1,c:['loop','sulfonamide-nonabx'],max:600},
 {id:'metformin',n:'Metforminë',d:500,u:'mg',f:2,c:['biguanide'],max:2550},
 {id:'simvastatin',n:'Simvastatinë',d:40,u:'mg',f:1,c:['statin'],max:40},
 {id:'atorvastatin',n:'Atorvastatinë',d:20,u:'mg',f:1,c:['statin'],max:80},
 {id:'omeprazole',n:'Omeprazol',d:20,u:'mg',f:1,c:['ppi'],max:80},
 {id:'pantoprazole',n:'Pantoprazol',d:40,u:'mg',f:1,c:['ppi'],max:80},
 {id:'levothyroxine',n:'Levotiroksinë',d:100,u:'mcg',f:1,c:['thyroid'],max:300},
 {id:'isotretinoin',n:'Izotretinoinë',d:20,u:'mg',f:1,c:['retinoid'],max:80}
];
const D=Object.fromEntries(DRUGS.map(d=>[d.id,d]));

const BASE_PATIENTS=[
 {id:'p1',name:'Arben Krasniqi',sex:'M',age:72,weight:78,mrn:'KL-204871',ward:'Kardiologji · shtrati 12',
  dx:['Fibrilacion atrial','Sëmundje kronike e veshkave G3b','Hipertension arterial','Diabet tip 2'],
  allergies:[{agent:'Penicilinë',cls:'penicillin',reaction:'Anafilaksi (2019)',sev:'severe',type:'allergy'}],
  meds:[['warfarin',5,1],['lisinopril',10,1],['atorvastatin',20,1],['metformin',500,2]],
  labs:{eGFR:38,K:5.1,INR:2.6,QTc:445},preg:0,
  quick:[['ibuprofen',400,3],['clarithromycin',500,2],['cefuroxime',500,2],['spironolactone',25,1],['amiodarone',200,1],['paracetamol',1000,3]]},
 {id:'p2',name:'Elira Hoxha',sex:'F',age:31,weight:64,mrn:'KL-311502',ward:'Obstetrikë · ambulator',
  dx:['Shtatzëni 22 javë','Hipotiroidizëm','Infeksion urinar (dyshim)'],
  allergies:[{agent:'Sulfametoksazol',cls:'sulfa-abx',reaction:'Urtikarie (2021)',sev:'mild',type:'allergy'}],
  meds:[['levothyroxine',100,1]],
  labs:{eGFR:110,K:4.0,QTc:420},preg:22,
  quick:[['tmpsmx',960,2],['nitrofurantoin',100,2],['ibuprofen',400,3],['lisinopril',10,1],['aspirin',100,1],['furosemide',40,1]]},
 {id:'p3',name:'Dritan Leka',sex:'M',age:58,weight:92,mrn:'KL-188240',ward:'Mjekësi e brendshme · shtrati 4',
  dx:['Depresion madhor','Hiperlipidemi','Pneumoni e komunitetit','Dhimbje kronike lumbare'],
  allergies:[],
  meds:[['sertraline',100,1],['simvastatin',40,1],['omeprazole',20,1]],
  labs:{eGFR:84,K:4.2,QTc:478},preg:0,
  quick:[['clarithromycin',500,2],['tramadol',50,3],['linezolid',600,2],['azithromycin',500,1],['ondansetron',8,2],['ceftriaxone',2000,1]]},
 {id:'p4',name:'Noa Berisha',sex:'F',age:6,weight:20,mrn:'KL-402113',ward:'Pediatri · urgjenca',
  dx:['Otit akut mesatar','Temperaturë 38,9 °C'],
  allergies:[],meds:[],labs:{QTc:410},preg:0,
  quick:[['amoxicillin',900,2],['paracetamol',500,4],['codeine',10,4],['ibuprofen',200,3],['aspirin',300,3],['amoxicillin',250,2]]}
];

/* Ndërveprimet bar–bar: [A, B, ashpërsia, titulli, mekanizmi, rekomandimi, alternativat] */
const DDI=[
 ['id:warfarin','c:nsaid','high','Ndërveprim: warfarinë + AINS — gjakderdhje','AINS frenojnë funksionin e trombociteve dhe dëmtojnë mukozën gastrike; me antagonistët e vitaminës K rreziku i gjakderdhjes gastrointestinale rritet disa herë.','Shmangeni kombinimin. Për dhimbje përdorni paracetamol (≤2 g/ditë, me monitorim të INR).',['paracetamol']],
 ['id:warfarin','id:aspirin','high','Ndërveprim: warfarinë + aspirinë — gjakderdhje','Efekt antitrombotik aditiv.','Vetëm me indikacion të qartë (p.sh. sindromë koronare akute/stent); shtoni mbrojtje gastrike dhe monitoroni.',[]],
 ['id:warfarin','id:clarithromycin|id:ciprofloxacin|id:fluconazole|id:tmpsmx','high','Ndërveprim: warfarinë — rritje e INR','Frenimi i metabolizmit të warfarinës (CYP2C9/CYP3A4) dhe ndryshimi i florës intestinale rrisin INR dhe rrezikun e gjakderdhjes.','Zgjidhni një alternativë me ndikim më të vogël ose kontrolloni INR brenda 3–5 ditëve dhe përshtatni dozën.',[]],
 ['id:warfarin','id:amiodarone','high','Ndërveprim: warfarinë + amiodaron','Amiodaroni frenon CYP2C9; efekti rritet gradualisht dhe zgjat javë pas ndërprerjes.','Ulni dozën e warfarinës me 30–50% dhe kontrolloni INR çdo javë.',[]],
 ['id:warfarin','id:paracetamol','info','Paracetamol + warfarinë','Doza të rregullta >2 g/ditë për disa ditë mund të rrisin INR.','Nuk kërkon veprim për doza të zakonshme; kontrolloni INR nëse përdoret rregullisht.',[]],
 ['id:warfarin','id:enoxaparin','moderate','Antikoagulim i dyfishtë: warfarinë + enoksaparinë','Zakonisht i qëllimshëm (terapi "bridging"); përndryshe rrezik gjakderdhjeje.','Konfirmoni indikacionin dhe datën e ndërprerjes së enoksaparinës (INR në objektiv).',[],'bridge'],
 ['id:simvastatin','id:clarithromycin','critical','E kundërindikuar: simvastatinë + klaritromicinë','Frenim i fortë i CYP3A4 → rritje e shumëfishtë e përqendrimit të simvastatinës → miopati dhe rabdomiolizë.','Pezulloni simvastatinën gjatë kursit ose zgjidhni azitromicinë (kontrolloni QTc).',['azithromycin']],
 ['id:simvastatin','id:fluconazole','high','Ndërveprim: simvastatinë + flukonazol','Frenim i CYP3A4 → rrezik miopatie.','Pezulloni simvastatinën përkohësisht.',[]],
 ['id:simvastatin','id:amiodarone','high','Ndërveprim: simvastatinë + amiodaron','Rrezik miopatie/rabdomiolize.','Mos e kaloni simvastatinën 20 mg/ditë.',[]],
 ['id:atorvastatin','id:clarithromycin','moderate','Ndërveprim: atorvastatinë + klaritromicinë','Frenim i CYP3A4 → rritje e ekspozimit ndaj atorvastatinës.','Mos e kaloni atorvastatinën 20 mg/ditë gjatë kursit.',['azithromycin']],
 ['c:ssri','id:tramadol','high','Ndërveprim: SSRI + tramadol — sindromë serotoninergjike','Efekt serotoninergjik aditiv; tramadoli ul edhe pragun e konvulsioneve.','Preferoni analgjezik jo-serotoninergjik; nëse përdoret, dozë e ulët dhe monitorim.',['paracetamol']],
 ['c:ssri','id:linezolid','critical','E kundërindikuar: linezolid + SSRI','Linezolidi është frenues i dobët i MAO → rrezik i lartë i sindromës serotoninergjike.','Zgjidhni antibiotik tjetër; nëse linezolidi është i domosdoshëm, pezulloni SSRI dhe monitoroni për 2 javë.',['ceftriaxone']],
 ['c:ssri','id:ondansetron','moderate','Ndërveprim: SSRI + ondansetron','Rrezik serotoninergjik i ulët dhe zgjatje aditive e QT.','Monitoroni simptomat dhe EKG-në te pacientët me rrezik.',[]],
 ['c:ssri','c:nsaid|id:aspirin','moderate','Ndërveprim: SSRI + AINS/aspirinë — gjakderdhje GI','SSRI ulin serotoninën në trombocite; me AINS rritet rreziku i gjakderdhjes së sipërme GI.','Konsideroni mbrojtje gastrike me IPP.',[]],
 ['id:lisinopril','id:spironolactone','high','Ndërveprim: ACE-frenues + spironolakton — hiperkalemi','Të dyja ulin ekskretimin e kaliumit; rreziku rritet me eGFR të ulët.','Kontrolloni K⁺ dhe kreatininën brenda 3 ditëve dhe pas 1 jave; shmangeni kur K⁺ > 5,0 mmol/L.',[]],
 ['id:lisinopril','id:kcl','high','Ndërveprim: ACE-frenues + kalium — hiperkalemi','Kalium shtesë te pacient me ekskretim të reduktuar.','Shmangeni pa hipokalemi të dokumentuar; monitoroni K⁺.',[]],
 ['id:lisinopril','id:tmpsmx','moderate','Ndërveprim: ACE-frenues + trimetoprim — hiperkalemi','Trimetoprimi bllokon kanalet ENaC në tubulin distal (efekt si amiloridi).','Kontrolloni K⁺, sidomos te të moshuarit dhe me SKV.',[]],
 ['id:lisinopril','c:nsaid','moderate','Ndërveprim: ACE-frenues + AINS','Ulje e filtrimit glomerular dhe e efektit antihipertensiv.','Shmangeni te pacientët me SKV; kontrolloni kreatininën.',[]],
 ['id:clopidogrel','id:omeprazole','moderate','Ndërveprim: klopidogrel + omeprazol','Omeprazoli frenon CYP2C19 dhe ul aktivizimin e klopidogrelit.','Preferoni pantoprazol.',['pantoprazole']]
];

const has=(drug,tok)=>tok.split('|').some(t=>{const[k,v]=t.split(':');return k==='id'?drug.id===v:drug.c.includes(v)});

/* =========================================================
   MOTORI I RREGULLAVE
   ========================================================= */
function evaluate(p,order){
 const drug=D[order.id];const daily=order.dose*order.freq;const out=[];
 const add=(a)=>out.push(Object.assign({sev:'high',type:'Njoftim',alts:[],factors:[]},a));
 const meds=p.meds.map(m=>D[m[0]]).filter(Boolean);

 // Alergji
 for(const a of p.allergies){
  if(drug.c.includes(a.cls)||drug.id===a.drugId){
   add({key:'alg-'+a.cls+drug.id,sev:a.type==='intol'?'moderate':'critical',type:'Alergji',
    title:(a.type==='intol'?'Intolerancë e dokumentuar: ':'Alergji e dokumentuar: ')+a.agent,
    detail:`${drug.n} i përket së njëjtës klasë si ${a.agent}. Reagimi i regjistruar: ${a.reaction}.`,
    rec:'Mos e jepni. Zgjidhni një bar nga një klasë tjetër.',alts:altFor(drug,p)});
  } else if(a.cls==='penicillin'&&(drug.c.includes('ceph2')||drug.c.includes('ceph3'))){
   add({key:'xr-pen'+drug.id,sev:'high',type:'Alergji',cross:true,allergySev:a.sev,gen:drug.c.includes('ceph3')?3:2,
    title:'Reaktivitet i mundshëm i kryqëzuar: penicilinë → cefalosporinë',
    detail:`Pacienti ka alergji ndaj penicilinës (${a.reaction}). ${drug.n} është cefalosporinë.`,
    rec:'Rreziku i reaksionit të kryqëzuar është i ulët (rreth 1–2%), më i ulët për gjeneratën e 3-të me zinxhir anësor të ndryshëm. Jepni dozën e parë nën vëzhgim.'});
  } else if(a.cls==='sulfa-abx'&&drug.c.includes('sulfonamide-nonabx')){
   add({key:'xr-sulfa'+drug.id,sev:'high',type:'Alergji',crossSulfa:true,
    title:'Alergji ndaj sulfonamideve: '+drug.n,
    detail:`${drug.n} përmban grup sulfonamid; pacienti ka alergji ndaj sulfametoksazolit (${a.reaction}).`,
    rec:'Reaktiviteti i kryqëzuar mes sulfonamideve antibiotike dhe jo-antibiotike nuk është provuar klinikisht; përdorimi zakonisht është i sigurt.'});
  }
 }

 // Dyfishim
 for(const m of meds){
  if(m.id===drug.id) add({key:'dup-'+drug.id,sev:'high',type:'Dublikim',title:'Porosi e dyfishtë: '+drug.n,detail:`Pacienti e ka tashmë ${drug.n} në terapinë aktive.`,rec:'Rishikoni porosinë ekzistuese në vend që të shtoni një të re.'});
  else{const cls=['statin','ppi','nsaid','ssri','acei'].find(c=>m.c.includes(c)&&drug.c.includes(c));
   if(cls) add({key:'tdup-'+cls+drug.id,sev:'moderate',type:'Dublikim',title:'Dublikim terapeutik: '+m.n+' + '+drug.n,detail:'Dy barna nga e njëjta klasë terapeutike.',rec:'Zakonisht duhet vetëm njëri. Ndërprisni njërin nëse nuk ka arsye specifike.'});}
 }

 // Ndërveprime
 for(const m of meds){
  if(m.id===drug.id) continue;
  for(const r of DDI){
   if((has(m,r[0])&&has(drug,r[1]))||(has(m,r[1])&&has(drug,r[0]))){
    add({key:'ddi-'+[m.id,drug.id].sort().join('-'),sev:r[2],type:'Ndërveprim',title:r[3],detail:r[4],rec:r[5],alts:r[6].filter(x=>x!==drug.id),tag:r[7],other:m.n});
   }
  }
 }

 // QT
 if(drug.qt){
  const lim=p.sex==='F'?460:450;const others=meds.filter(m=>m.qt&&m.id!==drug.id);
  if(p.labs.QTc>=500) add({key:'qt-'+drug.id,sev:'critical',type:'Kundërindikacion',title:'QTc ≥ 500 ms: '+drug.n+' zgjat QT',detail:`QTc i fundit ${p.labs.QTc} ms.`,rec:'Shmangeni. Korrigjoni K⁺/Mg²⁺ dhe konsultoni kardiologun.'});
  else if(p.labs.QTc>=lim) add({key:'qt-'+drug.id,sev:'high',type:'Kundërindikacion',title:'QTc i zgjatur: '+drug.n+' mund ta zgjasë më tej',detail:`QTc i fundit ${p.labs.QTc} ms (kufiri ${lim} ms). Rrezik i torsades de pointes.`,rec:'Preferoni alternativë pa efekt në QT; nëse vazhdoni, EKG pas 2–3 dozave dhe korrigjoni elektrolitet.',alts:drug.c.includes('antibiotic')?['ceftriaxone']:[]});
  if(others.length) add({key:'qtx-'+drug.id,sev:'high',type:'Ndërveprim',title:'Zgjatje aditive e QT: '+drug.n+' + '+others.map(o=>o.n).join(', '),detail:'Dy ose më shumë barna që zgjasin intervalin QT.',rec:'Shmangeni kombinimin ose monitoroni EKG-në.'});
 }

 // Shtatzënia
 if(p.preg){
  const w=p.preg;const P=(sev,t,dt,rec,alts=[])=>add({key:'preg-'+drug.id,sev,type:'Kundërindikacion',title:'Shtatzëni ('+w+' javë): '+t,detail:dt,rec,alts});
  if(drug.id==='lisinopril') P('critical','ACE-frenuesit janë fetotoksikë','Në tremujorin e 2-të dhe të 3-të: oligohidramnioz, hipoplazi pulmonare, insuficiencë renale fetale.','Ndërprisni. Alternativa: labetalol, nifedipinë ose metildopë.');
  if(drug.id==='warfarin') P('critical','warfarina është teratogjene','Embriopati nga warfarina dhe gjakderdhje fetale.','Përdorni heparinë me peshë molekulare të ulët.',['enoxaparin']);
  if(drug.id==='isotretinoin') P('critical','izotretinoina është teratogjen i fuqishëm','Rrezik i lartë i keqformimeve të rënda.','E kundërindikuar absolutisht.');
  if(drug.c.includes('statin')) P('high','statinat zakonisht ndërpriten','Përfitim i vogël gjatë shtatzënisë; rrezik i mundshëm për fetusin.','Ndërpriteni gjatë shtatzënisë, përveç rasteve me rrezik shumë të lartë kardiovaskular.');
  if(drug.c.includes('nsaid')||(drug.id==='aspirin'&&daily>150)) P(w>=30?'critical':w>=20?'high':'moderate','AINS shmangen nga java e 20-të','Rrezik disfunksioni renal fetal dhe oligohidramnioze (FDA 2020); pas javës 30 edhe mbyllje e parakohshme e duktusit arterial.','Përdorni paracetamol.',['paracetamol']);
  if(drug.id==='aspirin'&&daily<=150) add({key:'preg-asa',sev:'info',type:'Njoftim',title:'Aspirinë me dozë të ulët në shtatzëni',detail:'Doza 75–150 mg/ditë përdoret për parandalimin e preeklampsisë te gratë me rrezik.',rec:'Në rregull nëse ka indikacion.'});
  if(drug.id==='doxycycline') P('high','tetraciklinat shmangen','Ngjyrosje e dhëmbëve dhe ndikim në rritjen e kockave të fetusit.','Zgjidhni një alternativë.');
  if(drug.id==='tmpsmx') P('moderate','trimetoprim-sulfametoksazol','Antagonist i folatit (tremujori i 1-rë); rrezik kernikterusi afër lindjes.','Preferoni nitrofurantoinë ose cefalosporinë.',['nitrofurantoin','cefuroxime']);
  if(drug.id==='ciprofloxacin'||drug.id==='fluconazole'||drug.id==='amiodarone') P(drug.id==='amiodarone'?'high':'moderate',drug.n+' — përdorim i kujdesshëm','Të dhëna të kufizuara sigurie ose rrezik i njohur fetal.','Përdorni vetëm nëse nuk ka alternativë më të sigurt.');
  if(drug.id==='nitrofurantoin') add({key:'preg-nit',sev:'info',type:'Njoftim',title:'Nitrofurantoinë në shtatzëni',detail:'E përshtatshme në javën e '+w+'-të; shmanget në afërsi të lindjes (38–42 javë) për rrezik anemie hemolitike neonatale.',rec:'Nuk kërkohet veprim.'});
 }

 // Funksioni renal dhe kaliumi
 const g=p.labs.eGFR;
 if(g!=null){
  if(drug.id==='metformin'){ if(g<30) add({key:'ren-met',sev:'critical',type:'Kundërindikacion',title:'Metforminë me eGFR < 30',detail:`eGFR ${g}. Rrezik acidoze laktike.`,rec:'E kundërindikuar.'});
   else if(g<45&&daily>1000) add({key:'ren-met',sev:'high',type:'Doza',title:'Metforminë: doza e tepërt për eGFR '+g,detail:'Për eGFR 30–44 doza maksimale është 1000 mg/ditë.',rec:'Kufizoni në ≤1000 mg/ditë.'});}
  if(drug.c.includes('nsaid')){ if(g<30) add({key:'ren-nsaid',sev:'high',type:'Kundërindikacion',title:'AINS me eGFR < 30',detail:`eGFR ${g}.`,rec:'Shmangeni.',alts:['paracetamol']});
   else if(g<60) add({key:'ren-nsaid',sev:'moderate',type:'Kundërindikacion',title:'AINS te sëmundja kronike e veshkave',detail:`eGFR ${g} mL/min/1,73 m². AINS mund të përkeqësojnë funksionin renal.`,rec:'Shmangeni ose përdorni dozën më të ulët për kohën më të shkurtër.',alts:['paracetamol']});}
  if(drug.id==='nitrofurantoin'&&g<30) add({key:'ren-nit',sev:'high',type:'Kundërindikacion',title:'Nitrofurantoinë me eGFR < 30',detail:'Efikasitet i ulët dhe toksicitet i rritur (kriteret Beers).',rec:'Zgjidhni antibiotik tjetër.'});
  if(drug.id==='enoxaparin'&&g<30) add({key:'ren-enox',sev:'high',type:'Doza',title:'Enoksaparinë me eGFR < 30',detail:'Akumulim dhe rrezik gjakderdhjeje.',rec:'1 mg/kg një herë në ditë dhe monitorim anti-Xa.'});
  if(drug.id==='spironolactone'&&(g<30||p.labs.K>5)) add({key:'ren-spi',sev:'high',type:'Kundërindikacion',title:'Spironolakton me K⁺ '+p.labs.K+' mmol/L',detail:`K⁺ ${p.labs.K} mmol/L, eGFR ${g}. Fillimi nuk rekomandohet kur K⁺ > 5,0 mmol/L.`,rec:'Mos e filloni derisa K⁺ < 5,0; rishikoni terapinë.'});
  if(drug.id==='kcl'&&p.labs.K>5) add({key:'ren-k',sev:'critical',type:'Kundërindikacion',title:'Kalium me hiperkalemi',detail:`K⁺ ${p.labs.K} mmol/L.`,rec:'Mos e jepni.'});
  if(drug.id==='tramadol'&&g<30) add({key:'ren-tram',sev:'moderate',type:'Doza',title:'Tramadol me eGFR < 30',detail:'Akumulim i metaboliteve.',rec:'Intervali çdo 12 orë, maksimumi 200 mg/ditë.'});
 }

 // Mosha
 if(p.age<12&&(drug.id==='codeine'||drug.id==='tramadol')) add({key:'age-op'+drug.id,sev:'critical',type:'Kundërindikacion',title:drug.n+' te fëmijët nën 12 vjeç',detail:'Metabolizuesit ultra të shpejtë të CYP2D6 mund të zhvillojnë depresion respirator fatal (FDA 2017).',rec:'E kundërindikuar. Përdorni paracetamol ose ibuprofen.',alts:['paracetamol','ibuprofen']});
 if(p.age<16&&drug.id==='aspirin') add({key:'age-asa',sev:'high',type:'Kundërindikacion',title:'Aspirinë te fëmijët — sindroma Reye',detail:'Lidhje me sindromën Reye gjatë infeksioneve virale.',rec:'Përdorni paracetamol ose ibuprofen.',alts:['paracetamol','ibuprofen']});
 if(p.age<8&&drug.id==='doxycycline') add({key:'age-dox',sev:'moderate',type:'Kundërindikacion',title:'Doksiciklinë nën 8 vjeç',detail:'Rrezik ngjyrosjeje të dhëmbëve në kurse të gjata.',rec:'Kurse të shkurtra janë të pranueshme për indikacione specifike.'});
 if(p.age<18&&drug.id==='ciprofloxacin') add({key:'age-cip',sev:'moderate',type:'Kundërindikacion',title:'Fluorokinolon te fëmijët',detail:'Rrezik artropatie/tendinopatie.',rec:'Vetëm kur nuk ka alternativë.'});
 if(p.age>=65&&drug.c.includes('nsaid')) add({key:'beers-nsaid',sev:'moderate',type:'Kundërindikacion',title:'AINS te të moshuarit (kriteret Beers)',detail:'Rrezik i rritur gjakderdhjeje GI, dëmtimi renal dhe insuficience kardiake.',rec:'Shmangni përdorimin kronik.'});
 if(drug.id==='citalopram'&&p.age>60&&daily>20) add({key:'age-cit',sev:'high',type:'Doza',title:'Citalopram > 20 mg mbi 60 vjeç',detail:'Zgjatje e QT e varur nga doza.',rec:'Doza maksimale 20 mg/ditë.'});

 // Doza
 const mx=drug.max;
 if(p.age<18&&drug.ped&&p.weight){
  const mgkg=daily/p.weight;const[lo,hi]=drug.ped;
  if(mgkg>hi*1.5||daily>mx) add({key:'dose-'+drug.id,sev:'critical',type:'Doza',title:`Mbidozim pediatrik: ${drug.n} ${fmt(mgkg)} mg/kg/ditë`,detail:`Doza e porositur ${daily} ${drug.u}/ditë për ${p.weight} kg. Intervali: ${lo}–${hi} mg/kg/ditë.`,rec:`Doza e rekomanduar: ${Math.round(lo*p.weight)}–${Math.round(hi*p.weight)} ${drug.u}/ditë.`});
  else if(mgkg>hi*1.05) add({key:'dose-'+drug.id,sev:'high',type:'Doza',title:`Doza mbi kufirin: ${drug.n} ${fmt(mgkg)} mg/kg/ditë`,detail:`Intervali i rekomanduar: ${lo}–${hi} mg/kg/ditë.`,rec:`Maksimumi për ${p.weight} kg: ${Math.round(hi*p.weight)} ${drug.u}/ditë.`});
  else if(mgkg<lo*0.8) add({key:'dose-'+drug.id,sev:'moderate',type:'Doza',title:`Doza nën intervalin terapeutik: ${fmt(mgkg)} mg/kg/ditë`,detail:`Intervali i rekomanduar: ${lo}–${hi} mg/kg/ditë.`,rec:`Konsideroni ${Math.round(lo*p.weight)}–${Math.round(hi*p.weight)} ${drug.u}/ditë.`});
 } else if(daily>mx){
  add({key:'dose-'+drug.id,sev:daily>=mx*1.5?'critical':'high',type:'Doza',title:`Doza ditore mbi maksimumin: ${drug.n} ${daily} ${drug.u}`,detail:`Maksimumi i rekomanduar: ${mx} ${drug.u}/ditë.`,rec:`Ulni dozën në ≤ ${mx} ${drug.u}/ditë.`});
 }

 return out;
}
const fmt=n=>(Math.round(n*10)/10).toString().replace('.',',');
function altFor(drug,p){
 if(drug.c.includes('penicillin')) return p.age<12?['azithromycin']:['azithromycin'];
 if(drug.c.includes('sulfa-abx')) return ['nitrofurantoin'];
 if(drug.c.includes('nsaid')) return ['paracetamol'];
 return [];
}

/* Zhurma e sistemit tradicional: njoftime gjenerike që shfaqen si sinjalizime */
function noise(p,order){
 const drug=D[order.id];const n=[{key:'n-gen',sev:'info',type:'Njoftim',title:'Kujtesë: verifikoni identitetin dhe alergjitë e pacientit',detail:'Ky njoftim shfaqet për çdo porosi.',rec:'Konfirmoni.',noise:1}];
 if(drug.c.includes('antibiotic')) n.push({key:'n-abx',sev:'info',type:'Njoftim',title:'Politika e antibiotikëve: dokumentoni indikacionin',detail:'Kërkesë administrative.',rec:'Plotësoni fushën e indikacionit.',noise:1});
 if(['atorvastatin','omeprazole','enoxaparin','ceftriaxone','linezolid','amiodarone','clopidogrel'].includes(drug.id)) n.push({key:'n-form',sev:'info',type:'Njoftim',title:'Formulari spitalor: kontrolloni disponueshmërinë',detail:'Bari mund të mos jetë në stokun e repartit.',rec:'Kontaktoni farmacinë nëse nevojitet.',noise:1});
 return n;
}

/* Vlerësimi kontekstual (AI e simuluar + rregulla personalizimi) */
const BASE_SCORE={critical:95,high:78,moderate:55,info:22};
function contextualize(a,p,role,ack){
 let s=BASE_SCORE[a.sev];const f=[`Ashpërsia bazë sipas bazës së njohurive: ${SEV_LABEL[a.sev]} (${s})`];
 if(a.cross){ if(a.allergySev==='severe'){s-=25;f.push('Reaksioni i kryqëzuar penicilinë–cefalosporinë ~1–2%: −25');} else {s-=50;f.push('Reagim i mëparshëm i lehtë + rrezik i ulët kryqëzimi: −50');}
  if(a.gen===3){s-=8;f.push('Cefalosporinë e gjeneratës 3 (zinxhir anësor i ndryshëm): −8');}}
 if(a.crossSulfa){s-=55;f.push('Pa reaktivitet të provuar mes sulfonamideve antibiotike dhe jo-antibiotike: −55');}
 if(a.type==='Ndërveprim'&&/gjakderdhje|INR/.test(a.title)&&p.age>=65){s+=6;f.push('Mosha ≥ 65 rrit rrezikun e gjakderdhjes: +6');}
 if(/hiperkalemi|K⁺/i.test(a.title+a.detail)&&p.labs.K>=5){s+=8;f.push(`K⁺ aktual ${p.labs.K} mmol/L: +8`);}
 if(/AINS|renal/i.test(a.title)&&p.labs.eGFR<45){s+=6;f.push(`eGFR ${p.labs.eGFR}: +6`);}
 if(a.tag==='bridge'&&role==='card'){s-=30;f.push('Roli: kardiolog — terapia "bridging" është praktikë e zakonshme: −30');}
 if(role==='pharm'&&(a.sev==='info'||a.type==='Dublikim')){s+=20;f.push('Roli: farmacist klinik — shfaq detaje farmaceutike: +20');}
 if(ack&&a.sev!=='critical'){s-=20;f.push('E keni trajtuar këtë sinjalizim më parë për këtë pacient: −20');}
 if(ack&&a.sev==='critical')f.push('Sinjalizim kritik: nuk ulet kurrë nga përsëritja');
 s=Math.max(3,Math.min(99,s));
 const tier=s>=88?'critical':s>=68?'high':s>=40?'moderate':'info';
 return Object.assign({},a,{score:s,tier,factors:f});
}

/* =========================================================
   GJENDJA E DEMOS
   ========================================================= */
const clone=o=>JSON.parse(JSON.stringify(o));
let S;
function freshState(){
 return {patients:clone(BASE_PATIENTS),pid:'p1',mode:'trad',role:'gp',acks:{},reports:[],
  stats:{trad:{orders:0,alerts:0,inter:0,clicks:0,ms:0,overrides:0,changed:0,silent:0},smart:{orders:0,alerts:0,inter:0,clicks:0,ms:0,overrides:0,changed:0,silent:0}}};
}
S=freshState();
const P=()=>S.patients.find(p=>p.id===S.pid);

function renderPatients(){
 $('#ptList').innerHTML=S.patients.map(p=>`<button type="button" class="pt" data-pid="${p.id}" aria-pressed="${p.id===S.pid}"><b>${esc(p.name)}</b><small>${p.age} vjeç · ${esc(p.dx[0])}</small></button>`).join('');
}
function renderPatient(){
 const p=P();const L=p.labs;
 const lab=(k,v,u,bad)=>v==null?'':`<span class="lab ${bad?'bad':''}">${k} ${v}${u}</span>`;
 const labs=[lab('eGFR',L.eGFR,'',L.eGFR!=null&&L.eGFR<60),lab('K⁺',L.K,' mmol/L',L.K>5),lab('INR',L.INR,'',false),lab('QTc',L.QTc,' ms',L.QTc>=(p.sex==='F'?460:450)),p.preg?`<span class="lab bad">Shtatzëni ${p.preg} javë</span>`:'',`<span class="lab">Pesha ${p.weight} kg</span>`].join('');
 $('#ptCard').innerHTML=`<div><h3>${esc(p.name)}</h3><div class="pt-meta">${p.sex==='F'?'F':'M'} · ${p.age} vjeç · ${esc(p.mrn)} · ${esc(p.ward)}</div></div>
 <div class="labs">${labs}</div>
 <div class="pt-cols">
  <div><h5>Diagnozat</h5><ul>${p.dx.map(d=>`<li>${esc(d)}</li>`).join('')}</ul></div>
  <div><h5>Alergji / intoleranca</h5><ul>${p.allergies.length?p.allergies.map(a=>`<li class="alg ${a.isNew?'new':''}">${esc(a.agent)} — ${esc(a.reaction)}</li>`).join(''):'<li>Nuk ka alergji të njohura</li>'}</ul></div>
  <div><h5>Terapia aktive</h5><ul>${p.meds.length?p.meds.map(m=>`<li class="${m[3]?'new':''}">${esc(D[m[0]].n)} ${m[1]} ${D[m[0]].u} × ${m[2]}</li>`).join(''):'<li>Asnjë</li>'}</ul></div>
 </div>`;
 $('#quick').innerHTML=p.quick.map(q=>`<button type="button" data-q="${q.join(',')}">${esc(D[q[0]].n)} ${q[1]} ${D[q[0]].u} × ${q[2]}</button>`).join('');
 const sel=$('#adrDrug');sel.innerHTML=p.meds.map(m=>`<option value="${m[0]}">${esc(D[m[0]].n)}</option>`).join('')||'<option value="">— Pacienti nuk ka barna —</option>';
 renderReports();
}
function renderMeters(){
 const st=S.stats[S.mode];
 const m=[['Porosi',st.orders],['Sinjalizime',st.alerts],['Ndërprerëse',st.inter],['Klikime',st.clicks],['Koha në dritare',(st.ms/1000).toFixed(1)+' s'],['Të heshtura',st.silent]];
 $('#meters').innerHTML=m.map(x=>`<div class="meter"><b>${x[1]}</b><span>${x[0]}</span></div>`).join('');
}
function log(text,cls=''){
 const li=document.createElement('li');li.className=cls;
 li.innerHTML=`<time>${now()} · ${S.mode==='trad'?'Tradicional':'Inteligjent'}</time><span>${text}</span>`;
 $('#log').prepend(li);
}
function renderAll(){renderPatients();renderPatient();renderMeters();renderCmp();}

/* Formulari i porosisë */
const drugByName=n=>DRUGS.find(d=>d.n.toLowerCase()===String(n).trim().toLowerCase())||DRUGS.find(d=>d.n.toLowerCase().startsWith(String(n).trim().toLowerCase())&&n.trim().length>2);
$('#drugList').innerHTML=DRUGS.map(d=>`<option value="${esc(d.n)}"></option>`).join('');
function setOrder(id,dose,freq){
 const d=D[id];$('#drugIn').value=d.n;$('#doseIn').value=dose??d.d;$('#freqIn').value=String(freq??d.f);$('#unitOut').textContent=d.u;updDaily();
}
function updDaily(){
 const d=drugByName($('#drugIn').value);const dose=+$('#doseIn').value;const fr=+$('#freqIn').value;
 if(d){$('#unitOut').textContent=d.u;}
 $('#dailyOut').textContent=d&&dose?`Doza ditore: ${dose*fr} ${d.u}`+(P().age<18&&P().weight?` (${fmt(dose*fr/P().weight)} ${d.u}/kg)`:''):'Doza ditore: –';
}
$('#drugIn').addEventListener('change',()=>{const d=drugByName($('#drugIn').value);if(d&&!$('#doseIn').value){$('#doseIn').value=d.d;$('#freqIn').value=String(d.f);}updDaily();});
$('#drugIn').addEventListener('input',updDaily);
$('#doseIn').addEventListener('input',updDaily);
$('#doseIn').addEventListener('focus',e=>e.target.select());
$('#freqIn').addEventListener('change',updDaily);
$('#quick').addEventListener('click',e=>{const b=e.target.closest('button[data-q]');if(!b)return;const[id,dose,fr]=b.dataset.q.split(',');setOrder(id,+dose,+fr);$('#passive').innerHTML='';});

$('#orderForm').addEventListener('submit',e=>{e.preventDefault();
 const d=drugByName($('#drugIn').value);const dose=+$('#doseIn').value;const freq=+$('#freqIn').value;
 if(!d){toast('Zgjidhni një bar nga lista.');$('#drugIn').focus();return;}
 if(!(dose>0)){toast('Shkruani një dozë të vlefshme.');$('#doseIn').focus();return;}
 submitOrder({id:d.id,dose,freq});
});

let modalResolve=null;
async function submitOrder(order){
 const p=P();const st=S.stats[S.mode];const drug=D[order.id];
 st.orders++;$('#passive').innerHTML='';
 let alerts=evaluate(p,order);
 // pastro dublikatat sipas çelësit
 const seen=new Set();alerts=alerts.filter(a=>!seen.has(a.key)&&seen.add(a.key));
 let result;
 if(S.mode==='trad'){
  const all=[...noise(p,order),...alerts];
  st.alerts+=all.length;
  log(`Porosi: <b>${esc(drug.n)} ${order.dose} ${drug.u} × ${order.freq}</b> → ${all.length} sinjalizime`);
  result=await tradFlow(all,order);
 }else{
  const ctx=alerts.map(a=>contextualize(a,p,S.role,S.acks[p.id+a.key]));
  const silent=noise(p,order).length+ctx.filter(a=>a.tier==='info').length;
  st.alerts+=ctx.length+noise(p,order).length;st.silent+=silent;
  const inter=ctx.filter(a=>a.tier==='critical'||a.tier==='high').sort((a,b)=>b.score-a.score);
  const pas=ctx.filter(a=>a.tier==='moderate'||(S.role==='pharm'&&a.tier==='info'));
  log(`Porosi: <b>${esc(drug.n)} ${order.dose} ${drug.u} × ${order.freq}</b> → ${inter.length} ndërprerëse, ${pas.length} pasive, ${silent} të heshtura`,'l-sil');
  renderPassive(pas,ctx.filter(a=>a.tier==='info'&&S.role!=='pharm'),silent);
  result=inter.length?await smartFlow(inter,order):{sign:true};
  ctx.forEach(a=>{S.acks[p.id+a.key]=1});
 }
 if(result.sign){
  const ex=p.meds.find(m=>m[0]===order.id);
  if(ex){ex[1]=order.dose;ex[2]=order.freq;ex[3]=1;} else p.meds.push([order.id,order.dose,order.freq,1]);
  log(`✔ Nënshkruar: ${esc(drug.n)}`,'l-acc');toast('Porosia u nënshkrua: '+drug.n);
  $('#orderForm').reset();$('#unitOut').textContent='mg';updDaily();
 }else if(result.alt){
  st.changed++;setOrder(result.alt);log(`↺ U zëvendësua me ${esc(D[result.alt].n)} — rishikoni dhe nënshkruani`,'l-acc');toast('Alternativa u vendos në formular. Nënshkruajeni për ta kontrolluar.');
 }else{
  st.changed++;log(`✖ Porosia u anulua: ${esc(drug.n)}`,'l-acc');toast('Porosia u anulua.');
 }
 renderPatient();renderMeters();renderCmp();
 setTimeout(()=>p.meds.forEach(m=>m[3]=0),1600);
}

function renderPassive(pas,silentList,silent){
 const box=$('#passive');
 let h=pas.map(a=>`<div class="p-alert ${a.tier==='info'?'info':''}"><b>${esc(a.title)}</b>${esc(a.rec)} <span class="note">· Rëndësia ${a.score}/100</span></div>`).join('');
 if(silent) h+=`<div class="p-alert info"><b>${silent} sinjalizime me vlerë të ulët u heshtën</b>U regjistruan për auditim, pa ndërprerë punën.${silentList.length?' ('+silentList.map(a=>esc(a.title)).join('; ')+')':''}</div>`;
 if(!pas.length&&!silent) h='';
 box.innerHTML=h;
}

/* Rrjedha tradicionale: një dritare për çdo sinjalizim, e njëjta pamje */
async function tradFlow(all,order){
 const st=S.stats.trad;
 for(let i=0;i<all.length;i++){
  const a=all[i];st.inter++;
  const t0=performance.now();
  const r=await openModal(`<div class="mb-h trad"><h3 id="modalTitle">⚠ PARALAJMËRIM</h3><span class="count">${i+1} nga ${all.length}</span></div>
   <div class="mb-b trad-body"><div class="tb"><b>${esc(a.title)}</b>${esc(a.detail)}<br><br>${esc(a.rec)}</div>
   <p class="note">Sistemi tradicional: e njëjta pamje dhe e njëjta ndërprerje për çdo sinjalizim, pavarësisht rëndësisë.</p></div>
   <div class="mb-f"><button class="btn ghost" data-r="cancel" type="button">Anulo porosinë</button><button class="btn primary" data-r="ovr" type="button">Anashkalo</button></div>`);
  st.ms+=performance.now()-t0;st.clicks++;
  if(r==='cancel'){log(`Anuluar te sinjalizimi ${i+1}/${all.length}`,'l-acc');return{sign:false};}
  st.overrides++;
  log(`Anashkaluar: ${esc(a.title)}`,a.sev==='critical'&&!a.noise?'l-crit':'l-ovr');
 }
 return{sign:true};
}

/* Rrjedha inteligjente: një kartë e konsoliduar me veprime */
const REASONS=['Përfitimi klinik tejkalon rrezikun','Pacienti e ka toleruar më parë','Do të monitorohet (analiza / EKG)','Desensibilizim i planifikuar / nën vëzhgim','Sinjalizimi nuk është i saktë për këtë pacient'];
function smartFlow(list,order){
 const st=S.stats.smart;st.inter++;
 const t0=performance.now();
 const hard=list.some(a=>a.tier==='critical');
 const html=`<div class="mb-h"><span class="sev-tag ${hard?'critical':'high'}">${hard?'Ndalesë e fortë':'Kërkon vëmendje'}</span><h3 id="modalTitle">${esc(D[order.id].n)} ${order.dose} ${D[order.id].u} × ${order.freq}</h3></div>
 <div class="mb-b">${list.map((a,i)=>`<div class="al ${a.tier}" data-i="${i}">
   <div class="al-h"><span class="sev-tag ${a.tier}">${SEV_LABEL[a.tier]}</span><strong>${esc(a.title)}</strong></div>
   <p>${esc(a.detail)}</p><div class="rec"><b>Rekomandim:</b> ${esc(a.rec)}</div>
   <details class="why"><summary>Pse ky nivel? Rëndësia ${a.score}/100</summary><ul>${a.factors.map(f=>`<li>${esc(f)}</li>`).join('')}</ul><p class="note">Model i thjeshtuar demonstrues, jo model klinik i validuar.</p></details>
   <div class="al-acts">${a.alts.filter(x=>D[x]).map(x=>`<button class="btn ok sm" type="button" data-alt="${x}">Zëvendëso me ${esc(D[x].n)}</button>`).join('')}
    <select aria-label="Arsyeja e anashkalimit" data-reason><option value="">Arsyeja e anashkalimit…</option>${REASONS.map(r=>`<option>${esc(r)}</option>`).join('')}</select></div>
  </div>`).join('')}
  ${hard?`<label class="chk"><input type="checkbox" id="hardChk"> Konfirmoj se e kam vlerësuar rrezikun kritik dhe marr përgjegjësinë për vazhdimin.</label>`:''}
 </div>
 <div class="mb-f"><button class="btn ghost" data-r="cancel" type="button">Anulo porosinë</button><button class="btn primary" data-r="ovr" type="button" id="ovrBtn" disabled>Vazhdo me arsye</button></div>`;
 return new Promise(res=>{
  openModal(html,(box)=>{
   const check=()=>{const ok=$$('[data-reason]',box).every(s=>s.value)&&(!hard||$('#hardChk',box).checked);$('#ovrBtn',box).disabled=!ok;};
   box.addEventListener('change',check);
   box.addEventListener('click',e=>{const b=e.target.closest('[data-alt]');if(b){close({alt:b.dataset.alt});}});
  }).then(r=>{
   st.ms+=performance.now()-t0;st.clicks+=1+(r==='ovr'?list.length:0);
   if(r&&r.alt){log(`Pranuar sugjerimi: ${esc(D[r.alt].n)}`,'l-acc');return res({alt:r.alt});}
   if(r==='ovr'){st.overrides+=list.length;list.forEach((a,i)=>{const r=($(`#modalBox .al[data-i="${i}"]`)||{dataset:{}}).dataset.reason||'';log(`Anashkaluar me arsye „${esc(r)}” — ${esc(a.title)}`,a.tier==='critical'?'l-crit':'l-ovr');});return res({sign:true});}
   res({sign:false});
  });
  const close=(v)=>{if(modalResolve){const f=modalResolve;modalResolve=null;$('#modal').hidden=true;f(v);}};
 });
}

let lastFocus=null;
function openModal(html,init){
 const m=$('#modal');const box=$('#modalBox');box.innerHTML=html;m.hidden=false;lastFocus=document.activeElement;
 return new Promise(res=>{
  modalResolve=(v)=>{lastFocus&&lastFocus.focus&&lastFocus.focus({preventScroll:true});res(v)};
  init&&init(box);
  box.onclick=e=>{const b=e.target.closest('[data-r]');if(b&&!b.disabled){
   if(b.dataset.r==='ovr'){$$('[data-reason]',box).forEach((s,i)=>{const al=s.closest('.al');if(al)al.dataset.reason=s.value});}
   const f=modalResolve;modalResolve=null;m.hidden=true;f&&f(b.dataset.r);}};
  const first=box.querySelector('.btn.primary:not([disabled]),.btn');first&&first.focus();
 });
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden&&modalResolve){const f=modalResolve;modalResolve=null;$('#modal').hidden=true;f('cancel');}});

/* Modaliteti, roli, pacienti, pamjet */
function setMode(m){S.mode=m;$$('[data-mode]').forEach(b=>b.setAttribute('aria-selected',b.dataset.mode===m));$('#passive').innerHTML='';renderMeters();log(m==='trad'?'Kaluat në sistemin tradicional':'Kaluat në sistemin inteligjent','l-sil');}
$$('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
$('#roleSel').addEventListener('change',e=>{S.role=e.target.value;log('Roli: '+esc(e.target.selectedOptions[0].textContent),'l-sil');});
$('#ptList').addEventListener('click',e=>{const b=e.target.closest('[data-pid]');if(!b)return;selectPatient(b.dataset.pid);});
function selectPatient(id){S.pid=id;$('#orderForm').reset();$('#passive').innerHTML='';updDaily();renderPatients();renderPatient();}
function setView(v){$$('[data-view]').forEach(b=>b.setAttribute('aria-selected',b.dataset.view===v));$$('.view').forEach(x=>x.hidden=x.id!==v);if(v==='v-stats')renderCmp();}
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
$('#resetBtn').addEventListener('click',()=>{S=freshState();$('#log').innerHTML='';$('#roleSel').value='gp';setMode('trad');$('#orderForm').reset();renderAll();toast('Demo u rifillua.');});

/* Krahasimi */
function cmpBars(rows,max){
 return rows.map(r=>{const mx=max||Math.max(1,...r.v);return `<div class="cmp-row"><span>${r.l}</span><div class="cbars">
  <div class="cbar"><div><i class="trad" style="width:${r.v[0]/mx*100}%"></i></div><b>${r.f?r.f(r.v[0]):r.v[0]}</b></div>
  <div class="cbar"><div><i class="smart" style="width:${r.v[1]/mx*100}%"></i></div><b>${r.f?r.f(r.v[1]):r.v[1]}</b></div></div></div>`}).join('');
}
const KEY='<div class="key"><span><i style="background:#5d6873"></i>Tradicional</span><span><i style="background:var(--blue)"></i>Inteligjent</span></div>';
function renderCmp(){
 const a=S.stats.trad,b=S.stats.smart;
 if(!a.orders&&!b.orders){$('#cmp').innerHTML='<div class="empty">Bëni të paktën një porosi në secilin sistem (ose nisni demon e udhëhequr) për të parë krahasimin.</div>';return;}
 const per=(x,k)=>x.orders?x[k]/x.orders:0;
 $('#cmp').innerHTML=`<h4>Krahasimi i sesionit tuaj (mesatarja për porosi)</h4>${KEY}`+cmpBars([
  {l:'Sinjalizime të gjeneruara',v:[per(a,'alerts'),per(b,'alerts')],f:v=>fmt(v)},
  {l:'Dritare ndërprerëse',v:[per(a,'inter'),per(b,'inter')],f:v=>fmt(v)},
  {l:'Klikime',v:[per(a,'clicks'),per(b,'clicks')],f:v=>fmt(v)},
  {l:'Koha në dritare',v:[per(a,'ms')/1000,per(b,'ms')/1000],f:v=>fmt(v)+' s'}
 ])+`<p class="note">Porosi: tradicional ${a.orders}, inteligjent ${b.orders}. Koha është matur realisht nga hapja deri në mbylljen e dritareve në këtë shfletues.</p>`;
}

/* Raportimi i reagimeve — Naranjo */
const NAR=[
 ['A ka raporte të mëparshme përfundimtare për këtë reagim?',1,0,0],
 ['A u shfaq reagimi pasi u dha bari i dyshuar?',2,-1,0],
 ['A u përmirësua reagimi kur bari u ndërpre ose u dha antagonist specifik?',1,0,0],
 ['A u rishfaq reagimi kur bari u dha përsëri?',2,-1,0],
 ['A ka shkaqe alternative që mund ta kenë shkaktuar vetë reagimin?',-1,2,0],
 ['A u rishfaq reagimi kur u dha placebo?',-1,1,0],
 ['A u gjet bari në gjak në përqendrime toksike?',1,0,0],
 ['A u rëndua reagimi me rritjen e dozës ose u lehtësua me uljen e saj?',1,0,0],
 ['A kishte pacienti reagim të ngjashëm ndaj të njëjtit bar ose barnave të ngjashme më parë?',1,0,0],
 ['A u konfirmua reagimi me ndonjë provë objektive?',1,0,0]
];
$('#naranjo').innerHTML=NAR.map((q,i)=>`<div class="nq"><span>${i+1}. ${q[0]}</span><div class="opts" role="radiogroup" aria-label="Pyetja ${i+1}">
 <label><input type="radio" name="nq${i}" value="1">Po</label><label><input type="radio" name="nq${i}" value="2">Jo</label><label><input type="radio" name="nq${i}" value="3" checked>Nuk dihet</label></div></div>`).join('');
function narScore(){let s=0;NAR.forEach((q,i)=>{const v=+($(`input[name=nq${i}]:checked`)||{}).value||3;s+=q[v]});return s;}
function narCat(s){return s>=9?['E sigurt','critical']:s>=5?['E mundshme (probable)','high']:s>=1?['E mundur (possible)','moderate']:['E dyshimtë','info'];}
function updNar(){const s=narScore();const[c,k]=narCat(s);$('#narPts').textContent=s;const t=$('#narCat');t.textContent=c;t.className='sev-tag '+k;}
$('#naranjo').addEventListener('change',updNar);
const SEVTXT={mild:'E lehtë',moderate:'Mesatare',severe:'E rëndë',life:'Kërcënuese për jetën'};
$('#adrForm').addEventListener('submit',e=>{e.preventDefault();
 const p=P();const id=$('#adrDrug').value;if(!id){toast('Pacienti nuk ka barna aktive.');return;}
 const desc=$('#adrDesc').value.trim();if(!desc){$('#adrDesc').focus();return;}
 const s=narScore();const[cat]=narCat(s);const type=$('#adrType').value;const sev=$('#adrSev').value;
 const rep={id:Date.now(),pid:p.id,drug:id,desc,sev,type,score:s,cat,out:$('#adrOut').value,date:new Date().toLocaleDateString('sq-AL')};
 S.reports.unshift(rep);
 const d=D[id];const cls=type==='allergy'?(d.c.find(c=>['penicillin','sulfa-abx','nsaid','macrolide','fluoroquinolone','statin','ssri','acei'].includes(c))||null):null;
 p.allergies.push({agent:d.n,cls:cls||('drug-'+id),drugId:id,reaction:desc+' ('+rep.date+')',sev:sev==='mild'?'mild':'severe',type,isNew:1});
 p.meds=p.meds.filter(m=>m[0]!==id);
 log(`Raport reagimi: ${esc(d.n)} — ${esc(cat)} (Naranjo ${s}). Bari u ndërpre dhe u shtua në listën e ${type==='allergy'?'alergjive':'intolerancave'}.`,'l-crit');
 $('#adrForm').reset();updNar();renderPatient();toast('Raporti u regjistrua. Provoni ta porositni sërish barin.');
 setTimeout(()=>p.allergies.forEach(a=>a.isNew=0),1600);
});
function renderReports(){
 const list=S.reports.filter(r=>r.pid===S.pid);
 $('#adrList').innerHTML=list.map(r=>`<div class="adr-item"><div class="row"><b>${esc(D[r.drug].n)} — ${esc(SEVTXT[r.sev])}</b><span class="sev-tag ${narCat(r.score)[1]}">${esc(r.cat)} · ${r.score} pikë</span></div><div>${esc(r.desc)}</div><div class="row"><span class="note">${esc(r.date)} · Rezultati: ${esc(r.out)}</span><button class="btn ghost sm" type="button" data-copy="${r.id}">Kopjo raportin</button></div></div>`).join('');
}
$('#adrList').addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;const r=S.reports.find(x=>x.id==b.dataset.copy);const p=S.patients.find(x=>x.id===r.pid);
 const txt=`RAPORT I REAGIMIT TË PADËSHIRUAR\nPacienti: ${p.name} (${p.mrn}), ${p.age} vjeç, ${p.sex}\nBari i dyshuar: ${D[r.drug].n}\nReagimi: ${r.desc}\nAshpërsia: ${SEVTXT[r.sev]}\nRezultati: ${r.out}\nShkakësia (Naranjo): ${r.score} — ${r.cat}\nData: ${r.date}`;
 try{await navigator.clipboard.writeText(txt);toast('Raporti u kopjua.');}catch{toast('Kopjimi nuk u lejua nga shfletuesi.');}
});

/* =========================================================
   DEMO E UDHËHEQUR
   ========================================================= */
const TOUR=[
 {t:'Ky është moduli i porosive (CPOE) i një kartele elektronike. Pacienti: Arben Krasniqi, 72 vjeç, në warfarinë, me SKV (eGFR 38), K⁺ 5,1 dhe alergji anafilaktike ndaj penicilinës.',run:async()=>{setView('v-order');selectPatient('p1');setMode('trad');hl('#ptCard');}},
 {t:'Mjeku porosit ibuprofen 400 mg × 3 për dhimbje kyçesh — në sistemin TRADICIONAL.',run:async()=>{hl('#orderForm');setOrder('ibuprofen',400,3);}},
 {t:'Shikoni: një varg dritaresh njësoj të kuqe, njëra pas tjetrës — kujtesa administrative dhe rreziku real i gjakderdhjes kanë të njëjtën pamje. Kjo është rruga drejt alert fatigue.',run:async()=>{submitOrder({id:'ibuprofen',dose:400,freq:3});await sleep(600);await autoClick('ovr',1200,8);}},
 {t:'Tani e njëjta porosi në sistemin INTELIGJENT. Sinjalizimet vlerësohen sipas kontekstit të pacientit dhe vetëm rreziqet e larta ndërpresin punën.',run:async()=>{setMode('smart');resetMeds();setOrder('ibuprofen',400,3);hl('.seg.big');}},
 {t:'Një kartë e vetme, e renditur sipas rëndësisë, me shpjegim "pse" dhe me një veprim me një klikim: zëvendëso me paracetamol. Sinjalizimet me vlerë të ulët u heshtën.',run:async()=>{submitOrder({id:'ibuprofen',dose:400,freq:3});await sleep(1400);const b=$('#modalBox [data-alt]');if(b){b.classList.add('hl');await sleep(1400);b.click();}}},
 {t:'Cefalosporinë për pacientin me alergji ndaj penicilinës. Sistemi tradicional do ta trajtonte si alergji të plotë; sistemi inteligjent e di që rreziku i kryqëzimit është ~1–2% dhe e shfaq si sinjalizim pasiv.',run:async()=>{setOrder('ceftriaxone',1000,1);await sleep(500);submitOrder({id:'ceftriaxone',dose:1000,freq:1});await sleep(300);hl('#passive');}},
 {t:'Pacientja Elira, shtatzënë 22 javë, me alergji ndaj sulfametoksazolit. Porosia trimetoprim-sulfametoksazol shkakton një ndalesë të fortë — alergji e dokumentuar + rrezik në shtatzëni.',run:async()=>{selectPatient('p2');setOrder('tmpsmx',960,2);await sleep(500);submitOrder({id:'tmpsmx',dose:960,freq:2});await sleep(2200);const b=$('#modalBox [data-alt]');if(b){b.classList.add('hl');await sleep(1200);b.click();}}},
 {t:'Pediatri: Noa, 6 vjeç, 20 kg. Kodeina kundërindikohet nën 12 vjeç (FDA 2017) — ndalesë e fortë me alternativa.',run:async()=>{selectPatient('p4');setOrder('codeine',10,4);await sleep(500);submitOrder({id:'codeine',dose:10,freq:4});await sleep(2400);const b=$('#modalBox [data-alt]');if(b){b.classList.add('hl');await sleep(1000);b.click();}}},
 {t:'Farmakovigjilenca: reagimet e dokumentuara me shkallën Naranjo ushqejnë kartelën — porositë e ardhshme të këtij bari do të gjenerojnë sinjalizim alergjie.',run:async()=>{setView('v-adr');hl('#adrForm');}},
 {t:'Krahasimi i matur gjatë kësaj demoje: sa sinjalizime, dritare, klikime dhe kohë kërkoi secili sistem për porosi.',run:async()=>{setView('v-stats');hl('#cmp');}}
];
let tourI=0,tourAuto=false,tourBusy=false,tourTimer=null;
function hl(sel){$$('.hl').forEach(x=>x.classList.remove('hl'));const el=$(sel);if(el){el.classList.add('hl');el.scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'});}}
function resetMeds(){const p=S.patients.find(x=>x.id==='p1');const b=BASE_PATIENTS.find(x=>x.id==='p1');p.meds=clone(b.meds);renderPatient();}
async function autoClick(kind,delay,max){for(let i=0;i<max;i++){await sleep(delay);if($('#modal').hidden)return;const b=$(`#modalBox [data-r=${kind}]`);if(!b)return;b.click();}}
async function tourGo(i){
 tourI=i;clearTimeout(tourTimer);
 if(i>=TOUR.length){endTour();toast('Demo përfundoi. Tani provojeni vetë!');return;}
 $('#tourStep').textContent=`Hapi ${i+1} nga ${TOUR.length}`;$('#tourText').textContent=TOUR[i].t;
 $('#tourNext').textContent=i===TOUR.length-1?'Përfundo':'Tjetër';
 tourBusy=true;$('#tourNext').disabled=true;
 try{await TOUR[i].run();}catch(err){console.error(err);}
 tourBusy=false;$('#tourNext').disabled=false;
 if(tourAuto) tourTimer=setTimeout(()=>tourGo(tourI+1),5200);
}
function endTour(){$('#tour').hidden=true;clearTimeout(tourTimer);$$('.hl').forEach(x=>x.classList.remove('hl'));tourAuto=false;$('#tourAuto').textContent='Auto: joaktive';}
$('#tourBtn').addEventListener('click',()=>{S=freshState();$('#log').innerHTML='';renderAll();$('#tour').hidden=false;$('#demo').scrollIntoView({behavior:reduced?'auto':'smooth'});tourGo(0);});
$('#tourNext').addEventListener('click',()=>{if(!tourBusy)tourGo(tourI+1)});
$('#tourExit').addEventListener('click',endTour);
$('#tourAuto').addEventListener('click',()=>{tourAuto=!tourAuto;$('#tourAuto').textContent='Auto: '+(tourAuto?'aktive':'joaktive');if(tourAuto&&!tourBusy)tourTimer=setTimeout(()=>tourGo(tourI+1),2000);else clearTimeout(tourTimer);});

/* =========================================================
   SIMULIMI I 500 POROSIVE
   ========================================================= */
$('#batchRun').addEventListener('click',()=>{
 const N=500;const T={total:0,inter:0,crit:0,high:0,mod:0,info:0},M={total:0,inter:0,crit:0,high:0,mod:0,info:0};
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const acks={};
 for(let i=0;i<N;i++){
  const p=clone(BASE_PATIENTS[Math.floor(rnd()*4)]);const d=DRUGS[Math.floor(rnd()*DRUGS.length)];
  if(d.id==='isotretinoin'&&!p.preg&&rnd()<.7) continue;
  const dose=p.age<18&&d.ped?Math.round((d.ped[0]+d.ped[1])/2*p.weight/d.f):d.d*(rnd()<.06?3:1);
  const o={id:d.id,dose,freq:d.f};
  const al=evaluate(p,o);const nz=noise(p,o);
  T.total+=al.length+nz.length;T.inter+=al.length+nz.length;
  al.forEach(a=>{T[{critical:'crit',high:'high',moderate:'mod',info:'info'}[a.sev]]++});T.info+=nz.length;
  M.total+=al.length+nz.length;
  const ctx=al.map(a=>{const c=contextualize(a,p,'gp',acks[p.id+a.key]);acks[p.id+a.key]=1;return c;});
  ctx.forEach(a=>{M[{critical:'crit',high:'high',moderate:'mod',info:'info'}[a.tier]]++});M.info+=nz.length;
  const ni=ctx.filter(a=>a.tier==='critical'||a.tier==='high').length;if(ni)M.inter++;
 }
 $('#batchOut').innerHTML=KEY+cmpBars([
  {l:'Sinjalizime të gjeneruara',v:[T.total,M.total]},
  {l:'Dritare ndërprerëse',v:[T.inter,M.inter]},
  {l:'Kritike (ndalesë e fortë)',v:[T.crit,M.crit]},
  {l:'Të heshtura / vetëm regjistër',v:[0,M.info]}
 ],Math.max(T.total,M.total))+`<p class="note">Rezultat i simuluar: porosi të rastësishme me dozat standarde të demos. Te sistemi inteligjent: një kartë e konsoliduar për porosi, nivel sipas kontekstit dhe pa përsëritje për të njëjtin pacient. Dritaret ndërprerëse u ulën nga <b>${T.inter}</b> në <b>${M.inter}</b> (−${Math.round((1-M.inter/Math.max(1,T.inter))*100)}%), ndërsa asnjë sinjalizim nuk u fshi — të gjitha mbeten në regjistër.</p>`;
});

/* =========================================================
   SEKSIONI 1 — skedat
   ========================================================= */
$$('.tabs [data-tab]').forEach(b=>b.addEventListener('click',()=>{
 $$('.tabs [data-tab]').forEach(x=>x.setAttribute('aria-selected',x===b));
 $$('.tp').forEach(p=>p.hidden=p.id!==b.dataset.tab);
}));

/* =========================================================
   SEKSIONI 2 — rrjedha
   ========================================================= */
const PIPE=[
 {h:'1. Mjeku nënshkruan porosinë (CPOE)',p:'Mjeku zgjedh barin, dozën, rrugën dhe frekuencën në modulin e porosive. Në momentin e nënshkrimit, EHR-ja nuk e dërgon ende porosinë te farmacia — fillimisht e kontrollon.',c:'MedicationRequest (draft)\n  medication: Ibuprofen 400 mg tabletë\n  dosage: 1 tabletë × 3 në ditë\n  status: "draft"\n  subject: Patient/KL-204871'},
 {h:'2. EHR mbledh kontekstin',p:'Sistemi përgatit të dhënat e nevojshme në format standard HL7 FHIR: pacienti, alergjitë, barnat aktive, analizat e fundit dhe diagnozat.',c:'Patient: M, 72 vjeç\nAllergyIntolerance: penicilinë — anafilaksi (high)\nMedicationStatement: warfarinë 5 mg, lisinopril 10 mg,\n  atorvastatinë 20 mg, metforminë 500 mg × 2\nObservation: eGFR 38 · K⁺ 5,1 · INR 2,6\nCondition: FA · SKV G3b · HTA · DM2'},
 {h:'3. Thirrja e shërbimit CDS (CDS Hooks)',p:'EHR-ja thërret shërbimin e mbështetjes së vendimeve në pikën "order-sign" dhe i dërgon kontekstin. Standardi CDS Hooks lejon që i njëjti shërbim të punojë me EHR të ndryshme.',c:'POST /cds-services/medication-safety\n{\n  "hook": "order-sign",\n  "context": {\n    "patientId": "KL-204871",\n    "draftOrders": { "resourceType": "Bundle", ... }\n  },\n  "prefetch": { "allergies": ..., "meds": ..., "labs": ... }\n}'},
 {h:'4. Motori i rregullave dhe baza e njohurive',p:'Bari kodifikohet (p.sh. ATC M01AE01) dhe krahasohet me: alergjitë sipas klasës, tabelat e ndërveprimeve, kufijtë e dozave, kundërindikacionet sipas eGFR, moshës, shtatzënisë dhe QTc.',c:'✔ Alergji: penicilinë ≠ AINS\n✖ Ndërveprim: warfarinë + AINS → gjakderdhje (I LARTË)\n✖ Ndërveprim: lisinopril + AINS → renal (MESATAR)\n✖ SKV: eGFR 38 + AINS (MESATAR)\n✖ Beers: mosha ≥ 65 + AINS (MESATAR)\n✔ Doza: 1200 mg/ditë ≤ 3200 mg'},
 {h:'5. Vlerësimi i rëndësisë (rregulla + AI)',p:'Në vend që të shfaqen të gjitha, secili sinjalizim merr një pikë rëndësie sipas pacientit, rolit dhe historikut. Kjo vendos nivelin: ndalesë, ndërprerje, pasiv ose i heshtur.',c:'warfarinë + AINS      84 → NDËRPRERËS\n  + mosha ≥ 65 (+6)\nlisinopril + AINS     61 → PASIV\n  + eGFR 38 (+6)\nSKV + AINS            61 → PASIV\nBeers ≥ 65            55 → PASIV\nKujtesë alergjish     — → I HESHTUR'},
 {h:'6. Karta e sinjalizimit dhe veprimi',p:'Mjeku sheh një kartë të vetme me rekomandim dhe veprim me një klikim (zëvendëso me paracetamol), ose anashkalon me arsye. Vendimi regjistrohet dhe analizohet për të përmirësuar rregullat.',c:'KARTA: Ibuprofen + warfarinë\n  Niveli: I LARTË (ndërprerës)\n  Sugjerim: Zëvendëso me paracetamol 1 g × 3\n  Arsyet e anashkalimit: 5 opsione\n\nRegjistri: veprimi + koha + arsyeja → auditim'}
];
function showNode(i){
 $$('.node').forEach((n,j)=>n.classList.toggle('sel',j===i));
 const d=PIPE[i];$('#pipeDetail').innerHTML=`<div><h3>${esc(d.h)}</h3><p>${esc(d.p)}</p></div><pre><code>${esc(d.c)}</code></pre>`;
}
$('#pipe').addEventListener('click',e=>{const n=e.target.closest('.node');if(n)showNode(+n.dataset.node)});
showNode(0);
let piping=false;
$('#pipeRun').addEventListener('click',async()=>{
 if(piping)return;piping=true;$('#pipeRun').disabled=true;
 const nodes=$$('.node');nodes.forEach(n=>n.classList.remove('live','done'));
 const ms=['0 ms','12 ms','38 ms','61 ms','74 ms','90 ms'];
 for(let i=0;i<nodes.length;i++){
  nodes[i].classList.add('live');showNode(i);$('#pipeStatus').textContent=`Hapi ${i+1}/6 · ${ms[i]}`;
  await sleep(reduced?200:1500);nodes[i].classList.remove('live');nodes[i].classList.add('done');
 }
 $('#pipeStatus').textContent='U krye: 1 kartë ndërprerëse, 3 pasive, 1 e heshtur (koha ilustrative < 100 ms)';
 piping=false;$('#pipeRun').disabled=false;
});
$('#copyJson').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#cdsJson').textContent);toast('JSON u kopjua.');}catch{toast('Kopjimi nuk u lejua.');}});

/* =========================================================
   SEKSIONI 4 — nivelet
   ========================================================= */
const TIERS=[
 {k:'critical',h:'Kritik — ndalesë e fortë',p:'Rrezik i menjëhershëm dhe serioz: alergji anafilaktike në të njëjtën klasë, kombinime të kundërindikuara, mbidozim i rëndë. Puna ndalet; vazhdimi kërkon arsye të dokumentuar dhe konfirmim.',e:'Linezolid te pacient në sertralinë · Kodeinë te fëmijë 6 vjeç · Simvastatinë + klaritromicinë',sh:'~1–3% e sinjalizimeve'},
 {k:'high',h:'I lartë — ndërprerës, anashkalim me arsye',p:'Rrezik i rëndësishëm që zakonisht kërkon ndryshim të porosisë. Shfaqet si kartë me alternativa me një klikim.',e:'Warfarinë + AINS · QTc i zgjatur + makrolid · ACE-frenues + spironolakton me K⁺ 5,1',sh:'~10–15%'},
 {k:'moderate',h:'Mesatar — pasiv, brenda formularit',p:'Informacion i dobishëm që nuk e ndryshon zakonisht vendimin. Shfaqet pranë porosisë pa e bllokuar punën.',e:'Penicilinë → cefalosporinë (rrezik ~1–2%) · AINS te SKV G3 · Klopidogrel + omeprazol',sh:'~25–35%'},
 {k:'info',h:'Informativ — i heshtur',p:'Ndërveprime minimale, kujtesa administrative dhe sinjalizime të përsëritura. Regjistrohen për auditim dhe janë të dukshme për farmacistin, pa ndërprerë mjekun.',e:'Paracetamol + warfarinë · Kujtesë për verifikimin e alergjive · Politika e antibiotikëve',sh:'~50–60%'}
];
function showTier(i){
 $$('.tier').forEach((t,j)=>t.classList.toggle('sel',j===i));const t=TIERS[i];
 $('#tierDetail').innerHTML=`<span class="sev-tag ${t.k}">${SEV_LABEL[t.k]}</span><h3 style="margin-top:10px">${esc(t.h)}</h3><p>${esc(t.p)}</p><p><b>Shembuj:</b> ${esc(t.e)}</p><p class="note">Pjesa ilustrative e sinjalizimeve në një sistem të kalibruar: ${esc(t.sh)}</p>
 <div class="prev">${i===0?'<b>Pamja:</b> dritare në qendër, butoni "Vazhdo" i çaktivizuar derisa të jepet arsyeja dhe konfirmimi.':i===1?'<b>Pamja:</b> kartë me rekomandim, butona alternativash dhe zgjedhje e arsyes.':i===2?'<b>Pamja:</b> shirit i verdhë nën formularin e porosisë; puna vazhdon.':'<b>Pamja:</b> asgjë në ekran; rresht në regjistrin e auditimit.'}</div>`;
}
$('#tiers').addEventListener('click',e=>{const t=e.target.closest('.tier');if(t)showTier(+t.dataset.tier)});
showTier(0);

/* =========================================================
   HERO — monitori
   ========================================================= */
let hMode='trad',hCount=0,hInt=0,hMiss=0,hTimer=null;
const H_TRAD=[['Kujtesë','Verifikoni alergjitë e pacientit'],['Ndërveprim','Warfarinë + ibuprofen: gjakderdhje'],['Politika','Dokumentoni indikacionin'],['Ndërveprim','Lisinopril + ibuprofen'],['Kundërindikacion','AINS me eGFR 38'],['Beers','AINS te mosha ≥ 65'],['Ndërveprim','Paracetamol + warfarinë'],['Dublikim','Porosi e mëparshme e ngjashme'],['Formulari','Kontrolloni stokun']];
const H_SMART=[['hi','I lartë · Warfarinë + ibuprofen','Zëvendëso me paracetamol?'],['calm','Pasiv · 3 sinjalizime','eGFR 38 · Beers · ACE-frenues'],['calm','I heshtur · 2','Vetëm në regjistër']];
function heroTick(){
 const st=$('#heroStack');if(!st)return;
 if(hMode==='trad'){
  const it=H_TRAD[hCount%H_TRAD.length];hCount++;hInt++;
  if(it[0]==='Ndërveprim'&&it[1].startsWith('Warfarinë')&&hCount>9)hMiss++;
  const d=document.createElement('div');d.className='h-alert';d.innerHTML=`<b>⚠ PARALAJMËRIM · ${esc(it[0])}</b>${esc(it[1])}`;st.prepend(d);
  [...st.children].slice(4).forEach(x=>x.classList.add('fade'));[...st.children].slice(9).forEach(x=>x.remove());
  hTimer=setTimeout(heroTick,reduced?2500:900);
 }else{
  st.innerHTML=H_SMART.map(x=>`<div class="h-alert ${x[0]}"><b>${esc(x[1])}</b>${esc(x[2])}</div>`).join('');
  hCount=5;hInt=1;hMiss=0;
 }
 $('#heroCount').textContent=hMode==='trad'?Math.min(hCount*6,240):5;$('#heroInt').textContent=hMode==='trad'?Math.min(hInt*6,240):1;$('#heroMiss').textContent=hMode==='trad'?hMiss:0;
}
$$('[data-hmode]').forEach(b=>b.addEventListener('click',()=>{hMode=b.dataset.hmode;$$('[data-hmode]').forEach(x=>x.setAttribute('aria-selected',x===b));clearTimeout(hTimer);$('#heroStack').innerHTML='';hCount=0;hInt=0;hMiss=0;heroTick();}));
heroTick();

/* EKG */
{
 const path=$('#ecgPath');let off=0;
 const beat=x=>{const t=x%120;if(t<40)return 35;if(t<46)return 35-(t-40)*1.2;if(t<52)return 28+(t-46)*1.2;if(t<56)return 35+(t-52)*2;if(t<60)return 43-(t-56)*9;if(t<64)return 7+(t-60)*10;if(t<68)return 47-(t-64)*3;if(t<80)return 35;if(t<92)return 35-Math.sin((t-80)/12*Math.PI)*7;return 35;};
 const draw=()=>{let d='';for(let x=0;x<=600;x+=3){d+=(x?'L':'M')+x+' '+beat(x+off).toFixed(1)+' ';}path.setAttribute('d',d);};
 draw();
 if(!reduced){let last=0;const loop=(t)=>{if(t-last>40){off+=4;draw();last=t;}requestAnimationFrame(loop)};requestAnimationFrame(loop);}
}

/* =========================================================
   SIMULATORI I LODHJES
   ========================================================= */
const SIM_CRIT=[['Alergji: anafilaksi ndaj penicilinës','Amoksicilinë 1 g porositur për pacientin në shtratin 7.'],['Kalium 6,4 mmol/L','Klorur kaliumi IV i porositur për të njëjtin pacient.'],['Simvastatinë + klaritromicinë','Kombinim i kundërindikuar — rrezik rabdomiolize.'],['Kodeinë te fëmijë 4 vjeç','E kundërindikuar nën 12 vjeç.'],['Mbidozim: paracetamol 8 g/ditë','Dozë hepatotoksike.'],['Linezolid + sertralinë','Rrezik i lartë i sindromës serotoninergjike.'],['Metotreksat çdo ditë në vend të çdo jave','Gabim në frekuencë — toksicitet fatal.'],['Insulinë 100 njësi','Doza dhjetë herë më e lartë se zakonisht.']];
const SIM_LOW=[['Paracetamol + warfarinë','Ndërveprim minor me doza të larta.'],['Kujtesë: verifikoni alergjitë','Njoftim i përgjithshëm.'],['Dublikim: NaCl 0,9%','Dy porosi infuzioni të zakonshme.'],['Politika e antibiotikëve','Dokumentoni indikacionin.'],['Formulari spitalor','Alternativë gjenerike në dispozicion.'],['Omeprazol + klopidogrel','Pacienti e merr prej 3 vitesh.'],['Ndërveprim teorik: kalcium + levotiroksinë','Ndani dozat me 4 orë.'],['Kujtesë: rishikoni porosinë pas 72 orësh','Njoftim administrativ.'],['Atorvastatinë + amlodipinë','Ndërveprim minor.'],['Mungon pesha e pacientit','Pesha është regjistruar dje.'],['Furosemid + lisinopril','Kombinim i zakonshëm terapeutik.'],['Ondansetron: kontrolloni QT','QTc 410 ms dje.']];
let sim=null,sMode='trad';
$$('[data-smode]').forEach(b=>b.addEventListener('click',()=>{if(sim)return;sMode=b.dataset.smode;$$('[data-smode]').forEach(x=>x.setAttribute('aria-selected',x===b));}));
$('#simStart').addEventListener('click',()=>{if(sim){endSim();return;}startSim();});
function startSim(){
 const stage=$('#simStage');stage.innerHTML='';$('#simResult').hidden=true;
 sim={t0:performance.now(),dur:45000,items:[],n:0,next:0,timer:null,clock:null};
 $('#simStart').textContent='Ndalo';
 $$('[data-smode]').forEach(b=>b.disabled=true);
 // plani i sinjalizimeve: 10% kritike
 let t=600,i=0;const plan=[];let seed=Math.floor(Math.random()*1e6)+1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 while(t<sim.dur-1500){const crit=(i%10===4)||(i>14&&rnd()<.08);plan.push({at:t,crit});const prog=t/sim.dur;t+=Math.max(650,2600-prog*2200)*(0.75+rnd()*.5);i++;}
 sim.plan=plan;
 if(sMode==='smart'){sim.plan=plan.filter(x=>x.crit||rnd()<.12).map(x=>Object.assign(x,{silent:false}));sim.silenced=plan.length-sim.plan.length;}
 sim.timer=setInterval(simTick,100);simTick();
}
function simTick(){
 const el=performance.now()-sim.t0;const left=Math.max(0,Math.ceil((sim.dur-el)/1000));$('#simTime').textContent=left;
 while(sim.next<sim.plan.length&&sim.plan[sim.next].at<=el){spawnSim(sim.plan[sim.next]);sim.next++;}
 for(const it of sim.items){if(!it.done&&performance.now()-it.t>6000){resolveSim(it,'timeout');}}
 if(el>=sim.dur)endSim();
}
function spawnSim(pl){
 const src=pl.crit?SIM_CRIT:SIM_LOW;const pick=src[Math.floor(Math.random()*src.length)];
 const it={id:sim.n++,crit:pl.crit,t:performance.now(),done:false};sim.items.push(it);
 const d=document.createElement('div');
 d.className='s-alert'+(sMode==='smart'?(pl.crit?' smart-critical':' smart-high'):'');d.dataset.id=it.id;
 const lab=sMode==='smart'?(pl.crit?'<span class="sev-tag flat">KRITIK</span> ':'<span class="sev-tag high">I lartë</span> '):'⚠ ';
 d.innerHTML=`<h5>${lab}${esc(pick[0])}</h5><p>${esc(pick[1])}</p><div class="acts"><button class="act" type="button">Vepro</button><button class="ign" type="button">Anashkalo</button></div><span class="timer" style="animation-duration:6s"></span>`;
 d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;resolveSim(it,b.classList.contains('act')?'act':'ign');});
 it.el=d;const st=$('#simStage');st.prepend(d);
 $('#simSeen').textContent=sim.items.length;
 const vis=$$('.s-alert:not(.gone)',st);if(vis.length>8){/* stivë e mbingarkuar */}
}
function resolveSim(it,how){
 if(it.done)return;it.done=true;it.how=how;it.rt=performance.now()-it.t;
 it.ok=how==='timeout'?false:(it.crit?how==='act':how==='ign');
 it.el.classList.add('gone');setTimeout(()=>it.el.remove(),260);
 const rts=sim.items.filter(x=>x.done&&x.how!=='timeout').map(x=>x.rt);
 $('#simRt').textContent=rts.length?(rts.reduce((a,b)=>a+b,0)/rts.length/1000).toFixed(1)+' s':'–';
 const cr=sim.items.filter(x=>x.crit&&x.done);$('#simCrit').textContent=`${cr.filter(x=>x.how==='act').length}/${sim.items.filter(x=>x.crit).length}`;
}
function endSim(){
 if(!sim)return;clearInterval(sim.timer);
 sim.items.forEach(it=>{if(!it.done)resolveSim(it,'timeout')});
 const its=sim.items;const crit=its.filter(x=>x.crit);const caught=crit.filter(x=>x.how==='act').length;
 const answered=its.filter(x=>x.how!=='timeout');
 const half=Math.floor(answered.length/2);
 const avg=a=>a.length?a.reduce((s,x)=>s+x.rt,0)/a.length/1000:0;
 const first=avg(answered.slice(0,Math.max(1,Math.min(5,half)))),last=avg(answered.slice(-Math.max(1,Math.min(5,half))));
 const missedLow=its.filter(x=>!x.crit&&x.how==='act').length;
 $('#simResult').hidden=false;
 $('#simResult').innerHTML=`<h3>Rezultati i turnit — ${sMode==='trad'?'sistem tradicional':'sistem inteligjent'}</h3>
 <div class="res-grid">
  <div><b>${its.length}</b><span>sinjalizime të shfaqura${sim.silenced?` (${sim.silenced} të heshtura)`:''}</span></div>
  <div><b style="color:${caught<crit.length?'#ff6b61':'#4fd48c'}">${caught}/${crit.length}</b><span>kritike të trajtuara saktë</span></div>
  <div><b>${fmt(first)} → ${fmt(last)} s</b><span>reagimi: fillimi → fundi</span></div>
  <div><b>${its.filter(x=>x.how==='timeout').length}</b><span>të paprekura (skaduan)</span></div>
 </div>
 <div class="rtchart"><svg id="rtSvg" role="img" aria-label="Koha e reagimit për çdo sinjalizim"></svg><div class="tip" id="rtTip"></div>
  <div class="legend"><span><i style="background:#4fd48c"></i>Përgjigje e saktë</span><span><i style="background:#ff6b61"></i>Gabim ose e skaduar</span><span><i style="background:#fff;border:2px solid #ff6b61;box-sizing:border-box"></i>Sinjalizim kritik (unazë)</span></div></div>
 <p class="note" style="margin-top:12px">${sMode==='trad'?`Me ${its.length} sinjalizime që duken njësoj, vëmendja ndahet në mënyrë të barabartë mes zhurmës dhe rrezikut real. ${missedLow?`Keni vepruar edhe për ${missedLow} sinjalizime pa rëndësi. `:''}Provojeni tani me <b>sistemin inteligjent</b>.`:`Vetëm ${its.length} sinjalizime arritën te ju; ${sim.silenced} me vlerë të ulët u regjistruan pa ju ndërprerë. Sinjalizimet kritike dallohen menjëherë.`}</p>`;
 drawRt(its);
 $('#simStart').textContent='Fillo turnin';$$('[data-smode]').forEach(b=>b.disabled=false);
 const keep=its;sim=null;
 const ro=new ResizeObserver(()=>drawRt(keep));ro.observe($('#rtSvg'));
}
function drawRt(its){
 const svg=$('#rtSvg');if(!svg)return;const W=svg.clientWidth||600,H=240,pl=44,pr=12,pt=14,pb=34;
 const n=Math.max(its.length,2);const maxY=6;
 const x=i=>pl+(W-pl-pr)*(i/(n-1));const y=v=>pt+(H-pt-pb)*(1-Math.min(v,maxY)/maxY);
 let g='';
 for(let v=0;v<=6;v+=2){g+=`<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" stroke="#2a3138"/><text x="${pl-8}" y="${y(v)+4}" fill="#8f9ba6" font-size="12" text-anchor="end">${v} s</text>`;}
 g+=`<text x="${pl}" y="${H-8}" fill="#8f9ba6" font-size="12">Sinjalizimi i parë</text><text x="${W-pr}" y="${H-8}" fill="#8f9ba6" font-size="12" text-anchor="end">i fundit</text>`;
 const pts=its.map((it,i)=>({i,it,cx:x(i),cy:y(it.how==='timeout'?6:it.rt/1000)}));
 if(pts.length>1)g+=`<path d="${pts.map((p,k)=>(k?'L':'M')+p.cx.toFixed(1)+' '+p.cy.toFixed(1)).join(' ')}" fill="none" stroke="#5d6873" stroke-width="1.5"/>`;
 g+=pts.map(p=>`<circle cx="${p.cx}" cy="${p.cy}" r="${p.it.crit?7:5}" fill="${p.it.ok?'#4fd48c':'#ff6b61'}" stroke="${p.it.crit?'#fff':'#0b0d0f'}" stroke-width="2" data-k="${p.i}"/>`).join('');
 g+=pts.map(p=>`<rect x="${p.cx-10}" y="${pt}" width="20" height="${H-pt-pb}" fill="transparent" data-k="${p.i}"/>`).join('');
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=g;
 const tip=$('#rtTip');
 svg.onmousemove=e=>{const k=e.target.dataset&&e.target.dataset.k;if(k==null){tip.style.display='none';return;}const p=pts[+k];const H2={act:'Vepro',ign:'Anashkalo',timeout:'Skadoi'}[p.it.how];
  tip.textContent=`#${+k+1} · ${p.it.crit?'Kritik':'Vlerë e ulët'} · ${H2}${p.it.how!=='timeout'?' · '+(p.it.rt/1000).toFixed(1)+' s':''}`;tip.style.display='block';tip.style.left=(p.cx/W*svg.clientWidth+8)+'px';tip.style.top=(p.cy+8)+'px';};
 svg.onmouseleave=()=>tip.style.display='none';
}

/* =========================================================
   NAVIGIMI, PROGRESI, PREZANTIMI
   ========================================================= */
const slides=$$('.slide');
const onScroll=()=>{const h=document.documentElement;const p=h.scrollTop/(h.scrollHeight-h.clientHeight||1);$('#progressBar').style.width=(p*100)+'%';};
addEventListener('scroll',onScroll,{passive:true});onScroll();
const navObs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){const id=e.target.id;$$('.nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id));$$('#dots button').forEach(b=>b.setAttribute('aria-current',b.dataset.id===id));}})},{rootMargin:'-45% 0px -50% 0px'});
slides.forEach(s=>navObs.observe(s));
$('#dots').innerHTML=slides.map(s=>`<button type="button" data-id="${s.id}" data-label="${esc(s.dataset.title)}" aria-label="${esc(s.dataset.title)}"></button>`).join('');
$('#dots').addEventListener('click',e=>{const b=e.target.closest('button');if(b)$('#'+b.dataset.id).scrollIntoView({behavior:reduced?'auto':'smooth'});});
let presenting=false;
function curSlide(){let best=0,bd=1e9;slides.forEach((s,i)=>{const d=Math.abs(s.getBoundingClientRect().top);if(d<bd){bd=d;best=i;}});return best;}
function togglePresent(on){
 presenting=on??!presenting;document.body.classList.toggle('present',presenting);$('#dots').hidden=!presenting;
 let ex=$('.exit-present');
 if(presenting){if(!ex){ex=document.createElement('button');ex.className='btn primary sm exit-present';ex.type='button';ex.textContent='Dil nga prezantimi (Esc)';ex.onclick=()=>togglePresent(false);document.body.append(ex);}
  try{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{});}catch{}
  toast('Prezantimi: shigjetat ← → ose ↑ ↓ për sllajdet, Esc për të dalë.');
 }else{ex&&ex.remove();try{document.fullscreenElement&&document.exitFullscreen();}catch{}}
}
$('#presentBtn').addEventListener('click',()=>togglePresent(true));
document.addEventListener('keydown',e=>{
 const tag=(e.target.tagName||'').toLowerCase();if(['input','select','textarea'].includes(tag)||!$('#modal').hidden)return;
 if(e.key==='p'||e.key==='P'){if(!e.metaKey&&!e.ctrlKey){togglePresent();}return;}
 if(!presenting)return;
 if(e.key==='Escape'){togglePresent(false);return;}
 const i=curSlide();
 if(['ArrowRight','ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();slides[Math.min(slides.length-1,i+1)].scrollIntoView({behavior:reduced?'auto':'smooth'});}
 if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();slides[Math.max(0,i-1)].scrollIntoView({behavior:reduced?'auto':'smooth'});}
});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&presenting)togglePresent(false);});

/* Start */
renderAll();updNar();
log('Sistemi gati. Zgjidhni një porosi të sugjeruar ose shkruani një bar.','l-sil');
}
