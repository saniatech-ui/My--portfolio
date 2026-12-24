const C=window.APP_CONFIG;let items=[],sel=null,user=null;
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>C.currency+' '+Number(n).toLocaleString();
async function api(path,opt={}){const r=await fetch('/api/apps'+path,{headers:{'Content-Type':'application/json'},...opt});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Something went wrong');return d;}
function show(id,html,err){const e=$(id);e.innerHTML=html;e.className='msg'+(err?' err':'');e.style.display='block';}
async function load(){
  const d=await api('/catalog/'+C.id);items=d.items;
  $('items').innerHTML=items.map(i=>`<div class="card"><div class="cat">${esc(i.cat)}</div><h3>${esc(i.name)}</h3><p>${esc(i.meta)}</p><div class="price">${money(i.price)}</div><p><button data-id="${i.id}" class="pick">Choose this</button></p></div>`).join('');
  document.querySelectorAll('.pick').forEach(b=>b.onclick=()=>{sel=items.find(i=>i.id===b.dataset.id);document.querySelectorAll('.pick').forEach(x=>x.classList.toggle('sel',x===b));$('chosen').textContent='Selected: '+sel.name+' — '+money(sel.price);document.getElementById('book').scrollIntoView({behavior:'smooth'});});
  if(d.slot){$('slotFields').style.display='block';$('time').innerHTML=d.times.map(t=>`<option>${t}</option>`).join('');const dt=new Date();dt.setDate(dt.getDate()+1);$('date').value=dt.toISOString().slice(0,10);$('date').min=new Date().toISOString().slice(0,10);}
  const me=await api('/auth/me');user=me.user;renderAuth();stats();
}
async function stats(){try{const s=await api('/stats?project='+C.id);$('stats').innerHTML=`<div class="stat"><b>${s.total}</b>Total records saved</div><div class="stat"><b>${s.byStatus.new||0}</b>New</div><div class="stat"><b>${s.byStatus.confirmed||0}</b>Confirmed</div><div class="stat"><b>${money(s.value)}</b>Confirmed value</div>`;}catch{}}
$('submitBtn').onclick=async()=>{
  try{
    if(!sel)throw new Error('Please choose an option above first.');
    const body={projectId:C.id,itemId:sel.id,name:$('name').value,phone:$('phone').value,date:$('date')?.value,time:$('time')?.value,amount:$('amount').value,detail:$('detail').value};
    const d=await api('/records',{method:'POST',body:JSON.stringify(body)});
    show('result',`<b>Saved in the system ✓ Code: ${esc(d.record.code)}</b><br>${esc(d.record.title)} for ${esc(d.record.name)}${d.record.date?` on ${esc(d.record.date)} at ${esc(d.record.time)}`:''}.<br><b>${esc(d.record.insight.label)}:</b> ${esc(d.record.insight.text)}<br><span class="note">Now log in as admin below to see, confirm or delete this record.</span>`);
    stats();if(user)records();
  }catch(e){show('result',esc(e.message),1);}
};
function renderAuth(){
  $('authArea').innerHTML=user?`<p>Logged in as <b>${esc(user.name)}</b> (${esc(user.email)})</p><button class="ghost" id="logout">Log out</button>`
  :`<label>Your name (register only)</label><input id="aname" placeholder="Admin name"><label>Email</label><input id="aemail" type="email" placeholder="you@example.com"><label>Password</label><input id="apass" type="password" placeholder="6+ characters"><div class="row"><button id="login">Log in</button><button class="ghost" id="register">Register</button></div>`;
  if(user){$('logout').onclick=async()=>{await api('/auth/logout',{method:'POST'});user=null;renderAuth();$('records').innerHTML='<p class="note">Log in to view records.</p>';};records();}
  else{
    const go=async(path)=>{try{const d=await api(path,{method:'POST',body:JSON.stringify({name:$('aname').value,email:$('aemail').value,password:$('apass').value})});user=d.user;renderAuth();}catch(e){show('result',esc(e.message),1);}};
    $('login').onclick=()=>go('/auth/login');$('register').onclick=()=>go('/auth/register');
  }
}
async function records(){
  try{
    const q=encodeURIComponent($('search').value||''),st=$('statusFilter').value;
    const d=await api(`/records?project=${C.id}&q=${q}&status=${st}`);
    $('records').innerHTML=d.records.length?`<table><tr><th>Code</th><th>Record</th><th>Customer</th><th>Status</th><th>Actions</th></tr>${d.records.map(r=>`<tr><td>${esc(r.code)}</td><td><b>${esc(r.title)}</b><br>${money(r.price)}${r.date?`<br>${esc(r.date)} ${esc(r.time)}`:''}<br><span class="note">${esc(r.insight?.text||'')}</span></td><td>${esc(r.name)}<br>${esc(r.phone)}</td><td>${esc(r.status)}</td><td><button class="ghost act" data-id="${r.id}" data-s="confirmed">Confirm</button> <button class="ghost act" data-id="${r.id}" data-s="done">Done</button> <button class="ghost del" data-id="${r.id}">Delete</button></td></tr>`).join('')}</table>`:'<p class="note">No records yet. Submit the form above, then refresh.</p>';
    document.querySelectorAll('.act').forEach(b=>b.onclick=async()=>{await api('/records/'+b.dataset.id,{method:'PATCH',body:JSON.stringify({status:b.dataset.s})});records();stats();});
    document.querySelectorAll('.del').forEach(b=>b.onclick=async()=>{await api('/records/'+b.dataset.id,{method:'DELETE'});records();stats();});
  }catch(e){$('records').innerHTML='<p class="note">'+esc(e.message)+'</p>';}
}
$('search').oninput=()=>user&&records();$('statusFilter').onchange=()=>user&&records();
if(C.chat){
  $('chatCard').style.display='block';
  const add=(t,me)=>{const d=document.createElement('div');d.className='bubble'+(me?' me':'');d.textContent=t;$('chatbox').appendChild(d);$('chatbox').scrollTop=1e9;};
  add('Assalam o Alaikum! Ask me about prices, timings, location or booking.');
  $('sendChat').onclick=async()=>{const m=$('chatInput').value.trim();if(!m)return;add(m,1);$('chatInput').value='';try{const d=await api('/chat',{method:'POST',body:JSON.stringify({message:m})});add(d.reply);}catch(e){add(e.message);}};
}
load().catch(e=>show('result',esc(e.message),1));
