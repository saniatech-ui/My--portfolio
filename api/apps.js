// Sania Sarwar — Full-Stack Concept Demos API (all portfolio projects)
// Serverless REST API: catalog, records, server-side calculations, admin auth, stats.
// Demo data lives in /tmp + warm memory and resets on cold start (labelled on pages).
const fs = require('fs'), crypto = require('crypto');
const DB = '/tmp/fullstack-apps-db-v1.json';

const PROJECTS = {
  pulsemetrics: { name: 'PulseMetrics AI', record: 'Audit job', slot: false, items: [
    { id: 'seo-audit', name: 'Technical SEO Audit', cat: 'Audit', price: 149, meta: 'Crawl + fixes report' },
    { id: 'csv-clean', name: 'CSV Data Cleaning', cat: 'Data', price: 79, meta: 'Duplicates, formats, gaps' },
    { id: 'speed-audit', name: 'Speed & Conversion Audit', cat: 'Audit', price: 119, meta: 'Core Web Vitals + CRO' },
    { id: 'ad-audit', name: 'Ad Account Audit', cat: 'Marketing', price: 99, meta: 'Wasted spend finder' },
  ]},
  vision: { name: '2B Vision Technologies', record: 'Consultation request', slot: false, items: [
    { id: 'web-app', name: 'Custom Web Application', cat: 'Software', price: 4500, meta: 'From, per project' },
    { id: 'ai-auto', name: 'AI Automation System', cat: 'AI', price: 3000, meta: 'From, per workflow' },
    { id: 'saas-mvp', name: 'SaaS MVP Build', cat: 'Software', price: 8000, meta: 'From, 6-10 weeks' },
    { id: 'cloud', name: 'Cloud & DevOps Setup', cat: 'Cloud', price: 2000, meta: 'From, per setup' },
  ]},
  realestate: { name: 'Smart Real Estate Lahore', record: 'Viewing / enquiry', slot: false, items: [
    { id: 'dha-1kanal', name: 'DHA Phase 6 — 1 Kanal House', cat: 'House', price: 85000000, meta: '5 bed · DHA Lahore' },
    { id: 'dha-10marla', name: 'DHA Phase 8 — 10 Marla House', cat: 'House', price: 47500000, meta: '4 bed · DHA Lahore' },
    { id: 'gulberg-apt', name: 'Gulberg — Luxury Apartment', cat: 'Apartment', price: 32000000, meta: '3 bed · Gulberg' },
    { id: 'bahria-plot', name: 'Bahria Town — 10 Marla Plot', cat: 'Plot', price: 18500000, meta: 'Investor pick · Bahria' },
  ]},
  dental: { name: 'Dream Smile Dental Clinic', record: 'Appointment', slot: true, items: [
    { id: 'checkup', name: 'Checkup & Cleaning', cat: 'General', price: 3000, meta: '45 min' },
    { id: 'whitening', name: 'Laser Teeth Whitening', cat: 'Cosmetic', price: 25000, meta: '60 min' },
    { id: 'implant', name: 'Dental Implant Consult', cat: 'Implants', price: 5000, meta: 'Consult + X-ray plan' },
    { id: 'braces', name: 'Braces / Aligners Consult', cat: 'Ortho', price: 4000, meta: 'Smile assessment' },
  ]},
  techvault: { name: 'TechVault AI', record: 'Price alert / wishlist', slot: false, items: [
    { id: 'ai-writer', name: 'AI Writing Tool — Pro Plan', cat: 'AI Software', price: 29, meta: 'Per month' },
    { id: 'smart-plug', name: 'Kasa Smart Plug', cat: 'Smart Home', price: 24, meta: 'Budget pick' },
    { id: 'ai-video', name: 'AI Video Generator — Creator', cat: 'AI Software', price: 39, meta: 'Per month' },
    { id: 'mic', name: 'USB Creator Microphone', cat: 'Creator Gear', price: 59, meta: 'For faceless channels' },
  ]},
  nevermiss: { name: 'Never-Miss System', record: 'Missed-call follow-up', slot: false, items: [
    { id: 'salon', name: 'Salon Missed-Call Recovery', cat: 'Salons', price: 99, meta: 'Per month, concept' },
    { id: 'clinic', name: 'Clinic Missed-Call Recovery', cat: 'Clinics', price: 129, meta: 'Per month, concept' },
    { id: 'restaurant', name: 'Restaurant Booking Recovery', cat: 'Restaurants', price: 99, meta: 'Per month, concept' },
  ]},
  ayzal: { name: 'Ayzal Salon Chatbot', record: 'Chat booking', slot: true, items: [
    { id: 'haircut', name: 'Haircut & Styling', cat: 'Hair', price: 2000, meta: '45 min' },
    { id: 'facial', name: 'Glow Facial', cat: 'Skin', price: 5500, meta: '60 min' },
    { id: 'bridal', name: 'Bridal Package', cat: 'Bridal', price: 30000, meta: 'Full day' },
    { id: 'mehndi', name: 'Mehndi Design', cat: 'Mehndi', price: 5000, meta: 'Both hands' },
  ]},
};
const TIMES = ['10:00','11:30','13:00','14:30','16:00','17:30','19:00'];

function seed(){ return { users: [], records: [] }; }
function load(){ try{ const d=JSON.parse(fs.readFileSync(DB,'utf8')); if(d&&Array.isArray(d.records)) return d; }catch{} const d=seed(); save(d); return d; }
function save(d){ try{ fs.writeFileSync(DB, JSON.stringify(d)); }catch{} }
let db = global.__appsdb || (global.__appsdb = load());

const hash=(pw,salt=crypto.randomBytes(16).toString('hex'))=>({salt,hash:crypto.scryptSync(pw,salt,64).toString('hex')});
const pub=u=>u&&({id:u.id,name:u.name,email:u.email});
const SECRET=process.env.FULLSTACK_DEMO_SECRET||'sania-fullstack-concept-demo';
function token(u){ const p=Buffer.from(JSON.stringify({name:u.name,email:u.email,exp:Date.now()+7*864e5})).toString('base64url'); return p+'.'+crypto.createHmac('sha256',SECRET).update(p).digest('base64url'); }
function userOf(req){ const t=(req.headers.cookie||'').match(/session=([^;]+)/)?.[1]; if(!t||!t.includes('.'))return null; const [p,s]=t.split('.'); const g=crypto.createHmac('sha256',SECRET).update(p).digest('base64url'); const a=Buffer.from(s),b=Buffer.from(g); if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return null; try{const u=JSON.parse(Buffer.from(p,'base64url').toString());return u.exp>Date.now()?u:null;}catch{return null;} }
const clean=(v,n)=>String(v==null?'':v).trim().slice(0,n);
const active=r=>['new','confirmed'].includes(r.status);

function insight(pid,item,b){
  const n=Math.max(0,Number(b.amount)||0);
  if(pid==='pulsemetrics'){ const rows=n||5000; return {label:'Estimated audit result',text:`${rows.toLocaleString()} rows/pages scanned · est. ${Math.round(rows*0.07)} issues found · health score ${72+Math.round(Math.random()*20)}/100 · report in 24h`}; }
  if(pid==='vision'){ const weeks=item.id==='saas-mvp'?8:4; return {label:'Scope estimate',text:`Estimated timeline ${weeks}-${weeks+2} weeks · starting budget $${item.price.toLocaleString()} · free discovery call included`}; }
  if(pid==='realestate'){ const rent=Math.round(item.price*0.004); const yrs=n||5; const growth=Math.round(item.price*Math.pow(1.09,yrs)); return {label:'Investment model (illustrative)',text:`Est. rent Rs ${rent.toLocaleString()}/month · value in ${yrs} yrs at 9%/yr ≈ Rs ${growth.toLocaleString()} · not financial advice`}; }
  if(pid==='dental') return {label:'Visit plan',text:`${item.name} · Rs ${item.price.toLocaleString()} · reminder sent before your visit · free reschedule up to 4h before`};
  if(pid==='techvault'){ const target=n||Math.round(item.price*0.85); return {label:'Price alert set',text:`We will flag ${item.name} when it drops to $${target} (now $${item.price}) · check latest price on Amazon before buying`}; }
  if(pid==='nevermiss'){ const missed=n||20; return {label:'Recovery estimate',text:`${missed} missed calls/month × 30% recovered ≈ ${Math.round(missed*0.3)} extra bookings · concept estimate, not a guarantee`}; }
  if(pid==='ayzal') return {label:'Chat booking confirmed in system',text:`${item.name} · Rs ${item.price.toLocaleString()} · salon sees this instantly in the dashboard below`};
  return {label:'Saved',text:item.name};
}

function chatReply(msg){
  const m=String(msg||'').toLowerCase();
  const items=PROJECTS.ayzal.items;
  if(/price|rate|cost|kitna/.test(m)) return 'Our prices: '+items.map(i=>`${i.name} Rs ${i.price.toLocaleString()}`).join(' · ')+'. Want me to book one? Pick a service below.';
  if(/time|open|timing|kab/.test(m)) return 'We are open 10 AM to 8 PM, Monday to Saturday. Slots: '+TIMES.join(', ')+'.';
  if(/where|location|address|kahan/.test(m)) return 'We are in Lahore (concept demo location). Book below and we will confirm on WhatsApp.';
  if(/book|appointment/.test(m)) return 'Sure! Choose a service, day and time in the booking form below — it saves instantly to the salon dashboard.';
  if(/bridal|dulhan/.test(m)) return 'Bridal Package is Rs 30,000 including makeup, hair and setting. Book a date below to reserve.';
  return 'Assalam o Alaikum! Ask me about prices, timings, location or booking — or pick a service below to book instantly.';
}

module.exports = async (req,res)=>{
  const url=new URL(req.url,'http://x');
  const qp=url.searchParams.get('__path');
  const p=qp?'/'+qp.replace(/^\/+/,''):(url.pathname.replace(/^\/api\/apps/,'')||'/');
  let b=req.body||{}; if(typeof b==='string'){try{b=JSON.parse(b||'{}');}catch{b={};}}
  const send=(code,obj,headers={})=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store',...headers});res.end(JSON.stringify(obj));};

  if(p==='/health') return send(200,{ok:true,service:'Sania Sarwar Full-Stack Concept Demos API',projects:Object.keys(PROJECTS).length,records:db.records.length});
  if(p==='/projects') return send(200,{projects:Object.entries(PROJECTS).map(([id,v])=>({id,name:v.name,record:v.record}))});
  const cat=p.match(/^\/catalog\/(\w+)$/);
  if(cat&&PROJECTS[cat[1]]) return send(200,{project:cat[1],name:PROJECTS[cat[1]].name,items:PROJECTS[cat[1]].items,times:TIMES,slot:PROJECTS[cat[1]].slot});
  if(p==='/chat'&&req.method==='POST') return send(200,{reply:chatReply(b.message)});

  if(p==='/auth/register'&&req.method==='POST'){
    const name=clean(b.name,60),email=clean(b.email,120).toLowerCase();
    if(!name||!/^\S+@\S+\.\S+$/.test(email)||(b.password||'').length<6) return send(400,{error:'Name, a valid email and a 6+ character password are required.'});
    if(db.users.some(u=>u.email===email)) return send(409,{error:'This email is already registered. Please log in.'});
    const u={id:crypto.randomUUID(),name,email,...hash(b.password)}; db.users.push(u); save(db);
    return send(201,{user:pub(u)},{'Set-Cookie':`session=${token(u)}; HttpOnly; Path=/; SameSite=Lax; Secure`});
  }
  if(p==='/auth/login'&&req.method==='POST'){
    const u=db.users.find(x=>x.email===clean(b.email,120).toLowerCase());
    if(!u||hash(b.password||'',u.salt).hash!==u.hash) return send(401,{error:'Email or password is incorrect.'});
    return send(200,{user:pub(u)},{'Set-Cookie':`session=${token(u)}; HttpOnly; Path=/; SameSite=Lax; Secure`});
  }
  if(p==='/auth/me') return send(200,{user:pub(userOf(req))||null});
  if(p==='/auth/logout'&&req.method==='POST') return send(200,{ok:true},{'Set-Cookie':'session=; HttpOnly; Path=/; Max-Age=0; Secure'});

  if(p==='/records'&&req.method==='GET'){
    if(!userOf(req)) return send(401,{error:'Admin login required to view records.'});
    const pid=url.searchParams.get('project')||'',q=(url.searchParams.get('q')||'').toLowerCase(),status=url.searchParams.get('status')||'';
    const rows=db.records.filter(r=>(!pid||r.projectId===pid)&&(!status||r.status===status)&&(!q||JSON.stringify(r).toLowerCase().includes(q)));
    return send(200,{records:rows});
  }
  if(p==='/records'&&req.method==='POST'){
    const pid=clean(b.projectId,30),proj=PROJECTS[pid];
    if(!proj) return send(400,{error:'Unknown project.'});
    const item=proj.items.find(i=>i.id===b.itemId);
    const name=clean(b.name,80),phone=clean(b.phone,30),date=clean(b.date,10),time=clean(b.time,5);
    if(!item) return send(400,{error:'Please choose an option.'});
    if(!name) return send(400,{error:'Please enter your name.'});
    if(!/^[+0-9][0-9\s-]{9,}$/.test(phone)) return send(400,{error:'Please enter a valid phone / WhatsApp number.'});
    if(proj.slot){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!TIMES.includes(time)) return send(400,{error:'Please choose a valid date and time slot.'});
      const today=new Date(); today.setHours(0,0,0,0);
      if(new Date(date+'T'+time+':00')<today) return send(400,{error:'That date has passed. Please pick an upcoming day.'});
      if(db.records.some(r=>active(r)&&r.projectId===pid&&r.date===date&&r.time===time))
        return send(409,{error:`That slot is already booked on ${date} at ${time}. Please pick another time.`});
    }
    const r={id:crypto.randomUUID(),code:pid.slice(0,2).toUpperCase()+'-'+crypto.randomBytes(3).toString('hex').toUpperCase(),
      projectId:pid,itemId:item.id,title:item.name,price:item.price,name,phone,date:proj.slot?date:'',time:proj.slot?time:'',
      detail:clean(b.detail,500),insight:insight(pid,item,b),status:'new',createdAt:new Date().toISOString()};
    db.records.unshift(r); save(db);
    return send(201,{record:r});
  }
  const m=p.match(/^\/records\/([\w-]+)$/);
  if(m&&(req.method==='PATCH'||req.method==='DELETE')){
    if(!userOf(req)) return send(401,{error:'Admin login required.'});
    const i=db.records.findIndex(r=>r.id===m[1]);
    if(i<0) return send(404,{error:'Record not found.'});
    if(req.method==='DELETE'){db.records.splice(i,1);save(db);return send(200,{ok:true});}
    if(['new','confirmed','done','cancelled'].includes(b.status)) db.records[i].status=b.status;
    save(db); return send(200,{record:db.records[i]});
  }
  if(p==='/stats'){
    const pid=url.searchParams.get('project')||'';
    const rows=db.records.filter(r=>!pid||r.projectId===pid);
    const byStatus={}; rows.forEach(r=>{byStatus[r.status]=(byStatus[r.status]||0)+1;});
    return send(200,{total:rows.length,users:db.users.length,byStatus,value:rows.filter(r=>['confirmed','done'].includes(r.status)).reduce((s,r)=>s+(r.price||0),0)});
  }
  return send(404,{error:'API route not found.'});
};
