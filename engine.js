'use strict';
/* TenderWise engine: tender requirement extraction + evidence validation. No DOM. Ruleset TW-rules v0.2 */
const TW=(()=>{
const CONFIG={AI_ENDPOINT:''}; // URL of YOUR backend proxy. Never put API keys in frontend code.
const W={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10};
const num=s=>W[String(s).toLowerCase()]||parseFloat(s);
const MON=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const mi=s=>MON.indexOf(s.toLowerCase().slice(0,3));
function parseDate(s){let m;s=s.trim();
 if((m=s.match(/(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})/))&&mi(m[2])>=0)return new Date(+m[3],mi(m[2]),+m[1]);
 if((m=s.match(/([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})/))&&mi(m[1])>=0)return new Date(+m[3],mi(m[1]),+m[2]);
 if(m=s.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/))return new Date(+m[3],+m[2]-1,+m[1]);
 if(m=s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))return new Date(+m[1],+m[2]-1,+m[3]);
 if((m=s.match(/([A-Za-z]{3,9})\.?,?\s+(\d{4})/))&&mi(m[1])>=0)return new Date(+m[2],mi(m[1]),1);
 return null}
const U={million:1e6,crore:1e7,lakh:1e5,lac:1e5,thousand:1e3};
const A1=/(?:BDT|Tk\.?|Taka|৳)\s?([\d,]+(?:\.\d+)?)\s?(million|crore|lakh|lac|thousand)?/gi;
const A2=/([\d,]+(?:\.\d+)?)\s?(million|crore|lakh|lac|thousand)\s?(?:taka|BDT|Tk)\b/gi;
function amounts(s){const o=[];
 for(const re of[A1,A2])for(const m of s.matchAll(re)){const n=parseFloat(m[1].replace(/,/g,''));if(n>0)o.push({v:n*(U[(m[2]||'').toLowerCase()]||1),i:m.index})}
 return o.sort((a,b)=>a.i-b.i)}
const after=(t,re,span=150)=>{const m=t.match(re);return m?amounts(t.slice(m.index,m.index+span)):[]};
const dec=s=>s.replace(/[\u09E6-\u09EF]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));

/* ---- requirement rules. core rules may share a sentence; generic rules only take unclaimed sentences ---- */
const R=[
{k:'reg',c:'doc',t:['কোম্পানি নিবন্ধন সনদ','Company registration'],re:/certificate of incorporation|registered under|legally registered|RJSC/i,dr:/certificate of incorporation|registrar of joint stock|RJSC|companies act/i,
 say:['আবেদনকারীকে আইনগতভাবে নিবন্ধিত প্রতিষ্ঠান হতে হবে।','The bidder must be a legally registered entity.'],why:['প্রতিষ্ঠান বৈধ কি না যাচাই করতে।','To confirm the company is legally valid.'],fix:['নিবন্ধন সনদের কপি সংগ্রহ করে আপলোড করুন।','Get a copy of the registration certificate and upload it.'],where:['নিবন্ধন কর্তৃপক্ষ (যেমন RJSC)','The registration authority (e.g. RJSC)']},
{k:'tl',c:'doc',t:['ট্রেড লাইসেন্স','Trade license'],re:/trade licen[cs]e/i,dr:/trade licen[cs]e/i,ex:1,
 say:['বৈধ ট্রেড লাইসেন্স দিতে হবে।','A valid trade license is required.'],why:['আপনি বৈধভাবে ব্যবসা করছেন কি না দেখাতে।','To show you operate legally.'],fix:['মেয়াদ যাচাই করুন; শেষ হলে নবায়ন করে নতুন কপি আপলোড করুন।','Check the validity; if over, renew it and upload the new copy.'],where:['আপনার সিটি কর্পোরেশন বা পৌরসভা','Your city corporation or municipality']},
{k:'tin',c:'doc',t:['টিআইএন সনদ','TIN certificate'],re:/\bTIN\b|tax identification/i,dr:/tax identification|\bTIN\b/i,idn:1,
 say:['করদাতা শনাক্তকরণ নম্বর (TIN) সনদ দিতে হবে।','A Taxpayer Identification Number (TIN) certificate is required.'],why:['কর-সংক্রান্ত পরিচয় যাচাই করতে।','To verify your tax identity.'],fix:['TIN সনদের কপি সংগ্রহ করে আপলোড করুন।','Get a copy of your TIN certificate and upload it.'],where:['জাতীয় রাজস্ব বোর্ড (NBR)','National Board of Revenue (NBR)']},
{k:'vat',c:'doc',t:['ভ্যাট/বিআইএন নিবন্ধন','VAT/BIN registration'],re:/\bVAT\b|value added tax|\bBIN\b/i,dr:/\bVAT\b|value added tax|\bBIN\b/i,idn:1,
 say:['ভ্যাট নিবন্ধন (BIN) সনদ দিতে হবে।','A VAT registration (BIN) certificate is required.'],why:['ভ্যাট নিবন্ধিত কি না যাচাই করতে।','To check VAT registration.'],fix:['ভ্যাট নিবন্ধনের হালনাগাদ সনদ সংগ্রহ করে আপলোড করুন।','Get an up-to-date VAT/BIN certificate and upload it.'],where:['জাতীয় রাজস্ব বোর্ড (NBR) এর ভ্যাট দপ্তর','The VAT office under NBR']},
{k:'sig',c:'doc',t:['স্বাক্ষরকারীর ক্ষমতা','Authorised signatory'],re:/power of attorney|board resolution|authori[sz]ed signator/i,dr:/power of attorney|board resolution/i,sig:1,
 say:['সই করার ক্ষমতার প্রমাণ (পাওয়ার অব অ্যাটর্নি/বোর্ড রেজুলেশন) দিতে হবে।','Proof of authority to sign (power of attorney/board resolution) is required.'],why:['সই করা ব্যক্তি প্রতিষ্ঠানের হয়ে সই করতে পারেন কি না দেখতে।','To confirm the signer can bind the company.'],fix:['বোর্ড রেজুলেশন বা পাওয়ার অব অ্যাটর্নি তৈরি করে আপলোড করুন।','Prepare a board resolution or power of attorney and upload it.'],where:['কোম্পানির বোর্ড/পরিচালকগণ','The company board/directors']},
{k:'gexp',c:'exp',t:['সাধারণ কাজের অভিজ্ঞতা (General Experience)','General experience'],re:/general experience/i,dr:/years? of experience|established in|incorporated|since (19|20)\d\d/i,yrs:1,
 say:['ব্যবসায় কত বছরের সাধারণ অভিজ্ঞতা লাগবে তা বলা হয়েছে।','The tender states how many years of general experience are needed.'],why:['নতুন বা অনভিজ্ঞ প্রতিষ্ঠান বাদ দিতে।','To screen out very new firms.'],fix:['কোম্পানি প্রোফাইলে প্রতিষ্ঠার সাল ও অভিজ্ঞতার বছর লিখে আপলোড করুন।','Add your founding year and years of experience to a company profile and upload it.'],where:['আপনার কোম্পানি প্রোফাইল ও নিবন্ধনের সাল','Your company profile and registration year']},
{k:'sexp',c:'exp',t:['একই ধরনের কাজের অভিজ্ঞতা (Similar Work)','Similar work experience'],re:/similar (work|project|contract|assignment)s?|completion certificate|completed (two|three|four|five|\d)/i,dr:/completion certificate|certificate of completion|satisfactorily completed|successfully completed/i,cnt:1,
 say:['আগের একই ধরনের সম্পন্ন কাজের প্রমাণ (সমাপ্তি সনদ) চাওয়া হয়েছে।','Proof (completion certificates) of earlier similar completed work is required.'],why:['আপনি এই ধরনের কাজ করতে পারেন তা প্রমাণ করতে।','To prove you can do this kind of work.'],fix:['যথেষ্ট মূল্যের সম্পন্ন কাজের সমাপ্তি সনদ সংগ্রহ করে আপলোড করুন।','Collect completion certificates of sufficient value and upload them.'],where:['আগের ক্রেতা বা কার্যাদেশ দেওয়া প্রতিষ্ঠান','The earlier client who gave the work order']},
{k:'turn',c:'fin',t:['বার্ষিক টার্নওভার','Average annual turnover'],re:/turnover/i,dr:/turnover|audited financial/i,turn:1,
 say:['প্রতিষ্ঠানের গড় বার্ষিক টার্নওভারের নিম্নসীমা দেওয়া হয়েছে।','A minimum average annual turnover is set.'],why:['কাজের আকার সামলানোর সামর্থ্য দেখতে।','To see if the firm can handle the job size.'],fix:['যে বছরগুলো চাওয়া হয়েছে তার অডিট করা আর্থিক বিবরণী আপলোড করুন।','Upload audited financial statements for the years asked.'],where:['আপনার নিরীক্ষক (অডিট ফার্ম)','Your auditor']},
{k:'solv',c:'fin',t:['ব্যাংক সলভেন্সি সনদ','Bank solvency certificate'],re:/solvency|liquid assets?|credit line/i,dr:/solvency certificate|liquid assets?/i,amt:1,
 say:['ব্যাংকের সলভেন্সি সনদ বা আর্থিক সক্ষমতার প্রমাণ চাওয়া হয়েছে।','A bank solvency certificate or proof of financial capacity is required.'],why:['টাকার দিক থেকে কাজটি করতে পারবেন কি না দেখতে।','To confirm you can finance the work.'],fix:['ব্যাংকে আবেদন করে প্রয়োজনীয় অঙ্কের সলভেন্সি সনদ নিন ও আপলোড করুন।','Ask your bank for a solvency certificate of the required amount and upload it.'],where:['আপনার ব্যাংক','Your bank']},
{k:'tsec',c:'fin',t:['দরপত্র জামানত (Tender Security)','Tender security'],re:/tender security|bid security|earnest money/i,dr:/bank guarantee|pay order|tender security|bid security|earnest money/i,amt:1,
 say:['আবেদনের সাথে জামানত জমা দিতে হবে।','A security must be submitted with the bid.'],why:['আবেদনকারী আন্তরিক কি না নিশ্চিত করতে।','To confirm the bidder is serious.'],fix:['টেন্ডারে বলা অঙ্কের পে-অর্ডার বা ব্যাংক গ্যারান্টির জন্য ব্যাংকে আবেদন করুন।','Apply to your bank for a pay order or guarantee of the amount stated.'],where:['আপনার ব্যাংক (পে-অর্ডার/গ্যারান্টি)','Your bank (pay order/guarantee)']},
{k:'psec',c:'fin',t:['কার্যসম্পাদন জামানত (Performance Security)','Performance security'],re:/performance security/i,later:1,
 say:['কাজ পাওয়ার পর কার্যসম্পাদন জামানত দিতে হবে।','A performance security must be given after the award.'],why:['কাজ অসম্পূর্ণ থাকলে ক্রেতাকে রক্ষা করতে।','To protect the buyer if work is not finished.'],fix:['কত ও কখন লাগবে তা মূল ধারায় দেখে রাখুন।','Note in the clause how much and when it is needed.'],where:['আপনার ব্যাংক','Your bank']},
{k:'dead',c:'sub',t:['আবেদনের শেষ তারিখ','Submission deadline'],re:/deadline|closing date|last date|submitted (by|before|no later)|submit(ted)? before/i,info:1,
 say:['আবেদন জমার সময়সীমা দেওয়া আছে।','A submission deadline is given.'],why:['দেরিতে জমা দিলে আবেদন বাতিল হতে পারে।','Late bids may be rejected.'],fix:['কয়েকদিন আগেই জমা দেওয়ার পরিকল্পনা করুন।','Plan to submit a few days early.']}];
const GEN=[
{k:'warr',c:'sup',t:['ওয়ারেন্টি ও বিক্রয়োত্তর সেবা','Warranty and after-sales'],re:/warrant(y|ies)|after-sales|defect liability/i,info:1,later:1},
{k:'deliv',c:'sup',t:['ডেলিভারি শর্ত ও সময়','Delivery conditions'],re:/deliver(y|ed)|within \d+ (days|weeks|months)/i,info:1,later:1},
{k:'jv',c:'oth',t:['যৌথ উদ্যোগ/কনসোর্টিয়াম','Joint venture/consortium'],re:/joint venture|consortium|\bJV\b/i,gen:1},
{k:'form',c:'oth',t:['ফর্ম ও ঘোষণা','Forms and declarations'],re:/declaration|undertaking|\bform\b|affidavit|integrity pact/i,gen:1},
{k:'subm',c:'sub',t:['জমা দেওয়ার নির্দেশনা','Submission instructions'],re:/submit|submission|sealed|envelope|copies|e-?GP/i,info:1},
{k:'equip',c:'tech',t:['যন্ত্রপাতি ও জনবল','Equipment and personnel'],re:/equipment|personnel|engineers?|technicians?|service cent(re|er)|staff/i,gen:1},
{k:'tech',c:'tech',t:['কারিগরি যোগ্যতা/বৈশিষ্ট্য','Technical qualification/specification'],re:/technical (qualification|specification|requirement|capacity)|specifications?\b/i,gen:1}];
const OTHER={k:'other',c:'oth',t:['অন্যান্য শর্ত','Other condition'],gen:1};
const SPLIT=/(?<=\.)\s+(?=[A-Z0-9(])/;
const sentences=t=>t.replace(/\b(Tk|No|Rs|Dr|Ltd|Sl)\.(?=\s)/g,'$1\u0001').split(SPLIT).map(x=>x.replace(/\u0001/g,'.').trim()).filter(x=>x.length>15);

function condOf(r,c){const o={},a=amounts(c);
 if(r.amt||r.turn||r.cnt)o.amt=(a[0]||{}).v;
 const y=c.match(/(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:\(\w+\)\s*)?years?/i);
 if(r.yrs&&y)o.years=num(y[1]);
 if(r.turn&&y)o.fy=num(y[1]);
 if(r.cnt){const n=c.match(/\b(one|two|three|four|five|six|\d+)\s+(?:\w+\s+){0,2}?(?:contracts?|projects?|assignments?|certificates?)/i);if(n)o.count=num(n[1]);if(y)o.period=num(y[1]);o.minValue=o.amt}
 return o}
const MAND=/\b(shall|must|mandatory|required|will be rejected|shall be rejected|is a requirement)\b/i,COND=/where applicable|if applicable|if any|optional|\bmay\b|in case of/i;
const DQ=/mandatory|disqualif|rejected|non-responsive|non-responsive/i;
function item(r,s,p,n){const m=s.match(/^(\d+(?:\.\d+)*)\s/);const mand=COND.test(s)?false:MAND.test(s)?true:null;
 return{id:r.k+'-'+p+'-'+n,r,clause:s.slice(0,450),ref:m?m[1]:null,page:p,mand,
  stage:r.later||/successful bidder|after (the )?award|upon award|contract signing/i.test(s)?'award':'bid',dq:DQ.test(s),cond:condOf(r,s)}}
function analyse(pages){const items=[];let n=0;
 const sets=pages.map(pg=>({p:pg.p,ss:sentences(pg.text)})),claimed=new Set();
 R.forEach(r=>sets.forEach(pg=>pg.ss.forEach((s,i)=>{if(r.re.test(s)){items.push(item(r,s,pg.p,n++));claimed.add(pg.p+'-'+i)}})));
 GEN.forEach(r=>sets.forEach(pg=>pg.ss.forEach((s,i)=>{const k=pg.p+'-'+i;if(!claimed.has(k)&&r.re.test(s)){items.push(item(r,s,pg.p,n++));claimed.add(k)}})));
 sets.forEach(pg=>pg.ss.forEach((s,i)=>{if(!claimed.has(pg.p+'-'+i)&&MAND.test(s)&&s.length>30)items.push(item(OTHER,s,pg.p,n++))}));
 items.sort((a,b)=>a.page-b.page);
 return items}
/* optional AI step: only accepts clauses that really occur in the PDF text (anti-invention) */
async function aiExtract(pages,items){if(!CONFIG.AI_ENDPOINT)return{used:false,items};
 try{const r=await fetch(CONFIG.AI_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:'extract',pages})});const j=await r.json();
  if(!Array.isArray(j.requirements))return{used:false,items};let n=1000;
  j.requirements.forEach(x=>{if(!x||!x.clause||!x.page)return;const pg=pages.find(p=>p.p===x.page);if(!pg||!pg.text.includes(x.clause.slice(0,40)))return;
   if(items.some(i=>i.page===x.page&&i.clause.includes(x.clause.slice(0,40))))return;const it=item(OTHER,x.clause,x.page,n++);it.ai={bn:x.bn_explanation||null};items.push(it)});
  return{used:true,items}}catch(e){return{used:false,items}}}

/* ---- document facts + validation (content only, never filenames) ---- */
const expiry=t=>{const m=t.match(/(?:valid (?:up )?(?:to|until|till)|expir(?:y|es|ation)(?: date)?|renewal(?: date)?|validity)[:\s-]*([^\n;]{6,26})/i);return m?parseDate(m[1]):null};
function years(t,ref){let y=0;for(const m of t.matchAll(/(\d+)\+?\s*years?/gi))y=Math.max(y,+m[1]);const e=t.match(/(?:since|established in|incorporated(?: in)?)\s+((?:19|20)\d\d)/i);if(e)y=Math.max(y,ref.getFullYear()-e[1]);return y||null}
const compDate=t=>{const m=t.match(/(?:completed|completion)[^.]{0,40}?((?:\d{1,2}\s+)?[A-Za-z]{3,9}\.?,?\s+\d{4}|\d{1,2}[\/.-]\d{1,2}[\/.-]\d{4})/i);return m?parseDate(m[1]):null};
function docInfo(d,ref){if(!d.text)return{readable:false};const t=d.text;
 return{readable:true,expiry:expiry(t),amounts:amounts(t).map(a=>a.v),years:years(t,ref),supports:R.filter(r=>r.dr&&r.dr.test(t)).map(r=>r.k)}}
function validate(it,docs,ref){const r=it.r,c=it.cond,rd=docs.filter(d=>d.text),unread=docs.length-rd.length;
 if(r.info)return{s:'info'};
 if(it.stage==='award'&&!r.dr)return{s:'manual',why:'later'};
 if(r.gen||!r.dr)return{s:'manual',why:'selfcheck'};
 const hits=rd.filter(d=>r.dr.test(d.text));
 if(!hits.length)return unread?{s:'manual',why:'unread'}:{s:'missing',why:'nodoc'};
 const doc=hits.map(d=>d.name).join(', ');
 if(r.ex){const ds=hits.map(d=>expiry(d.text)).filter(Boolean);if(!ds.length)return{s:'manual',why:'nodate',doc};const last=new Date(Math.max(...ds));
  return last<ref?{s:'insufficient',why:'expired',foundV:last,kind:'date',doc}:{s:'verified',why:'ok',foundV:last,kind:'date',doc}}
 if(r.idn)return hits.some(d=>/(?<!\d)\d{9,13}(?!\d)/.test(d.text.replace(/(?<=\d)-(?=\d)/g,'')))?{s:'verified',why:'ok',doc}:{s:'manual',why:'nonum',doc};
 if(r.sig)return{s:'manual',why:'sigcheck',doc};
 if(r.yrs){if(!c.years)return{s:'manual',why:'noreq',doc};const ys=hits.map(d=>years(d.text,ref)).filter(Boolean);if(!ys.length)return{s:'manual',why:'nodur',doc};const y=Math.max(...ys);
  return{s:y>=c.years?'verified':'insufficient',why:y>=c.years?'ok':'low',reqV:c.years,foundV:y,kind:'years',doc}}
 if(r.cnt){const n=c.count||1,ps=c.period;let good=0,bad=0,unc=0;
  hits.forEach(d=>{const v=Math.max(0,...amounts(d.text).map(a=>a.v))||null,cd=compDate(d.text);let ok=true,known=true;
   if(c.minValue){if(v===null)known=false;else if(v<c.minValue)ok=false}
   if(ps){if(!cd)known=false;else{const lim=new Date(ref);lim.setFullYear(lim.getFullYear()-ps);if(cd<lim)ok=false}}
   if(!ok)bad++;else if(!known)unc++;else good++});
  const o={reqV:n,foundV:good,kind:'count',doc,minValue:c.minValue,bad,unc};
  return good>=n?{...o,s:'verified',why:'ok'}:good+unc>=n?{...o,s:'manual',why:'certunclear'}:{...o,s:'insufficient',why:'few'}}
 if(r.turn){if(!c.amt)return{s:'manual',why:'noreq',doc};const vs=[];hits.forEach(d=>{for(const m of d.text.matchAll(/turnover/gi)){const a=amounts(d.text.slice(m.index,m.index+160))[0];if(a)vs.push(a.v)}});
  if(!vs.length)return{s:'manual',why:'noamt',reqV:c.amt,kind:'money',doc};const avg=vs.reduce((a,b)=>a+b,0)/vs.length;
  return avg>=c.amt?{s:'verified',why:'ok',reqV:c.amt,foundV:avg,kind:'money',doc}:{s:'insufficient',why:'low',reqV:c.amt,foundV:avg,kind:'money',doc}}
 if(r.amt){if(!c.amt)return{s:'manual',why:'noreq',doc};const vs=hits.flatMap(d=>after(d.text,r.dr).map(a=>a.v));
  if(!vs.length)return{s:'manual',why:'noamt',reqV:c.amt,kind:'money',doc};const v=Math.max(...vs);
  return v>=c.amt?{s:'verified',why:'ok',reqV:c.amt,foundV:v,kind:'money',doc}:{s:'insufficient',why:'low',reqV:c.amt,foundV:v,kind:'money',doc}}
 return{s:'manual',why:'selfcheck',doc}}
const deadline=items=>{const d=items.find(x=>x.r.k==='dead');if(!d)return null;const m=d.clause.match(/\d{1,2}(?:st|nd|rd|th)?\s+[A-Z][a-z]+\.?,?\s+\d{4}|[A-Z][a-z]+\s+\d{1,2},?\s+\d{4}/);return m?parseDate(m[0]):null};
function outcome(rs,complete){const rel=rs.filter(x=>x.m.s!=='info'&&x.it.stage==='bid');
 if(rel.some(x=>x.it.mand===true&&(x.m.s==='missing'||x.m.s==='insufficient')))return'bad';
 if(!complete||rel.some(x=>x.m.s!=='verified'))return'check';return rel.length?'ok':'check'}
return{CONFIG,R,GEN,analyse,aiExtract,validate,docInfo,deadline,outcome,amounts,parseDate,sentences,dec}})();
if(typeof module!=='undefined')module.exports=TW;
