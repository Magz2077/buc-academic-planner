// Password and derived key live only in this page. All profile writes use a revision check.
const encoder=new TextEncoder(),decoder=new TextDecoder()
let vaultKey,vaultSalt,vaultID,vaultDB
const randomBytes=n=>crypto.getRandomValues(new Uint8Array(n))
async function deriveVault(password,salt){
 const material=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function sealBytes(bytes,label){
 const iv=randomBytes(12)
 const body=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(label)},vaultKey,bytes)
 return new Blob([iv,body])
}
async function openBytes(blob,label){
 const iv=await blob.slice(0,12).arrayBuffer()
 return crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:encoder.encode(label)},vaultKey,await blob.slice(12).arrayBuffer())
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
 const body=await sealBytes(encoder.encode(JSON.stringify({name,records})),'BUC profile v1')
 const next={body,salt:vaultSalt,rev:(rev??0)+1}
 await profileRow(vaultID,next,rev)
 return {rev:next.rev}
}
function localForm(mode='unlock'){
 const creating=mode==='create',restore=mode==='restore'
 gateMsg.textContent=''
 gateTitle.textContent=creating?'Create local profile':restore?'Restore encrypted backup':'Open local profile'
 gateActions.innerHTML='<form><label>'+(restore?'New local profile name':'Advisor name')+'<input name=advisor maxlength=70 required autocomplete=username></label>'+(restore?'<label>Encrypted planner backup<input type=file name=backup accept=".buc" required></label>':'')+'<label>'+(restore?'Original backup password':'Profile password')+'<input name=secret type=password required minlength=12 autocomplete='+(creating?'new-password':'current-password')+' placeholder="At least 12 characters"></label>'+(creating?'<label>Confirm password<input type=password name=repeat required autocomplete=new-password></label>':'')+'<button class=primary>'+(creating?'Create profile':restore?'Restore profile':'Unlock')+'</button></form><div class="row localLinks">'+(mode==='unlock'?'<button onclick="localForm(\'create\')">Create profile</button><button onclick="localForm(\'restore\')">Restore backup</button>':'<button onclick="localForm()">Back to unlock</button>')+'</div><small>Use a trusted browser. Clearing site data removes local profiles. Save encrypted backups regularly. Lost passwords cannot be recovered.</small><div class="ownerLink"><a href="?admin=1">Admin · Sign in with GitHub</a></div>'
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
   if(restore)for(const a of profile.records)delete a.pdfKey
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
 const row=await profileRow(vaultID)
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['BUC1',row.salt,row.body]))
 link.download='Advisor-'+new Date().toISOString().slice(0,10)+'.buc'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function localPanel(){
 modal('Local advisor profile','<p><b>'+esc(account.name)+'</b></p><p>Student records and original PDFs are encrypted in this browser. Backups include records and plans. Keep original PDFs separately and reattach them after restoring. Use your profile password to restore a backup under an unused name.</p><div class=row><button class=primary onclick="backupLocal()">Download encrypted backup</button><button onclick="leavePlanner()">Lock profile</button></div>')
}
async function sharedCalendar(){
 const res=await fetch('shared.json',{cache:'no-store'})
 if(!res.ok)throw Error('Unable to load the shared schedule. Please reload.')
 return res.json()
}
function publishFile(id){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify({terms:schoolTerms,active:id})],{type:'application/json'}))
 link.download='shared.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 modal('Publish shared schedule','<p>Only repository maintainers can publish. Upload the downloaded <b>shared.json</b> to the web folder, replacing the existing file. Commit the change to main. Reload the planner after GitHub Pages finishes deploying.</p><p>This public file includes schedules only. Never upload student files or backups to GitHub.</p><a target="_blank" rel="noopener" href="https://github.com/Magz2077/buc-academic-planner/upload/main/web">Open GitHub upload</a>')
}
