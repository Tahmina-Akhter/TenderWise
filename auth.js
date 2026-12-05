'use strict';
/* TenderWise accounts, encryption and plans. PROTOTYPE: everything lives in this browser.
   Real security needs a server (accounts, email verification, password reset, encrypted storage, payments). */
const ACC=(()=>{
const PLANS={free:{price:0,an:2,docs:5,rep:false},std:{price:499,an:15,docs:30,rep:true},pro:{price:1499,an:Infinity,docs:Infinity,rep:true}}; // placeholder prices
const ITER=150000,enc=new TextEncoder(),dec=new TextDecoder();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const unhex=s=>Uint8Array.from(s.match(/../g)||[],h=>parseInt(h,16));
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const base=pw=>crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits','deriveKey']);
const hashPw=async(pw,salt)=>hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:unhex(salt),iterations:ITER,hash:'SHA-256'},await base(pw),256));
const dataKey=async(pw,ks)=>crypto.subtle.deriveKey({name:'PBKDF2',salt:unhex(ks),iterations:ITER,hash:'SHA-256'},await base(pw),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
async function seal(key,text){const iv=rnd(12),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(text))),o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);return b64(o)}
async function open(key,s){const u=unb64(s);return dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},key,u.subarray(12)))}
/* storage with in-memory fallback when localStorage is blocked */
const mem={};
const raw=k=>{try{return localStorage.getItem(k)}catch(e){return k in mem?mem[k]:null}};
const setRaw=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){mem[k]=v}};
const del=k=>{try{localStorage.removeItem(k)}catch(e){delete mem[k]}};
const keys=()=>{try{return Object.keys(localStorage)}catch(e){return Object.keys(mem)}};
const store={get:(k,d)=>{try{return JSON.parse(raw(k))||d}catch(e){return d}},set:(k,v)=>setRaw(k,JSON.stringify(v)),raw,setRaw,del};
const users=()=>store.get('tw-users',{});
const putUser=u=>{const a=users();a[u.email]=u;store.set('tw-users',a)};
const UK=(e,k)=>'tw-u:'+e+':'+k;
const month=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
async function signup({name,email,pw}){email=email.trim().toLowerCase();if(users()[email])throw new Error('exists');
 const salt=hex(rnd(16)),ksalt=hex(rnd(16));
 const u={name:name.trim(),email,salt,ksalt,hash:await hashPw(pw,salt),created:new Date().toISOString(),plan:'free',planSince:new Date().toISOString(),usage:{}};
 putUser(u);return{user:u,key:await dataKey(pw,ksalt)}}
async function login(email,pw){email=email.trim().toLowerCase();const u=users()[email];
 if(!u){await hashPw(pw,hex(rnd(16)));throw new Error('bad')}
 if(await hashPw(pw,u.salt)!==u.hash)throw new Error('bad');return{user:u,key:await dataKey(pw,u.ksalt)}}
async function changePassword(u,oldPw,newPw){if(await hashPw(oldPw,u.salt)!==u.hash)throw new Error('bad');
 u.salt=hex(rnd(16));u.ksalt=hex(rnd(16));u.hash=await hashPw(newPw,u.salt);putUser(u);return dataKey(newPw,u.ksalt)}
async function loadDocs(email,key){const r=raw(UK(email,'docs'));if(!r)return[];try{return JSON.parse(await open(key,r))}catch(e){return null}}
const saveDocs=async(email,key,docs)=>setRaw(UK(email,'docs'),await seal(key,JSON.stringify(docs)));
function deleteAccount(email){keys().filter(k=>k.startsWith('tw-u:'+email+':')).forEach(del);const a=users();delete a[email];store.set('tw-users',a)}
const planOf=u=>PLANS[u.plan]||PLANS.free;
const used=u=>(u.usage||{})[month()]||0;
const canAnalyse=u=>used(u)<planOf(u).an;
const canAddDocs=(u,n)=>n<=planOf(u).docs;
function record(u){u.usage=u.usage||{};u.usage[month()]=used(u)+1;putUser(u)}
function setPlan(u,id){if(!PLANS[id])return;u.plan=id;u.planSince=new Date().toISOString();putUser(u)}
return{PLANS,store,users,UK,signup,login,changePassword,loadDocs,saveDocs,deleteAccount,planOf,used,canAnalyse,canAddDocs,record,setPlan,mem}})();
if(typeof module!=='undefined')module.exports=ACC;
