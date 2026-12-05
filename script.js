'use strict';
/* TenderWise UI. Logic lives in engine.js; sample data in samples.js */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const load=(k,d)=>ACC.store.get(k,d);
const save=(k,v)=>ACC.store.set(k,v);
let lang=load('tw-lang','bn');
const S={view:'home',user:null,key:null,tender:null,docs:[],profile:{},done:{},open:{},qa:{},busy:'',authMode:'login',authErr:'',notice:'',planPick:null,confirmDel:false,lock:0,fails:0};
const N=s=>lang==='bn'?String(s).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]):String(s);
const B=o=>o[lang==='bn'?0:1];
const L=o=>Array.isArray(o)?B(o):o;

/* ---------- translation table [bangla, english] ---------- */
const D={
brand:['টেন্ডারওয়াইজ','TenderWise'],tag:['বাংলাদেশের ছোট ব্যবসার জন্য বাংলা-ভিত্তিক টেন্ডার সহকারী','A Bangla-first tender assistant for small businesses in Bangladesh'],
n_find:['টেন্ডার খুঁজুন','Find a Tender'],n_understand:['টেন্ডার বুঝুন','Understand a Tender'],n_docs:['আমার কাগজপত্র','My Documents'],n_ready:['আমি কি আবেদন করতে পারব?','Can I Apply?'],n_next:['আমার করণীয়','My Next Steps'],n_home:['শুরু','Home'],
sideNote:['নিয়ম-ভিত্তিক বিশ্লেষণ। সরকারি নয়। মূল টেন্ডারের সাথে মিলিয়ে নিন।','Rule-based analysis. Not official. Verify with the original tender.'],
mode0:['AI সংযোগ কনফিগার করা নেই। এখন নিয়ম-ভিত্তিক মোড চলছে: পরিচিত শর্তের বাংলা ব্যাখ্যা আছে, অচেনা শর্তের নেই।','No AI connection is configured. Running in rule-based mode: known requirement types get Bangla explanations, unknown ones do not.'],
mode1:['AI সংযোগ চালু। AI-র বের করা শর্ত শুধু তখনই নেওয়া হয় যখন মূল্য PDF-এ হুবহু আছে।','AI connection active. AI-found requirements are only accepted if the clause really appears in the PDF.'],
h1:['আজ আপনি কী করতে চান?','What would you like to do today?'],
c1:['১. টেন্ডার দিন','1. Add a tender'],c2:['২. আপনার কাগজ কতটা প্রস্তুত','2. How ready your papers are'],c3:['৩. এখন যা করবেন','3. What to do now'],
dropT:['টেন্ডারের PDF এখানে টেনে আনুন','Drag the tender PDF here'],upload:['টেন্ডার PDF আপলোড করুন','Upload tender PDF'],sampleBtn:['নমুনা টেন্ডার দিয়ে চেষ্টা করুন','Try a sample tender'],
accept:['শুধু টেক্সট-সহ PDF বা .txt ফাইল নেওয়া হয়।','Only PDFs with selectable text, or .txt files, are accepted.'],
badType:['এই ধরনের ফাইল পড়া যায় না। PDF বা .txt দিন।','This file type cannot be read. Use PDF or .txt.'],failRead:['ফাইলটি পড়া যায়নি। অন্য ফাইল চেষ্টা করুন।','The file could not be read. Try another file.'],
reading:['টেন্ডার পড়া হচ্ছে… পৃষ্ঠা','Reading tender… page'],
scanned:['এই PDF-তে পড়ার মতো লেখা নেই। এটি স্ক্যান করা হতে পারে। এই প্রোটোটাইপে OCR নেই, তাই বিশ্লেষণ করা হয়নি।','This PDF has no readable text and may be scanned. This prototype has no OCR, so it was not analysed.'],
partial:['সতর্কতা: এই পৃষ্ঠাগুলো পড়া যায়নি, তাই বিশ্লেষণ অসম্পূর্ণ:','Warning: these pages could not be read, so the analysis is incomplete:'],
noDocsYet:['এখনও কোনো কাগজ যোগ করা হয়নি।','No documents added yet.'],noTender:['আগে একটি টেন্ডার দিন।','Add a tender first.'],goHome:['টেন্ডার দিন','Add a tender'],noDocs:['আগে আপনার কাগজপত্র যোগ করুন।','Add your documents first.'],goDocs:['কাগজপত্র যোগ করুন','Add documents'],
fTitle:['টেন্ডার খুঁজুন','Find a tender'],fLive:['এই প্রোটোটাইপ কোনো সরাসরি টেন্ডার তালিকার সাথে যুক্ত নয়। তাই এখানে কোনো সরাসরি টেন্ডার দেখানো হয় না।','This prototype is not connected to any live tender feed, so it shows no live tenders.'],
fSteps:['১. সরকারি e-GP পোর্টাল খুলুন। ২. টেন্ডারের নথি PDF নামান। ৩. এখানে আপলোড করুন।','1. Open the official e-GP portal. 2. Download the tender document PDF. 3. Upload it here.'],egp:['e-GP পোর্টাল খুলুন','Open the e-GP portal'],
srcLabel:['তথ্যের উৎস','Source of information'],src_upload:['আপনার আপলোড করা টেন্ডার','Tender you uploaded'],src_sample:['নমুনা/ডেমো (কাল্পনিক)','Sample/demo (fictional)'],src_live:['সরাসরি টেন্ডার তথ্য: নেই','Live tender data: not available'],
sampleDemo:['নমুনা/ডেমো টেন্ডার (কাল্পনিক, সরকারি নয়)','Sample/demo tender (fictional, not official)'],
foundN:['টি শর্ত পাওয়া গেছে','requirements found'],deadline:['শেষ তারিখ','Deadline'],daysLeft:['দিন বাকি','days left'],passed:['তারিখ পেরিয়ে গেছে','date has passed'],
official:['মূল টেন্ডার (ইংরেজি, হুবহু)','Official tender text (exact English)'],clauseRef:['ধারা','clause'],page:['পৃষ্ঠা','page'],
aiTag:['সহজ বাংলায় ব্যাখ্যা (TenderWise-এর, সরকারি নয়)','Simple explanation (by TenderWise, not official)'],whyTag:['কেন এটি প্রয়োজন','Why it matters'],
stated:['টেন্ডারে উল্লিখিত','Stated in the tender'],noExplain:['এই শর্তের বাংলা ব্যাখ্যা এই মোডে তৈরি হয়নি। মূল ইংরেজি ধারা নিজে পড়ুন বা কাউকে দেখান।','A Bangla explanation was not generated for this condition in this mode. Read the original English clause yourself or ask someone.'],
mand1:['বাধ্যতামূলক মনে হচ্ছে','Appears mandatory'],mand0:['শর্তসাপেক্ষ','Conditional'],mandU:['বাধ্যতামূলক কি না স্পষ্ট নয়','Mandatory status unclear'],st_bid:['আবেদন জমার সময় লাগবে','Needed at bid submission'],st_award:['কাজ পাওয়ার পরে','After award'],dq:['না দিলে আবেদন বাতিল হতে পারে (ধারায় বলা আছে)','Missing it may cause rejection (stated in the clause)'],
yourStatus:['আপনার প্রতিষ্ঠানের অবস্থা','Your company’s status'],yourTodo:['আপনার করণীয়','What you should do'],
s_verified:['যাচাই করা হয়েছে','Verified'],s_missing:['নেই','Missing'],s_insufficient:['অপর্যাপ্ত বা মেয়াদোত্তীর্ণ','Insufficient or expired'],s_manual:['নিজে যাচাই করুন','Manual review'],s_info:['তথ্য (কাগজ লাগে না)','Information'],
required:['চাওয়া হয়েছে','Required'],found:['আপনার কাগজে পাওয়া গেছে','Found in your documents'],fromDoc:['যে কাগজ থেকে','From'],eachValue:['প্রতিটির মূল্য কমপক্ষে','each worth at least'],belowCnt:['শর্ত পূরণ করছে না এমন সনদ','certificates not meeting the condition'],
r_ok:['প্রমাণ শর্তের সাথে মিলছে বলে মনে হচ্ছে।','The evidence appears to meet the condition.'],r_nodoc:['আপলোড করা কাগজে এর কোনো প্রমাণ পাওয়া যায়নি।','No evidence was found in your uploaded documents.'],
r_expired:['কাগজটির মেয়াদ জমার সময়ের আগেই শেষ। এটি নবায়ন করতে হবে।','The document expires before the bid date. It must be renewed.'],r_nodate:['কাগজ আছে, কিন্তু মেয়াদের তারিখ নিশ্চিতভাবে পড়া যায়নি। তাই যাচাই করা হয়নি।','A document exists, but its expiry date could not be read reliably, so it is not verified.'],
r_few:['যথেষ্ট সংখ্যক সনদ শর্ত পূরণ করছে না।','Not enough certificates meet the condition.'],r_low:['কাগজে পাওয়া মান চাওয়া মানের চেয়ে কম।','The value in your document is lower than required.'],
r_noamt:['কাগজ আছে, কিন্তু অঙ্ক নিশ্চিতভাবে পড়া যায়নি। অনুমান করা হয়নি; নিজে মিলিয়ে নিন।','A document exists, but the amount could not be read reliably. We did not guess; please check it yourself.'],
r_noreq:['টেন্ডারের ধারা থেকে প্রয়োজনীয় মান পরিষ্কার বোঝা যায়নি। মূল ধারা দেখে মিলিয়ে নিন।','The required value could not be read clearly from the clause. Check the original clause.'],
r_nonum:['কাগজ আছে, কিন্তু নম্বর পাওয়া যায়নি। নিজে যাচাই করুন।','A document exists, but no ID number was found. Please check it yourself.'],r_nodur:['কত বছরের অভিজ্ঞতা, তা কাগজ থেকে পড়া যায়নি।','The years of experience could not be read from the document.'],
r_unread:['কিছু আপলোড করা কাগজ পড়া যায়নি, তাই “নেই” বলা যাচ্ছে না। নিজে যাচাই করুন।','Some uploaded documents were unreadable, so we cannot say “missing”. Please check yourself.'],
r_later:['এটি কাজ পাওয়ার পরের ধাপের শর্ত। এখন কাগজ দরকার নেই, কিন্তু প্রস্তুত থাকুন।','This is an after-award condition. No paper is needed now, but be ready.'],
r_selfcheck:['এই শর্ত কাগজ পড়ে স্বয়ংক্রিয়ভাবে যাচাই করা যায় না। মূল ধারা পড়ে নিজে নিশ্চিত হোন।','This condition cannot be checked automatically from documents. Read the clause and confirm yourself.'],
r_sigcheck:['কাগজ পাওয়া গেছে, কিন্তু সইকারীর নাম ও ক্ষমতা নিজে মিলিয়ে নিন।','A document was found, but check the signer’s name and authority yourself.'],
r_certunclear:['কিছু সনদের মূল্য বা তারিখ পড়া যায়নি। নিজে যাচাই করুন।','The value or date of some certificates could not be read. Check yourself.'],
q_btn:['সহজ করে বুঝিয়ে দিন','Explain it simply'],qa_note:['উত্তর শুধু আপনার টেন্ডার ও আপলোড করা কাগজ থেকে আসে। তথ্য না থাকলে সেটা বলা হয়।','Answers come only from your tender and uploaded documents. If information is missing, we say so.'],
q1:['এই শর্তের মানে কী?','What does this condition mean?'],q2:['এই কাগজ কোথা থেকে পাব?','Where do I get this document?'],q3:['আমার এই কাগজ দিয়ে হবে?','Will my document work?'],q4:['না মানলে কী সমস্যা হতে পারে?','What if I don’t meet it?'],q5:['এটি কি বাধ্যতামূলক?','Is it mandatory?'],q6:['মেয়াদ শেষ হলে কী করব?','What if it expires?'],
a_where:['সাধারণত পাওয়া যায়','Usually obtained from'],a_verifyIssuer:['(নিশ্চিত হতে ইস্যুকারী অফিসে জিজ্ঞেস করুন।)','(Confirm with the issuing office.)'],a_noInfo:['এই বিষয়ে তথ্য নেই।','No information available on this.'],
a_dq:['মূল ধারায় বলা আছে এটি না দিলে আবেদন বাতিল হতে পারে।','The clause itself says that omitting it may lead to rejection.'],a_noConseq:['মূল ধারায় না মানার ফল স্পষ্ট বলা নেই। টেন্ডারের সাধারণ শর্ত অংশ দেখুন।','The clause does not state the consequence. Check the general conditions of the tender.'],
a_m1:['ধারার ভাষা (shall/must/mandatory) দেখে এটি বাধ্যতামূলক মনে হচ্ছে।','The wording (shall/must/mandatory) suggests it is mandatory.'],a_m0:['ধারায় “প্রযোজ্য হলে/ঐচ্ছিক” ধরনের শব্দ আছে, তাই এটি শর্তসাপেক্ষ মনে হচ্ছে।','The wording (“where applicable”/optional) suggests it is conditional.'],a_mU:['ধারা থেকে স্পষ্ট বোঝা যায় না এটি বাধ্যতামূলক কি না। টেন্ডার নথি দেখুন।','The clause does not make clear whether it is mandatory. Check the tender document.'],
a_exp:['মেয়াদ শেষ হলে নবায়ন করে নতুন কপি আপলোড করুন। জমার তারিখে বৈধ থাকতে হবে কি না মূল ধারা দেখুন।','If it has expired, renew it and upload the new copy. Check the clause for validity on the bid date.'],a_noExp:['এই ধরনের কাগজের মেয়াদ নিয়ে টেন্ডারে আলাদা কিছু ধরা হয়নি।','The tender sets no separate validity rule for this document.'],a_addDocs:['আগে আপনার কাগজ যোগ করুন।','Add your documents first.'],
dTitle:['আমার কোম্পানির কাগজপত্র','My company documents'],pTitle:['কোম্পানির তথ্য','Company information'],pName:['কোম্পানির নাম','Company name'],pType:['ব্যবসার ধরন','Business type'],pAddr:['ঠিকানা','Address'],pSaved:['সংরক্ষিত','Saved'],
ty0:['পণ্য সরবরাহ','Supply'],ty1:['নির্মাণ','Construction'],ty2:['পরামর্শ সেবা','Consultancy'],ty3:['অন্যান্য সেবা','Other services'],
dropD:['কোম্পানির কাগজ (PDF বা .txt) যোগ করুন','Add company documents (PDF or .txt)'],addDocs:['কাগজ যোগ করুন','Add documents'],sampleDocs:['নমুনা কাগজ দিয়ে চেষ্টা করুন','Try sample documents'],replace:['বদলান','Replace'],remove:['মুছুন','Remove'],
dAdded:['যোগ করা হয়েছে','Added'],dExp:['মেয়াদ','Expiry'],dExtract:['কাগজ থেকে পাওয়া তথ্য','Extracted information'],dSupports:['যে শর্তে কাজে লাগতে পারে','May support'],dNone:['কোনো পরিচিত শর্তের প্রমাণ পাওয়া যায়নি','No known requirement evidence found'],dUnread:['পড়া যায়নি (ছবি/স্ক্যান)। যাচাইয়ে ধরা হয় না।','Not readable (image/scan). Not used for checks.'],dExpired:['মেয়াদ শেষ','Expired'],yrs:['বছর','years'],
o_ok:['প্রাথমিকভাবে উপযুক্ত মনে হচ্ছে','Appears preliminarily suitable'],o_check:['কিছু শর্ত যাচাই করা বাকি','Some conditions are still to be verified'],o_bad:['কিছু গুরুত্বপূর্ণ শর্ত পূরণ হচ্ছে না','Some important conditions are not met'],
disc:['এটি টেন্ডারের শর্ত ও TenderWise-এর কাছে থাকা কাগজের ভিত্তিতে একটি প্রাথমিক মূল্যায়ন। এটি যোগ্যতার নিশ্চয়তা নয় এবং মূল টেন্ডার নথি যাচাইয়ের বিকল্পও নয়।','This is a preliminary assessment based on the tender requirements and documents available to TenderWise. It does not guarantee eligibility or replace verification of the official tender document.'],
g_ok:['যা পূরণ হচ্ছে বলে মনে হচ্ছে','Appear satisfied'],g_bad:['নেই বা অপর্যাপ্ত','Missing or insufficient'],g_man:['এখনও যাচাই বাকি','Still unverified'],g_info:['অন্যান্য শর্ত (কাগজ লাগে না)','Other conditions (no document needed)'],checked:['যাচাই করা শর্ত','Conditions checked'],
tTitle:['আপনার পরবর্তী করণীয়','Your next steps'],urgent:['জরুরি','Urgent'],tWhat:['কী দরকার','What needs attention'],tWhy:['কেন গুরুত্বপূর্ণ','Why it matters'],tHow:['কী করতে হবে','What to do'],verify:['নিজে যাচাই করুন:','Check yourself:'],finalTask:['জমা দেওয়ার শেষ তারিখের আগে সব কাগজ মূল টেন্ডারের সাথে মিলিয়ে দেখুন।','Before the deadline, compare every paper with the original tender.'],nextEmpty:['কোনো ঘাটতি পাওয়া যায়নি। তবুও মূল টেন্ডারের সাথে মিলিয়ে নিন।','No gaps found. Still compare with the original tender.'],
dl:['রিপোর্ট ডাউনলোড','Download report'],print:['প্রিন্ট','Print'],
rep:['টেন্ডার বিশ্লেষণ রিপোর্ট','Tender analysis report'],rOver:['টেন্ডারের পরিচিতি','Tender overview'],rDates:['গুরুত্বপূর্ণ তারিখ','Important dates'],rKey:['মূল যোগ্যতার শর্ত, মূল ধারা ও ব্যাখ্যা','Key requirements: original clauses and explanations'],rMatch:['কাগজ মেলানোর ফলাফল','Document matching results'],rGaps:['নেই বা অপর্যাপ্ত কাগজ','Missing and insufficient documents'],rMan:['নিজে যাচাই করতে হবে','Requires manual verification'],rCheck:['করণীয় তালিকা','Action checklist'],rAssess:['প্রাথমিক মূল্যায়ন','Preliminary assessment'],rRefs:['সূত্র পৃষ্ঠা','Source pages'],aiLabel:['TenderWise-এর স্বয়ংক্রিয় ব্যাখ্যা ও মূল্যায়ন; সরকারি নয়।','TenderWise automatic explanations and assessment; not official.'],ruleset:['রুলসেট: TW-rules v0.2 (প্রোটোটাইপ)','Ruleset: TW-rules v0.2 (prototype)'],
generated:['তৈরির তারিখ','Generated on'],incomplete:['সতর্কতা: কিছু পৃষ্ঠা পড়া যায়নি, বিশ্লেষণ অসম্পূর্ণ।','Warning: some pages could not be read; analysis is incomplete.'],
a_welcome:['আপনার কোম্পানির নিরাপদ কর্মক্ষেত্র','Your company’s private workspace'],a_login:['লগইন','Log in'],a_signup:['নতুন অ্যাকাউন্ট খুলুন','Create account'],a_company:['কোম্পানির নাম','Company name'],a_email:['ইমেইল','Email'],a_pw:['পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)','Password (at least 8 characters)'],a_pw2:['পাসওয়ার্ড আবার দিন','Repeat password'],a_toSignup:['অ্যাকাউন্ট নেই? নতুন খুলুন','No account? Create one'],a_toLogin:['আগে থেকে অ্যাকাউন্ট আছে? লগইন করুন','Already have an account? Log in'],
a_note:['প্রোটোটাইপ সতর্কতা: অ্যাকাউন্ট শুধু এই ব্রাউজারেই থাকে। পাসওয়ার্ড হ্যাশ করা থাকে এবং কাগজের লেখা পাসওয়ার্ড দিয়ে এনক্রিপ্ট করা থাকে। পাসওয়ার্ড ভুলে গেলে ফেরত আনা যাবে না (রিসেট ও ইমেইল যাচাই করতে সার্ভার লাগবে)। পেজ রিফ্রেশ করলে লগআউট হয়।','Prototype notice: accounts live only in this browser. Passwords are hashed and document text is encrypted with your password. A forgotten password cannot be recovered (reset and email verification need a server). Refreshing the page logs you out.'],
e_fields:['কোম্পানির নাম লিখুন।','Enter the company name.'],e_email:['সঠিক ইমেইল দিন।','Enter a valid email.'],e_pwShort:['পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।','Password must be at least 8 characters.'],e_pwMatch:['দুটি পাসওয়ার্ড মিলছে না।','The two passwords do not match.'],e_exists:['এই ইমেইলে অ্যাকাউন্ট আছে। লগইন করুন।','An account with this email exists. Log in.'],e_bad:['ইমেইল বা পাসওয়ার্ড ঠিক নয়।','Email or password is incorrect.'],e_lock:['অনেকবার ভুল হয়েছে। ৩০ সেকেন্ড পরে আবার চেষ্টা করুন।','Too many attempts. Try again in 30 seconds.'],e_crypto:['এই ব্রাউজারে নিরাপদ এনক্রিপশন চালু নেই। HTTPS বা আধুনিক ব্রাউজার ব্যবহার করুন।','Secure encryption is not available in this browser. Use HTTPS or a modern browser.'],e_decrypt:['সংরক্ষিত কাগজ খোলা যায়নি।','Saved documents could not be opened.'],
logout:['লগআউট','Log out'],loggedOut:['লগআউট হয়েছে। আপনার তথ্য মেমরি থেকে মুছে ফেলা হয়েছে।','Logged out. Your data was cleared from memory.'],idle:['নিরাপত্তার জন্য ২০ মিনিট নিষ্ক্রিয় থাকায় লগআউট হয়েছে।','Logged out after 20 minutes of inactivity, for security.'],deleted:['অ্যাকাউন্ট ও সব তথ্য মুছে ফেলা হয়েছে।','Account and all data deleted.'],
n_account:['প্রোফাইল ও সাবস্ক্রিপশন','Profile & Subscription'],memberSince:['সদস্য হয়েছেন','Member since'],
subT:['সাবস্ক্রিপশন','Subscription'],curPlan:['বর্তমান প্ল্যান','Current plan'],usageAn:['এই মাসে টেন্ডার বিশ্লেষণ','Tender analyses this month'],usageDocs:['কাগজ (নমুনা বাদে)','Documents (excluding samples)'],unl:['সীমাহীন','Unlimited'],perMonth:['মাস','month'],free0:['বিনামূল্যে','Free'],
plan_free:['ফ্রি','Free'],plan_std:['স্ট্যান্ডার্ড','Standard'],plan_pro:['প্রো','Pro'],f_an:['টেন্ডার বিশ্লেষণ প্রতি মাসে','tender analyses per month'],f_docs:['কোম্পানির কাগজ','company documents'],f_rep0:['রিপোর্ট শুধু প্রিন্ট','Report: print only'],f_rep1:['রিপোর্ট ডাউনলোড','Report download'],
upgrade:['এই প্ল্যানে যান','Choose this plan'],switch:['এই প্ল্যানে নামুন','Switch to this plan'],priceNote:['মূল্য নমুনা (চূড়ান্ত নয়)। বাস্তব মূল্য ব্যবহারকারী যাচাইয়ের পর ঠিক হবে।','Prices are placeholders, not final. Real prices should be set after user research.'],
payDemo:['ডেমো: কোনো টাকা কাটা হবে না। বাস্তব পেমেন্টের জন্য bKash/Nagad/কার্ড গেটওয়ে লাগবে, যা এখনও যুক্ত নেই।','Demo: no money is charged. Real payments need a bKash/Nagad/card gateway, which is not connected yet.'],confirmDemo:['ডেমো হিসেবে নিশ্চিত করুন','Confirm (demo)'],cancel:['বাতিল','Cancel'],planChanged:['প্ল্যান বদলানো হয়েছে (ডেমো)।','Plan changed (demo).'],planSince:['এই প্ল্যান শুরু','Plan started'],
lim_an:['এই মাসের টেন্ডার বিশ্লেষণের সীমা শেষ। আরও করতে প্ল্যান বদলান।','You have used this month’s tender analyses. Change plan to do more.'],lim_docs:['কাগজ রাখার সীমা শেষ। আরও রাখতে প্ল্যান বদলান।','Document limit reached. Change plan to add more.'],repLock:['রিপোর্ট ডাউনলোড স্ট্যান্ডার্ড বা প্রো প্ল্যানে। প্রিন্ট সব প্ল্যানে চলবে।','Report download needs the Standard or Pro plan. Printing works on every plan.'],
secT:['নিরাপত্তা','Security'],curPw:['বর্তমান পাসওয়ার্ড','Current password'],newPw:['নতুন পাসওয়ার্ড','New password'],chPw:['পাসওয়ার্ড বদলান','Change password'],pwChanged:['পাসওয়ার্ড বদলানো হয়েছে এবং কাগজ নতুন করে এনক্রিপ্ট হয়েছে।','Password changed and documents re-encrypted.'],
delT:['অ্যাকাউন্ট মুছুন','Delete account'],delAsk:['আপনার অ্যাকাউন্ট ও সব কাগজ চিরতরে মুছে যাবে। নিশ্চিত?','Your account and all documents will be erased permanently. Sure?'],delYes:['হ্যাঁ, মুছে দিন','Yes, delete everything'],
storeNote:['আপনার কাগজের লেখা পাসওয়ার্ড দিয়ে এনক্রিপ্ট করে এই ব্রাউজারে রাখা হয়। এটি প্রোটোটাইপ; বাস্তব ব্যবহারে সার্ভার-নিরাপত্তা লাগবে।','Your document text is encrypted with your password and kept in this browser. This is a prototype; real use needs server-side security.'],
acctBtn:['অ্যাকাউন্ট / সাবস্ক্রিপশন','Account / Plans'],g_intro:['অ্যাকাউন্ট খুললে আপনার কাগজ এনক্রিপ্ট হয়ে সংরক্ষিত থাকে এবং আপনি প্ল্যান বেছে নিতে পারেন। অ্যাকাউন্ট ছাড়াও অ্যাপটি আগের মতোই ব্যবহার করা যায়।','An account keeps your documents encrypted and lets you choose a plan. The app still works without an account, exactly as before.'],g_plans:['প্ল্যান বেছে নিতে লগইন করুন বা অ্যাকাউন্ট খুলুন। অ্যাকাউন্ট ছাড়া ব্যবহারে কোনো সীমা নেই এবং কোনো প্ল্যান লাগে না।','Log in or create an account to choose a plan. Using the app without an account has no limits and needs no plan.'],g_note:['অ্যাকাউন্ট ছাড়া ব্যবহার করলে কাগজের লেখা এই ব্রাউজারে এনক্রিপ্ট ছাড়া থাকে। এনক্রিপ্ট করতে অ্যাকাউন্ট খুলুন। এটি প্রোটোটাইপ।','Without an account, your document text is kept unencrypted in this browser. Create an account to encrypt it. This is a prototype.'],bn_cat:['','']};
const t=k=>(D[k]||[k,k])[lang==='bn'?0:1];
const fmtD=d=>d.toLocaleDateString(lang==='bn'?'bn-BD':'en-GB',{day:'numeric',month:'long',year:'numeric'});
function money(v){let s='৳'+N(v.toLocaleString('en-IN'));if(v>=1e7)s+=' ('+N(+(v/1e7).toFixed(2))+(lang==='bn'?' কোটি':' crore')+')';else if(v>=1e5)s+=' ('+N(+(v/1e5).toFixed(2))+(lang==='bn'?' লাখ':' lakh')+')';return s}
const fmt=(k,v)=>k==='money'?money(v):k==='years'?N(v)+' '+t('yrs'):k==='date'?fmtD(v):N(v)+(lang==='bn'?' টি':'');

/* ---------- state helpers ---------- */
const NOW=()=>new Date();
function refDate(){return S.tender&&TW.deadline(S.tender.items)||NOW()}
function results(){if(!S.tender)return[];const ref=refDate();return S.tender.items.map(it=>({it,m:S.docs.length?TW.validate(it,S.docs,ref):{s:it.r.info?'info':'none'}}))}
const complete=()=>S.tender&&!S.tender.unread.length;
const hasDocs=()=>S.docs.length>0;
function toast(m){const e=document.createElement('div');e.className='toast';e.textContent=m;$('#toasts').append(e);setTimeout(()=>e.remove(),4000)}
const badge=s=>`<span class="badge b-${s}">${t('s_'+s)}</span>`;

/* ---------- file reading ---------- */
async function readFile(f,prog){
 if(/\.pdf$/i.test(f.name)||f.type==='application/pdf'){if(typeof pdfjsLib==='undefined')throw new Error('pdfjs');
  pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise,pages=[];
  for(let i=1;i<=pdf.numPages;i++){let tx='';try{tx=(await(await pdf.getPage(i)).getTextContent()).items.map(x=>x.str).join(' ').replace(/\s+/g,' ').trim()}catch(e){}pages.push({p:i,text:tx});if(prog)prog(i,pdf.numPages)}return pages}
 if(/\.txt$/i.test(f.name)||f.type==='text/plain')return[{p:1,text:(await f.text()).replace(/\s+/g,' ').trim()}];
 return null}
async function setTender(pages,name,src){const unread=pages.filter(p=>p.text.length<20).map(p=>p.p);
 if(unread.length===pages.length){S.busy='';toast(t('scanned'));return render()}
 let items=TW.analyse(pages);const ai=await TW.aiExtract(pages.filter(p=>p.text.length>=20),items);
 if(src!=='sample'&&S.user)ACC.record(S.user);S.tender={items:ai.items,name,src,unread,pages:pages.length,ai:ai.used,sig:name+pages.length+ai.items.length};S.done=load(UKey('done-'+S.tender.sig),{});S.busy='';go('understand')}
async function loadTender(f){if(S.user&&!ACC.canAnalyse(S.user))return blocked('lim_an');S.busy=t('reading')+' …';render();
 try{const pages=await readFile(f,(i,n)=>{S.busy=t('reading')+' '+N(i)+'/'+N(n);$('#view').innerHTML=`<div class="card" style="text-align:center"><div class="spin"></div><p>${S.busy}</p></div>`});
  if(!pages){S.busy='';toast(t('badType'));return render()}await setTender(pages,f.name,'upload')}catch(e){S.busy='';toast(t('failRead'));render()}}
async function addDocs(files,replaceIdx){if(S.user&&!ACC.canAddDocs(S.user,realDocs()+(replaceIdx!=null?0:files.length)))return blocked('lim_docs');for(const f of files){let text='';
  try{const p=await readFile(f);if(!p){toast(t('badType')+' ('+f.name+')');continue}text=p.map(x=>x.text).join(' ').slice(0,30000)}catch(e){toast(t('failRead')+' ('+f.name+')');continue}
  const d={name:f.name,text:text.length<20?'':text,added:NOW().toISOString()};if(replaceIdx!=null)S.docs[replaceIdx]=d;else S.docs.push(d)}saveDocs();render()}

/* ---------- explanation facts (only numbers that are in the clause) ---------- */
function facts(x){const r=x.it.r,c=x.it.cond,f=[];
 if(c.amt&&(r.amt||r.turn||r.cnt))f.push((r.cnt?t('eachValue')+' ':'')+money(c.amt));
 if(c.years)f.push(N(c.years)+' '+t('yrs'));if(c.count)f.push(N(c.count)+(lang==='bn'?' টি সনদ/কাজ':' contracts'));
 if(c.period)f.push(lang==='bn'?'গত '+N(c.period)+' বছরে':'in the last '+c.period+' years');if(c.fy&&r.turn)f.push(lang==='bn'?'গত '+N(c.fy)+' বছর':'last '+c.fy+' years');
 const p=x.it.clause.match(/(\d+(?:\.\d+)?)\s?%/);if(p)f.push(N(p[1])+'%');
 if(r.k==='dead'){const d=TW.deadline([x.it]);if(d)f.push(fmtD(d))}
 return f}
function explain(x){const r=x.it.r;if(r.say)return L(r.say)+(facts(x).length?` <b>${t('stated')}: ${facts(x).map(esc).join(' · ')}</b>`:'');
 if(x.it.ai&&x.it.ai.bn)return esc(x.it.ai.bn)+' <small>(AI)</small>';return t('noExplain')}
function ev(x){const m=x.m;if(!m||m.s==='none')return`<p class="muted">${t('noDocsYet')}</p>`;let h='';
 if(m.reqV!=null)h+=`<div>${t('required')}: <b>${fmt(m.kind,m.reqV)}</b>${m.minValue?' · '+t('eachValue')+': <b>'+money(m.minValue)+'</b>':''}</div>`;
 if(m.foundV!=null)h+=`<div>${t('found')}: <b>${fmt(m.kind,m.foundV)}</b></div>`;
 if(m.bad)h+=`<div>${t('belowCnt')}: <b>${N(m.bad)}</b></div>`;if(m.doc)h+=`<div>${t('fromDoc')}: ${esc(m.doc)}</div>`;
 return h+(m.why?`<div>${t('r_'+m.why)}</div>`:'')}
function ans(x,k){const r=x.it.r;switch(k){
 case 1:return explain(x);
 case 2:return r.where?t('a_where')+': <b>'+B(r.where)+'</b> '+t('a_verifyIssuer'):t('a_noInfo');
 case 3:return hasDocs()?badge(x.m.s)+ev(x):t('a_addDocs');
 case 4:return x.it.dq?t('a_dq'):t('a_noConseq');
 case 5:return t(x.it.mand===true?'a_m1':x.it.mand===false?'a_m0':'a_mU')+' ('+t(x.it.stage==='award'?'st_award':'st_bid')+')';
 case 6:return r.ex?t('a_exp'):t('a_noExp')}}


/* ---------- accounts ---------- */
const V={};
const UKey=k=>S.user?ACC.UK(S.user.email,k):'tw-guest-'+k;
async function saveDocs(){if(S.user&&S.key)await ACC.saveDocs(S.user.email,S.key,S.docs);else if(!S.user)save('tw-guest-docs',S.docs)}
function loadGuest(){S.docs=load('tw-guest-docs',[]);S.profile=load('tw-guest-profile',{})}
function saveProfile(){save(UKey('profile'),S.profile)}
const pname=id=>t('plan_'+id);const realDocs=()=>S.docs.filter(d=>!/^Sample/.test(d.name)).length;
function blocked(k){S.notice=k;go('account');return false}
async function enter(r){S.user=r.user;S.key=r.key;S.profile=load(UKey('profile'),{name:r.user.name});const d=await ACC.loadDocs(r.user.email,r.key);if(d===null)toast(t('e_decrypt'));S.docs=d||[];S.tender=null;S.done={};S.view='home';S.notice='';startIdle();render()}
function logout(msg){S.user=null;S.key=null;S.docs=[];S.profile={};S.tender=null;S.done={};S.open={};S.qa={};S.notice='';S.authErr='';S.authMode='login';S.planPick=null;S.confirmDel=false;loadGuest();S.view='home';stopIdle();render();if(msg)toast(t(msg))}
let idleT;const stopIdle=()=>clearTimeout(idleT);const startIdle=()=>{stopIdle();idleT=setTimeout(()=>logout('idle'),20*60*1000)};
['click','keydown','touchstart'].forEach(e=>document.addEventListener(e,()=>{if(S.user)startIdle()}));
async function doAuth(){const g=i=>($('#'+i)||{}).value||'',su=S.authMode==='signup',email=g('au_email').trim(),pw=g('au_pw');S.authErr='';
 try{if(!/^\S+@\S+\.\S+$/.test(email)){S.authErr='e_email';throw 0}
  if(su){if(!g('au_name').trim()){S.authErr='e_fields';throw 0}if(pw.length<8){S.authErr='e_pwShort';throw 0}if(pw!==g('au_pw2')){S.authErr='e_pwMatch';throw 0}}
  if(!(window.crypto&&crypto.subtle)){S.authErr='e_crypto';throw 0}
  if(Date.now()<S.lock){S.authErr='e_lock';throw 0}
  let r;try{r=su?await ACC.signup({name:g('au_name'),email,pw}):await ACC.login(email,pw)}catch(e){if(e&&e.message==='exists')S.authErr='e_exists';else{S.fails++;S.authErr='e_bad';if(S.fails>=5){S.lock=Date.now()+30000;S.fails=0;S.authErr='e_lock'}}throw 0}
  S.fails=0;const carry=su?S.docs.slice():[];await enter(r);if(carry.length){S.docs=carry;await saveDocs();ACC.store.del('tw-guest-docs');render()}}catch(e){render();const el=$('#au_email');if(el)el.value=email}}
async function doChPw(){const cur=($('#cp_cur')||{}).value||'',nw=($('#cp_new')||{}).value||'';if(nw.length<8)return toast(t('e_pwShort'));
 try{S.key=await ACC.changePassword(S.user,cur,nw);await saveDocs();toast(t('pwChanged'))}catch(e){toast(t('e_bad'))}render()}
function profileCard(){const p=S.profile;return`<div class="card"><h2>${t('pTitle')}</h2><div class="form"><label>${t('pName')}<input id="pn" value="${esc(p.name||'')}"></label><label>${t('pType')}<select id="pt">${[0,1,2,3].map(i=>`<option value="${i}" ${p.type==i?'selected':''}>${t('ty'+i)}</option>`).join('')}</select></label><label class="full">${t('pAddr')}<input id="pa" value="${esc(p.addr||'')}"></label></div><p class="muted"><small>${t('a_email')}: ${esc(S.user.email)} · ${t('memberSince')}: ${fmtD(new Date(S.user.created))}</small></p></div>`}
function planCard(id){const p=ACC.PLANS[id],cur=!!S.user&&S.user.plan===id,up=!!S.user&&p.price>ACC.PLANS[S.user.plan].price;
 return`<div class="card plan ${cur?'cur':''}"><h3>${pname(id)}</h3><p class="price">${p.price?'৳'+N(p.price)+' / '+t('perMonth'):t('free0')}</p><ul><li>${p.an===Infinity?t('unl'):N(p.an)} ${t('f_an')}</li><li>${p.docs===Infinity?t('unl'):N(p.docs)} ${t('f_docs')}</li><li>${t(p.rep?'f_rep1':'f_rep0')}</li></ul>${cur?`<span class="badge b-verified">${t('curPlan')}</span>`:S.user?`<button class="btn ${up?'cu':''}" data-plan="${id}">${t(up?'upgrade':'switch')}</button>`:''}</div>`}
const meter=(u,max)=>max===Infinity?'':`<div class="meter"><i style="width:${Math.min(100,u/max*100)}%"></i></div>`;
V.auth=()=>{const su=S.authMode==='signup';return`<div class="authbox"><div class="card">
<h2>${t(su?'a_signup':'a_login')}</h2>${S.authErr?`<div class="warnbox" role="alert">${t(S.authErr)}</div>`:''}
<div class="form one">${su?`<label>${t('a_company')}<input id="au_name" autocomplete="organization"></label>`:''}<label>${t('a_email')}<input id="au_email" type="email" autocomplete="email"></label><label>${t('a_pw')}<input id="au_pw" type="password" autocomplete="${su?'new-password':'current-password'}"></label>${su?`<label>${t('a_pw2')}<input id="au_pw2" type="password" autocomplete="new-password"></label>`:''}</div>
<div class="row"><button class="btn cu" data-auth="1">${t(su?'a_signup':'a_login')}</button><button class="link" data-mode="${su?'login':'signup'}">${t(su?'a_toLogin':'a_toSignup')}</button></div></div><p class="warnbox">${t('a_note')}</p></div>`};
V.guest=()=>`<div class="head"><h1>${t('n_account')}</h1><p>${t('g_intro')}</p></div>${V.auth()}<div class="card"><h2>${t('subT')}</h2><div class="plans">${['free','std','pro'].map(planCard).join('')}</div><p class="muted"><small>${t('priceNote')}</small></p><p class="muted"><small>${t('g_plans')}</small></p></div>`;
V.account=()=>{if(!S.user)return V.guest();const u=S.user,pl=ACC.planOf(u),ua=ACC.used(u),rd=realDocs();
 return`<div class="head"><h1>${t('n_account')}</h1></div>${S.notice?`<div class="warnbox" role="alert">${t(S.notice)}</div>`:''}${profileCard()}
<div class="card"><h2>${t('subT')}</h2><p>${t('curPlan')}: <b>${pname(u.plan)}</b> · <small>${t('planSince')}: ${fmtD(new Date(u.planSince))}</small></p>
<div class="qa"><div>${t('usageAn')}: <b>${N(ua)} / ${pl.an===Infinity?t('unl'):N(pl.an)}</b></div>${meter(ua,pl.an)}<div>${t('usageDocs')}: <b>${N(rd)} / ${pl.docs===Infinity?t('unl'):N(pl.docs)}</b></div>${meter(rd,pl.docs)}</div>
<div class="plans">${['free','std','pro'].map(planCard).join('')}</div><p class="muted"><small>${t('priceNote')}</small></p>
${S.planPick?`<div class="warnbox"><b>${pname(S.planPick)}</b><br>${t('payDemo')}<div class="row"><button class="btn cu" data-planok="1">${t('confirmDemo')}</button><button class="btn" data-plancancel="1">${t('cancel')}</button></div></div>`:''}</div>
<div class="card"><h2>${t('secT')}</h2><p class="muted"><small>${t('storeNote')}</small></p><div class="form"><label>${t('curPw')}<input id="cp_cur" type="password" autocomplete="current-password"></label><label>${t('newPw')}<input id="cp_new" type="password" autocomplete="new-password"></label></div>
<div class="row"><button class="btn" data-chpw="1">${t('chPw')}</button><button class="btn" id="lo2">${t('logout')}</button></div>
<hr><div class="row">${S.confirmDel?`<div class="warnbox">${t('delAsk')}<div class="row"><button class="btn cu" data-delyes="1">${t('delYes')}</button><button class="btn" data-delno="1">${t('cancel')}</button></div></div>`:`<button class="btn" data-del="1">${t('delT')}</button>`}</div></div>`};

/* ---------- views ---------- */
const dropZone=(id,title,btn,extra)=>`<div class="drop" id="${id}"><div class="big">📄</div><h2>${title}</h2><button class="btn cu" data-pick="${id}">${btn}</button> ${extra||''}<p class="muted"><small>${t('accept')}</small></p></div>`;
const need=(m,go,b)=>`<div class="card"><p>${m}</p><button class="btn cu" data-go="${go}">${b}</button></div>`;
const counts=rs=>rs.reduce((a,x)=>(a[x.m.s]=(a[x.m.s]||0)+1,a),{});
const modeNote=()=>`<p class="muted"><small>${t(TW.CONFIG.AI_ENDPOINT?'mode1':'mode0')}</small></p>`;
function tasks(rs){return rs.filter(x=>['missing','insufficient','manual'].includes(x.m.s)).map(x=>({id:x.it.id,x,pri:x.it.stage==='award'?3:x.it.mand===true?(x.m.s==='manual'?1:0):2})).sort((a,b)=>a.pri-b.pri||a.x.it.page-b.x.it.page)}
const daysLeft=()=>{const d=S.tender&&TW.deadline(S.tender.items);return d?Math.ceil((d-NOW())/864e5):null};
function deadChip(){const d=S.tender&&TW.deadline(S.tender.items);if(!d)return'';const n=daysLeft();return`<span class="chip">📅 ${t('deadline')}: ${fmtD(d)} · ${n>=0?N(n)+' '+t('daysLeft'):t('passed')}</span>`}
function taskTitle(x){const r=x.it.r;return x.m.s==='manual'?t('verify')+' '+B(r.t):r.fix?B(r.fix):t('verify')+' '+B(r.t)}

V.home=()=>{if(S.busy)return`<div class="card" style="text-align:center"><div class="spin"></div><p>${S.busy}</p></div>`;
 const rs=results(),c=counts(rs),ts=tasks(rs).filter(x=>!S.done[x.id]).slice(0,2);
 return`<div class="head"><h1>${t('h1')}</h1><p>${t('tag')}</p></div>
<div class="card"><h2>${t('c1')}</h2>${dropZone('tdrop',t('dropT'),t('upload'),`<button class="btn" data-sample="1">${t('sampleBtn')}</button>`)}</div>
<div class="two"><div class="card"><h2>${t('c2')}</h2>${!S.docs.length?`<p>${t('noDocsYet')}</p><button class="btn" data-go="docs">${t('goDocs')}</button>`:!S.tender?`<p>${N(S.docs.length)} ${lang==='bn'?'টি কাগজ যোগ করা আছে। একটি টেন্ডার দিলে মিলিয়ে দেখা হবে।':'documents added. Add a tender to compare them.'}</p>`:
 `<div class="chips">${['verified','manual','insufficient','missing'].filter(k=>c[k]).map(k=>`<span class="badge b-${k}">${t('s_'+k)}: ${N(c[k])}</span>`).join('')}</div><button class="btn" data-go="ready">${t('n_ready')}</button>`}</div>
<div class="card"><h2>${t('c3')}</h2>${ts.length?`<ol class="todo">${ts.map(x=>`<li>${taskTitle(x.x)}</li>`).join('')}</ol><button class="btn cu" data-go="next">${t('n_next')}</button>`:`<p class="muted">${S.tender&&hasDocs()?t('nextEmpty'):t('noTender')}</p>`}</div></div>${modeNote()}`};

V.find=()=>`<div class="head"><h1>${t('fTitle')}</h1></div><div class="card"><p>${t('fLive')}</p><p>${t('fSteps')}</p><div class="row"><a class="btn cu" href="https://www.eprocure.gov.bd/" target="_blank" rel="noopener">${t('egp')}</a><button class="btn" data-go="home">${t('upload')}</button></div></div>
<div class="card"><span class="badge b-info">${t('src_sample')}</span><h3>${t('sampleDemo')}</h3><button class="btn" data-sample="1">${t('sampleBtn')}</button></div>`;

function reqCard(x){const r=x.it.r,s=x.m.s==='none'?'manual':x.m.s,open=S.open[x.it.id];
 return`<details class="card req s-${s}" data-id="${x.it.id}" ${open?'open':''}><summary><span><b>${B(r.t)}</b> <small>${t('page')} ${N(x.it.page)}</small></span>${x.m.s==='none'?'':badge(x.m.s)}</summary>
<div class="chips">${x.it.mand===null?`<span class="badge b-info">${t('mandU')}</span>`:`<span class="badge b-info">${t(x.it.mand?'mand1':'mand0')}</span>`}<span class="badge b-info">${t(x.it.stage==='award'?'st_award':'st_bid')}</span>${x.it.dq?`<span class="badge b-dq">⚠ ${t('dq')}</span>`:''}</div>
<div class="src"><span class="tag">${t('official')} · ${x.it.ref?t('clauseRef')+' '+N(x.it.ref)+' · ':''}${t('page')} ${N(x.it.page)}</span><q>${esc(x.it.clause)}</q></div>
<div class="ai"><span class="tag">${t('aiTag')}</span>${explain(x)}${r.why?`<br><small><b>${t('whyTag')}:</b> ${B(r.why)}</small>`:''}</div>
<div class="co"><span class="tag">${t('yourStatus')}</span>${ev(x)}</div>
${x.m.s!=='verified'&&x.m.s!=='info'&&r.fix?`<div class="co"><span class="tag">${t('yourTodo')}</span>${B(r.fix)}</div>`:''}
<div class="row"><button class="btn" data-ask="${x.it.id}">💬 ${t('q_btn')}</button></div>
${S.qa[x.it.id]!==undefined?`<div class="qa"><div class="row">${[1,2,3,4,5,6].map(i=>`<button class="btn sm ${S.qa[x.it.id]===i?'on':''}" data-q="${x.it.id}:${i}">${t('q'+i)}</button>`).join('')}</div>${S.qa[x.it.id]?`<div class="ai">${ans(x,S.qa[x.it.id])}</div>`:''}<small class="muted">${t('qa_note')}</small></div>`:''}</details>`}
V.understand=()=>{if(S.busy)return V.home();if(!S.tender)return need(t('noTender'),'home',t('goHome'));
 const rs=results();return`<div class="head"><h1>${t('n_understand')}</h1></div>
<div class="chips"><span class="chip">${t('srcLabel')}: ${t(S.tender.src==='sample'?'src_sample':'src_upload')}</span><span class="chip">${N(rs.length)} ${t('foundN')}</span><span class="chip">${N(S.tender.pages)} ${t('page')}</span>${deadChip()}</div>
${S.tender.unread.length?`<div class="warnbox">⚠ ${t('partial')} ${S.tender.unread.map(N).join(', ')}</div>`:''}
${rs.map(reqCard).join('')}<div class="row"><button class="btn cu" data-go="docs">${t('n_docs')}</button>${hasDocs()?`<button class="btn" data-go="ready">${t('n_ready')}</button>`:''}</div>${modeNote()}`};

function docCard(d,i){const inf=TW.docInfo(d,refDate());const sup=inf.readable?(inf.supports||[]).map(k=>{const r=TW.R.find(x=>x.k===k);return B(r.t)}):[];
 const ex=inf.expiry,exOld=ex&&ex<NOW();
 return`<div class="card"><div class="doc"><div><b>${esc(d.name)}</b><br><small>${t('dAdded')}: ${fmtD(new Date(d.added||NOW()))}${ex?` · ${t('dExp')}: ${fmtD(ex)} ${exOld?'<span class="badge b-insufficient">'+t('dExpired')+'</span>':''}`:''}</small>
 ${inf.readable?`<br><small>${t('dExtract')}: ${inf.amounts.slice(0,3).map(money).join(', ')||'–'}${inf.years?' · '+N(inf.years)+' '+t('yrs'):''}</small><br><small>${t('dSupports')}: ${sup.length?sup.join(', '):t('dNone')}</small>`:`<br><small class="bad">⚠ ${t('dUnread')}</small>`}</div>
 <div class="row" style="margin:0"><button class="btn sm" data-rep="${i}">${t('replace')}</button><button class="btn sm" data-rm="${i}">${t('remove')}</button></div></div></div>`}
V.docs=()=>{return`<div class="head"><h1>${t('dTitle')}</h1></div>
<p class="warnbox">${S.user?t('storeNote'):t('g_note')}</p>
${dropZone('ddrop',t('dropD'),t('addDocs'),`<button class="btn" data-sdocs="1">${t('sampleDocs')}</button>`)}
${S.docs.map(docCard).join('')}${S.docs.length&&S.tender?`<button class="btn cu" data-go="ready">${t('n_ready')}</button>`:''}`};

V.ready=()=>{if(!S.tender)return need(t('noTender'),'home',t('goHome'));if(!hasDocs())return need(t('noDocs'),'docs',t('goDocs'));
 const rs=results(),o=TW.outcome(rs,complete()),rel=rs.filter(x=>x.m.s!=='info'),g=k=>rel.filter(x=>k.includes(x.m.s));
 const list=(title,a)=>a.length?`<h3 class="mt">${title} (${N(a.length)})</h3>${a.map(x=>`<div class="card req s-${x.m.s}"><div class="doc"><b>${B(x.it.r.t)}</b>${badge(x.m.s)}</div>${ev(x)}<small>${t('official')}: ${t('page')} ${N(x.it.page)}</small></div>`).join('')}`:'';
 const infos=rs.filter(x=>x.m.s==='info');
 return`<div class="head"><h1>${t('n_ready')}</h1></div>${!complete()?`<div class="warnbox">⚠ ${t('incomplete')}</div>`:''}
<div class="verdict v-${o}"><h2>${t('o_'+o)}</h2><p>${t('checked')}: ${N(rel.length)}</p><p><small>${t('disc')}</small></p></div>
${list(t('g_bad'),g(['missing','insufficient']))}${list(t('g_man'),g(['manual']))}${list(t('g_ok'),g(['verified']))}
${infos.length?`<h3 class="mt">${t('g_info')}</h3><div class="card">${infos.map(x=>`<p>${B(x.it.r.t)}: <q>${esc(x.it.clause)}</q> <small>(${t('page')} ${N(x.it.page)})</small></p>`).join('')}</div>`:''}
<div class="row"><button class="btn cu" data-go="next">${t('n_next')}</button></div>`};

V.next=()=>{if(!S.tender||!hasDocs())return need(t('noTender')+' / '+t('noDocs'),'home',t('goHome'));
 const rs=results(),ts=tasks(rs),n=daysLeft();
 const card=(id,title,x)=>`<div class="card task ${S.done[id]?'done':''}"><label class="chk"><input type="checkbox" data-done="${id}" ${S.done[id]?'checked':''}><span><b>${title}</b>${x&&(x.pri===0||(n!==null&&n<=7&&x.x.it.stage==='bid'))?` <span class="badge b-insufficient">${t('urgent')}</span>`:''}</span></label>
 ${x?`<div class="qa"><div><b>${t('tWhat')}:</b> ${ev(x.x)}</div><div><b>${t('tWhy')}:</b> ${B(x.x.it.r.why||['',''])}</div><div><b>${t('tHow')}:</b> ${B(x.x.it.r.fix||['',''])}</div><small>${t('official')}: ${x.x.it.ref?t('clauseRef')+' '+N(x.x.it.ref)+', ':''}${t('page')} ${N(x.x.it.page)}</small></div>`:''}</div>`;
 return`<div class="head"><h1>${t('tTitle')}</h1><div class="chips">${deadChip()}</div></div>${ts.length?'':`<div class="card"><p>${t('nextEmpty')}</p></div>`}
${ts.map(x=>card(x.id,taskTitle(x.x),x)).join('')}${card('final',t('finalTask'),null)}
<div class="row no-print"><button class="btn cu" id="dlr">${t('dl')}</button><button class="btn" onclick="print()">${t('print')}</button></div>`};

function reportHTML(){const rs=results(),o=TW.outcome(rs,complete()),ts=tasks(rs),dl=S.tender&&TW.deadline(S.tender.items);
 const sec=(h,b)=>`<h2>${h}</h2>${b}`;const row=x=>`<p><b>${B(x.it.r.t)}</b> – ${t('s_'+x.m.s)}<br>${ev(x)}</p>`;
 const body=sec(t('rOver'),`<p>${esc(S.tender.name)} · ${t(S.tender.src==='sample'?'src_sample':'src_upload')} · ${N(S.tender.pages)} ${t('page')}${S.profile.name?'<br>'+esc(S.profile.name):''}</p>${S.tender.unread.length?`<p>⚠ ${t('incomplete')}</p>`:''}`)+
 sec(t('rDates'),dl?`<p>${t('deadline')}: ${fmtD(dl)}</p>`:'<p>–</p>')+
 sec(t('rKey'),rs.map(x=>`<div style="border-left:4px solid #0F292E;padding:4px 10px;margin:8px 0"><b>${B(x.it.r.t)}</b> (${t('page')} ${N(x.it.page)})<br><i>${t('official')}:</i> ${esc(x.it.clause)}<br><i>${t('aiTag')}:</i> ${explain(x)}</div>`).join(''))+
 sec(t('rMatch'),rs.filter(x=>x.m.s!=='info').map(row).join(''))+
 sec(t('rGaps'),rs.filter(x=>['missing','insufficient'].includes(x.m.s)).map(row).join('')||'<p>–</p>')+
 sec(t('rMan'),rs.filter(x=>x.m.s==='manual').map(row).join('')||'<p>–</p>')+
 sec(t('rCheck'),`<ol>${ts.map(x=>`<li>${taskTitle(x.x)} <small>(${t('page')} ${N(x.x.it.page)})</small></li>`).join('')}<li>${t('finalTask')}</li></ol>`)+
 sec(t('rAssess'),`<h3>${t('o_'+o)}</h3><p>${t('disc')}</p>`)+sec(t('rRefs'),`<p>${[...new Set(rs.map(x=>x.it.page))].map(N).join(', ')}</p>`);
 return`<!DOCTYPE html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TenderWise</title><body style="font:16px/1.6 'Noto Sans Bengali',system-ui,sans-serif;max-width:800px;margin:24px auto;padding:0 16px;color:#0F292E"><h1>${t('rep')}</h1><p><small>${t('generated')}: ${fmtD(NOW())} · ${t('aiLabel')} · ${t('ruleset')}</small></p>${body}</body></html>`}

/* ---------- shell ---------- */
const NAV=[['find','🔎'],['understand','📖'],['docs','📁'],['ready','✅'],['next','📝']];
function render(){document.documentElement.lang=lang;
 $('#brand').textContent=t('brand');$('#sideNote').textContent=t('sideNote');
 $('#userbar').innerHTML=S.user?`<button class="btn sm ub" data-go="account">👤 ${esc(S.user.name)} · ${pname(S.user.plan)}</button><button class="btn sm ub" id="lo">${t('logout')}</button>`:`<button class="btn sm ub" data-go="account">👤 ${t('acctBtn')}</button>`;
 document.querySelectorAll('.lang button').forEach(b=>b.classList.toggle('on',b.dataset.l===lang));
 $('#nav').innerHTML=NAV.map(n=>`<button data-go="${n[0]}" class="${S.view===n[0]?'on':''}" aria-label="${t('n_'+n[0])}">${t('n_'+n[0])}</button>`).join('');
 $('#crumb').textContent=t('n_'+S.view);
 document.querySelectorAll('.lang button').forEach(b=>b.classList.toggle('on',b.dataset.l===lang));
 const dm=$('#demo');const smp=(S.tender&&S.tender.src==='sample')||S.docs.some(d=>/^Sample/.test(d.name));dm.hidden=!smp;dm.textContent=lang==='bn'?'নমুনা তথ্য (কাল্পনিক) ব্যবহার হচ্ছে। বিশ্লেষণ আসল ইঞ্জিনে চলছে, কিন্তু তথ্য সরকারি নয়।':'Sample (fictional) data in use. The analysis runs on the real engine, but the data is not official.';
 $('#view').innerHTML=S.busy&&S.view!=='home'?V.home():V[S.view]();bind()}
function go(v){S.view=v;render();window.scrollTo(0,0)}
function pick(id,files,rep){if(!files.length)return;id==='tdrop'?loadTender(files[0]):addDocs([...files],rep)}
function bind(){const q=s=>document.querySelectorAll(s);
 q('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 q('[data-sample]').forEach(b=>b.onclick=()=>setTender(SAMPLES.tender,'Sample tender (fictional)','sample'));
 q('[data-sdocs]').forEach(b=>b.onclick=()=>{S.docs=S.docs.filter(d=>!/^Sample/.test(d.name)).concat(SAMPLES.docs.map(d=>({...d,added:NOW().toISOString()})));saveDocs();render()});
 q('[data-rm]').forEach(b=>b.onclick=()=>{S.docs.splice(+b.dataset.rm,1);saveDocs();render()});
 const chooser=(multi,cb)=>{const i=document.createElement('input');i.type='file';i.multiple=multi;i.accept='.pdf,.txt,application/pdf,text/plain';i.onchange=()=>cb(i.files);i.click()};
 q('[data-pick]').forEach(b=>b.onclick=()=>chooser(b.dataset.pick==='ddrop',f=>pick(b.dataset.pick,f)));
 q('[data-rep]').forEach(b=>b.onclick=()=>chooser(false,f=>pick('ddrop',f,+b.dataset.rep)));
 ['tdrop','ddrop'].forEach(id=>{const z=$('#'+id);if(!z)return;['dragenter','dragover'].forEach(e=>z.addEventListener(e,x=>{x.preventDefault();z.classList.add('over')}));['dragleave','drop'].forEach(e=>z.addEventListener(e,x=>{x.preventDefault();z.classList.remove('over');if(e==='drop')pick(id,x.dataTransfer.files)}))});
 q('details.req').forEach(d=>d.addEventListener('toggle',()=>{S.open[d.dataset.id]=d.open}));
 q('[data-ask]').forEach(b=>b.onclick=()=>{const id=b.dataset.ask;S.open[id]=true;S.qa[id]=S.qa[id]===undefined?0:undefined;render()});
 q('[data-q]').forEach(b=>b.onclick=()=>{const[id,i]=b.dataset.q.split(':');S.qa[id]=+i;S.open[id]=true;render()});
 q('[data-done]').forEach(c=>c.onchange=()=>{S.done[c.dataset.done]=c.checked;save(UKey('done-'+S.tender.sig),S.done);render()});
 [['pn','name'],['pa','addr'],['pt','type']].forEach(([id,k])=>{const e=$('#'+id);if(e)e.onchange=()=>{S.profile[k]=e.value;saveProfile();toast(t('pSaved'))}});
 q('[data-auth]').forEach(b=>b.onclick=doAuth);['au_email','au_pw','au_pw2','au_name'].forEach(i=>{const e=$('#'+i);if(e)e.onkeydown=ev=>{if(ev.key==='Enter')doAuth()}});
 q('[data-mode]').forEach(b=>b.onclick=()=>{S.authMode=b.dataset.mode;S.authErr='';render()});
 ['lo','lo2'].forEach(i=>{const e=$('#'+i);if(e)e.onclick=()=>logout('loggedOut')});
 q('[data-plan]').forEach(b=>b.onclick=()=>{S.planPick=b.dataset.plan;render()});
 q('[data-planok]').forEach(b=>b.onclick=()=>{ACC.setPlan(S.user,S.planPick);S.planPick=null;S.notice='';render();toast(t('planChanged'))});
 q('[data-plancancel]').forEach(b=>b.onclick=()=>{S.planPick=null;render()});
 q('[data-chpw]').forEach(b=>b.onclick=doChPw);
 q('[data-del]').forEach(b=>b.onclick=()=>{S.confirmDel=true;render()});q('[data-delno]').forEach(b=>b.onclick=()=>{S.confirmDel=false;render()});
 q('[data-delyes]').forEach(b=>b.onclick=()=>{ACC.deleteAccount(S.user.email);logout('deleted')});
 const d=$('#dlr');if(d)d.onclick=()=>{if(S.user&&!ACC.planOf(S.user).rep){toast(t('repLock'));return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([reportHTML()],{type:'text/html'}));a.download='tenderwise-report-'+lang+'.html';a.click()}}
document.querySelectorAll('.lang button').forEach(b=>b.onclick=()=>{lang=b.dataset.l;save('tw-lang',lang);render()});
$('.brand').onclick=()=>go('home');
loadGuest();
render();
