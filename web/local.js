// Password and derived key live only in this page. All profile writes use a revision check.
const encoder=new TextEncoder(),decoder=new TextDecoder()
let vaultKey,vaultSalt,vaultID,vaultDB
const randomBytes=n=>crypto.getRandomValues(new Uint8Array(n))
async function deriveVault(password,salt){
 const material=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function sealBytes(bytes,label,key=vaultKey){
 const iv=randomBytes(12)
 const body=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(label)},key,bytes)
 return new Blob([iv,body])
}
async function openBytes(blob,label,key=vaultKey){
 const iv=await blob.slice(0,12).arrayBuffer()
 return crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:encoder.encode(label)},key,await blob.slice(12).arrayBuffer())
}
async function profileDB(){
 if(vaultDB)return vaultDB
 return new Promise((ok,fail)=>{
  const req=indexedDB.open('buc-advisor-v1',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('profiles')
  req.onerror=()=>fail(req.error)
  req.onsuccess=()=>ok(vaultDB=req.result)
 })
}
async function profileRow(id,next,expected){
 const db=await profileDB()
 return new Promise((ok,fail)=>{
  const tx=db.transaction('profiles',next?'readwrite':'readonly')
  const store=tx.objectStore('profiles'),read=store.get(id)
  tx.onabort=()=>fail(tx.error||Error('Profile already exists or another tab saved changes. Reopen the profile.'))
  tx.oncomplete=()=>ok(read.result)
  read.onsuccess=()=>{
   if(!next)return
   if(read.result?.rev!==expected)return tx.abort()
   store.put(next,id)
  }
 })
}
async function saveLocal(name,records,rev){
 const body=await sealBytes(encoder.encode(JSON.stringify({name,records,trash25})),'BUC profile v1')
 const next={body,salt:vaultSalt,rev:(rev??0)+1}
 await profileRow(vaultID,next,rev)
 return {rev:next.rev}
}
function localForm(mode='unlock'){
 const creating=mode==='create',restore=mode==='restore'
 gateMsg.textContent=''
 gateTitle.textContent=creating?'Create local profile':restore?'Restore encrypted backup':'Open local profile'
 gateActions.innerHTML='<form><label>'+(restore?'New local profile name':'Advisor name')+'<input name=advisor maxlength=70 required autocomplete=username></label>'+(restore?'<label>Encrypted planner backup<input type=file name=backup accept=".buc" required></label>':'')+'<label>'+(restore?'Original backup password':'Profile password')+'<input name=secret type=password required minlength=12 autocomplete='+(creating?'new-password':'current-password')+' placeholder="At least 12 characters"></label>'+(creating?'<label>Confirm password<input type=password name=repeat required autocomplete=new-password></label>':'')+'<button class=primary>'+(creating?'Create profile':restore?'Restore profile':'Unlock')+'</button></form><div class="row localLinks">'+(mode==='unlock'?'<button onclick="localForm(\'create\')">Create profile</button><button onclick="localForm(\'restore\')">Restore backup</button>':'<button onclick="localForm()">Back to unlock</button>')+'</div><small>Use a trusted browser. Clearing site data removes local profiles. Save encrypted backups regularly. Lost passwords cannot be recovered.</small><div class="ownerLink"><a href="?admin=1">Admin · Sign in with GitHub</a><a class=scheduleLink href="?schedule=1">View semester schedule</a></div>'
 const form=gateActions.querySelector('form')
 form.onsubmit=async event=>{
  event.preventDefault()
  const f=form.elements,name=f.advisor.value.trim(),password=f.secret.value
  if(!name)return gateMsg.textContent='Enter your advisor name.'
  if(creating&&password!==f.repeat.value)return gateMsg.textContent='Passwords do not match.'
  gateActions.querySelectorAll('button').forEach(b=>b.disabled=true)
  gateMsg.textContent='Opening profile…'
  try{
   vaultID=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(name.normalize('NFKC').toLowerCase())))).join('-')
   const saved=await profileRow(vaultID)
   if((creating||restore)&&saved)throw Error('Choose a different name. A profile already exists here.')
   if(!creating&&!restore&&!saved)throw Error('No matching profile in this browser. Check the name or restore a backup.')
   let body=saved?.body
   vaultSalt=saved?.salt||randomBytes(16)
   if(restore){
    const file=f.backup.files[0]
    if(await file.slice(0,4).text()!=='BUC1')throw Error('Choose a BUC profile backup.')
    vaultSalt=new Uint8Array(await file.slice(4,20).arrayBuffer())
    body=file.slice(20)
   }
   vaultKey=await deriveVault(password,vaultSalt)
   let profile={name,records:[]}
   if(body){
    try{profile=JSON.parse(decoder.decode(await openBytes(body,'BUC profile v1')))}
    catch{throw Error('Incorrect password or damaged profile.')}
   }
   trash25=restore?[]:profile.trash25||[]
   if(restore)await restoreFiles25(profile.records,profile.files)
   const calendar=await sharedCalendar()
   if(!saved)await saveLocal(name,profile.records)
   form.reset()
   gateActions.replaceChildren();gateMsg.textContent=''
   await boot({user:vaultID,name,records:profile.records,local:true,admin:false,calendar,rev:saved?.rev||1})
  }catch(e){gateMsg.textContent=e.message;gateActions.querySelectorAll('button').forEach(b=>b.disabled=false)}
 }
}
async function backupLocal(){
 await writeQueue
 if(saveError)return alert('Resolve the save error before creating a backup.')
 try{
  const payload=await archivePayload(confirm('Include current and archived PDFs in this encrypted backup? Cancel to save records only.'))
  downloadBackup(vaultSalt,await sealBytes(payload,'BUC profile v1'))
 }catch{alert('Could not include all attachments. Check local files or choose records only.')}
}
function downloadBackup(salt,body){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['BUC1',salt,body]))
 link.download='Advisor-'+new Date().toISOString().slice(0,10)+'.buc'
 link.click()
 localStorage.setItem('lastBackup:'+account.user,String(Date.now()))
 if(!document.getElementById('overview').hidden)openDashboard()
 if(s&&studentPage==='docs')mountBackupLine()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function localPanel(){
 modal('Local advisor profile','<p><b>'+esc(account.name)+'</b></p><p>Student records and original PDFs are encrypted in this browser. Backups can include attachments, records and plans. Keep original PDFs separately if you choose a records-only backup. Use your profile password to restore a backup under an unused name.</p><div class=row><button class=primary onclick="backupLocal()">Download encrypted backup</button><button onclick="leavePlanner()">Lock profile</button></div>')
}
async function sharedCalendar(){
 const res=await fetch('shared.json',{cache:'no-store'})
 if(!res.ok)throw Error('Unable to load the shared schedule. Please reload.')
 return res.json()
}
function publishFile(id){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify({terms:schoolTerms,active:id,settings})],{type:'application/json'}))
 link.download='shared.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 modal('Publish shared schedule','<p>Only repository maintainers can publish. Upload the downloaded <b>shared.json</b> to the web folder, replacing the existing file. Commit the change to main. Reload the planner after GitHub Pages finishes deploying.</p><p>This public file includes schedules only. Never upload student files or backups to GitHub.</p><a target="_blank" rel="noopener" href="https://github.com/Magz2077/buc-academic-planner/upload/main/web">Open GitHub upload</a>')
}

// A GitHub owner can use local planning without creating a separate advisor profile.
async function ownerProfile(id,material,displayName){
 if(!material)throw Error('GitHub did not unlock planning. Please sign in again.')
 vaultID='github-'+id
 vaultKey=await crypto.subtle.importKey('raw',Uint8Array.from(atob(material),c=>c.charCodeAt(0)),'AES-GCM',false,['encrypt','decrypt'])
 const row=await profileRow(vaultID)
 vaultSalt=null
 const name=displayName||'Magz2077'
 if(!row){
  const created=await saveLocal(name,[])
  return {user:vaultID,name,local:true,records:[],rev:created.rev}
 }
 const profile=JSON.parse(decoder.decode(await openBytes(row.body,'BUC profile v1')))
 trash25=profile.trash25||[]
 return {user:vaultID,name,local:true,records:profile.records,rev:row.rev}
}
function ownerPanel(){
 modal('Admin · Magz2077','<p>Student plans and PDFs stay encrypted in this browser. Sign back in with GitHub on this device to unlock them. Only shared schedules, academic settings and announcements are published.</p><div class=row><button class=primary onclick="ownerTransfer(false)">Download encrypted backup</button><button onclick="ownerTransfer(true)">Import backup</button><button onclick="leavePlanner()">Lock planner</button></div>')
}
function ownerTransfer(importing){
 modal(importing?'Import student plans':'Back up student plans','<form><p>'+(importing?'New student IDs will be added to your admin profile. Existing IDs are skipped. Included PDF attachments will be restored.':'Choose a unique backup password. Keep this password and your original PDFs separately. You will need the password to restore these plans.')+'</p>'+(importing?'<label>Planner backup<input type=file name=backup accept=".buc" required></label>':'')+'<label>Backup password<input type=password name=passphrase required minlength=12 autocomplete=off placeholder="At least 12 characters"></label>'+(importing?'':'<label>Confirm password<input type=password name=repeat required autocomplete=off></label>')+'<output class=danger role=alert></output><div class=row><button type=button onclick="ownerPanel()">Cancel</button><button type=submit class=primary>'+(importing?'Import students':'Download backup')+'</button></div></form>')
 const form=dlg.querySelector('form')
 form.onsubmit=async e=>{
  e.preventDefault()
  const f=form.elements,button=form.querySelector('[type=submit]'),pw=f.passphrase.value
  button.disabled=true
  try{
   await writeQueue
   if(saveError)throw Error('Resolve the save error first.')
   if(importing){
    const file=f.backup.files[0]
    if(await file.slice(0,4).text()!=='BUC1')throw Error('Choose a BUC backup.')
    const key=await deriveVault(pw,new Uint8Array(await file.slice(4,20).arrayBuffer()))
    let rows,backup
    try{backup=JSON.parse(decoder.decode(await openBytes(file.slice(20),'BUC profile v1',key)));rows=backup.records}
    catch{throw Error('Incorrect password or damaged backup.')}
    if(!Array.isArray(rows)||!form.isConnected||!dlg.open)return
    const seen=new Set(data.map(a=>String(a.id))),extra=[]
    for(const a of rows){
     if(!a.id||seen.has(String(a.id)))continue
     seen.add(String(a.id));extra.push(a)
    }
    if(!extra.length)throw Error('No new student IDs in this backup.')
    if(!confirm('Import '+extra.length+' students and skip '+(rows.length-extra.length)+' existing records?'))return
    await restoreFiles25(extra,backup.files)
    if(!await saveRecords([...data,...extra]))throw Error('Unable to save imported plans.')
    data.push(...extra);s??=data[0];loadTermPlans();dlg.close();showGuide(false,true)
   }else{
    if(pw!==f.repeat.value)throw Error('Passwords do not match.')
    const salt=randomBytes(16),key=await deriveVault(pw,salt)
    const body=await sealBytes(await archivePayload(confirm('Include all available statement PDFs in this encrypted backup?')),'BUC profile v1',key)
    if(!form.isConnected||!dlg.open)return
    downloadBackup(salt,body);dlg.close()
   }
  }catch(err){form.querySelector('output').textContent=err.message}
  finally{button.disabled=false}
 }
}

// Keep removed records in the encrypted profile until explicitly purged.
let trash25=[]
function attachmentRows(records){return records.flatMap(a=>[a,...(a.statements||[])])}
async function archivePayload(include){
 const records=structuredClone(data),files={}
 for(const row of attachmentRows(records)){
  if(!row.pdfKey)continue
  if(include){
   const file=await storedStatement(row)
   const bytes=new Uint8Array(await file.arrayBuffer())
   let raw=''
   for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384))
   files[row.pdfKey]=btoa(raw)
  }else delete row.pdfKey
 }
 return encoder.encode(JSON.stringify({name:account.name,records,files}))
}
async function restoreFiles25(records,files={}){
 const entries=[]
 for(const row of attachmentRows(records)){
  const old=row.pdfKey
  delete row.pdfKey
  if(!old||!Object.hasOwn(files,old))continue
  const key=crypto.randomUUID(),bytes=Uint8Array.from(atob(files[old]),c=>c.charCodeAt(0))
  entries.push([key,await sealBytes(bytes,'PDF '+key)])
  row.pdfKey=key
 }
 if(!entries.length)return
 await new Promise((ok,fail)=>{
  const req=indexedDB.open('bucPlannerPDF:'+vaultID,1)
  req.onupgradeneeded=()=>req.result.createObjectStore('files')
  req.onerror=()=>fail(req.error)
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('files','readwrite')
   tx.oncomplete=ok;tx.onabort=()=>fail(tx.error)
   for(const [key,body] of entries)tx.objectStore('files').put(body,key)
   db.close()
  }
 })
}
