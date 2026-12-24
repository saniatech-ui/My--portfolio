const $=id=>document.getElementById(id);let projects=[];
async function api(path,opt={}){const r=await fetch('/api/fullstack'+path,{headers:{'Content-Type':'application/json'},...opt});const d=await r.json();if(!r.ok)throw new Error(d.error||'Error');return d}
async function load(){const d=await api('/api/projects');projects=d.projects;
 $('projects').innerHTML=projects.map(p=>`<article class="project"><b>${p.module}</b><h3>${p.name}</h3><p>Backend record: ${p.record}</p></article>`).join('');
 $('projectId').innerHTML=projects.map(p=>`<option value="${p.id}">${p.name}</option>`).join('');
 const me=await api('/api/auth/me');$('me').textContent=me.user?`Logged in: ${me.user.name} (${me.user.email})`:'Login karke status change/delete test karein.';
 await loadRecords();await loadStats();}
async function loadStats(){const s=await api('/api/stats');$('stats').innerHTML=[['Saved records',s.total],['Registered users',s.users],['New records',s.byStatus.new||0],['Confirmed',s.byStatus.confirmed||0]].map(x=>`<div class="card"><div class="stat">${x[1]}</div>${x[0]}</div>`).join('')}
async function loadRecords(){const d=await api('/api/records?q='+encodeURIComponent($('q').value));
 $('records').innerHTML=d.records.map(r=>`<div class="record"><span class="status">${r.status}</span><b>${r.title}</b><br><small>${projects.find(p=>p.id===r.projectId)?.name||r.projectId} • ${r.name} • ${r.phone||''}</small><p>${r.detail||''}</p>
 <button class="ghost" onclick="setStatus('${r.id}','confirmed')">Confirm</button> <button class="ghost" onclick="setStatus('${r.id}','done')">Done</button> <button class="ghost" onclick="del('${r.id}')">Delete</button></div>`).join('')||'<p>No records.</p>'}
async function createRecord(e){e.preventDefault();try{await api('/api/records',{method:'POST',body:JSON.stringify({projectId:$('projectId').value,title:$('title').value,name:$('customer').value,phone:$('phone').value,detail:$('detail').value})});$('msg').textContent='Saved in database ✓';e.target.reset();load()}catch(err){$('msg').textContent=err.message}}
async function auth(kind){try{const d=await api('/api/auth/'+kind,{method:'POST',body:JSON.stringify({name:$('name').value,email:$('email').value,password:$('password').value})});$('me').textContent='Logged in: '+d.user.name;load()}catch(e){$('me').textContent=e.message}}
async function logout(){await api('/api/auth/logout',{method:'POST'});load()}
async function setStatus(id,status){try{await api('/api/records/'+id,{method:'PATCH',body:JSON.stringify({status})});load()}catch(e){alert(e.message)}}
async function del(id){try{await api('/api/records/'+id,{method:'DELETE'});load()}catch(e){alert(e.message)}}
load();
