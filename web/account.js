let account,lastSaved='',pendingWrites=0,writeQueue=Promise.resolve(),saveError=false
async function api(action,payload,rev){
 const result=await gateway(action,payload,rev,account?.user)
 if(!result)throw Error('Session expired. Sign in again.')
 return result
}
async function boot(local){
 try{
  const params=new URLSearchParams(location.search)
  if(!local&&typeof publisher!=='undefined'&&['admin','code','installation_id','error'].some(k=>params.has(k)))return publisher.open(params)
  account=local||(params.has('schedule')?{readOnly:true,user:'schedule',name:'Schedule',records:[],calendar:await sharedCalendar()}:await gateway('session'))
  if(!account&&typeof setDemo==='function'){localForm();return}
  if(!account){gateActions.innerHTML=loginUI();return}
  if(!account.name){
   gateActions.innerHTML='<form><label>Advisor name<input name=name required maxlength=70></label><button class=primary>Create advisor profile</button></form><button class=plain onclick="signOut()">Sign out</button>'
   gateTitle.textContent=account.admin?'Set up administrator profile':'Set up advisor profile'
   gateActions.querySelector('form').onsubmit=async e=>{
    e.preventDefault()
    try{await api('register',{name:e.target.elements.name.value});location.reload()}catch(err){gateMsg.textContent=err.message}
   }
   return
  }
  lastSaved=JSON.stringify(account.records)
  await Promise.all(['groups','locations','calendar','statements','warnings','app','print','pdf-lib.min','batch','desk27','efficiency28','appointment29','review29','dashboard','academic','electives','curriculum','engine25','advisor25','records25','workflow','advising','documents','excel','adminTools','semester'].map(filename=>new Promise((ok,fail)=>{
   const script=document.createElement('script');script.async=false;script.onload=ok;script.onerror=()=>fail(Error('Reload to finish loading the planner.'));script.src=filename+'.js?v=29.0.0';document.body.append(script)
  })))
  accountName.textContent=account.admin?'Admin':'Advisor'
  accountName.title=account.name
  if(account.readOnly){
   document.body.classList.add('publicSchedule')
   const area=document.getElementById('adminContent')
   area.hidden=false
   area.innerHTML='<div class="row heading between"><h1>Semester schedule</h1><a href="./">Open planner →</a></div><section></section>'
   semesterView.viewer(area.querySelector('section'),currentCalendar,params.get('group'))
  }else if(account.publisher)publisher.mount()
  else{s=data.find(a=>a.resumeTerm===activeID)||s;loadTermPlans();if(!account.local&&typeof setDemo==="function")setDemo()}
  document.body.classList.remove('waiting')
  gate.hidden=true;displayAnnouncement()
  if(!account.readOnly)document.getElementById("replayTour").hidden=false
  if(account.local&&!account.publisher)advisorTour.start(true)
  if(account.admin&&!account.publisher&&localStorage.getItem('bucRecords2')&&!account.rev)profilePanel()
 }catch(e){gateMsg.textContent=e.message}
}
function saveRecords(list){
 const encoded=JSON.stringify(list)
 if(encoded===lastSaved&&!saveError)return writeQueue
 lastSaved=encoded;pendingWrites++
 syncState.textContent='Saving…'
 writeQueue=writeQueue.then(async()=>{
  try{
   const response=await api('records',JSON.parse(encoded),account.rev)
   account.rev=response.rev;saveError=false
   if(pendingWrites===1)syncState.textContent=account.local?'Saved on this device':'Saved to your account'
   return true
  }catch(e){saveError=true;syncState.textContent='Unsaved · '+e.message;return false}
  finally{pendingWrites--}
 })
 return writeQueue
}
window.addEventListener('beforeunload',event=>{if(pendingWrites||saveError){event.preventDefault();event.returnValue=''}})
async function publishSchedules(terms,active){
 if(account.publisher)return publisher.save(terms,active)
 if(!account.admin)throw Error('Only the administrator can change schedules.')
 const result=await api('schedule',{terms,active},account.calendarRev)
 account.calendarRev=result.rev
}
function profilePanel(){
 if(account.publisher)return ownerPanel()
 if(account.local)return localPanel()
 const legacy=account.admin&&localStorage.getItem('bucRecords2')
 modal('My account','<p><b>'+esc(account.name)+'</b> · '+(account.admin?'Administrator':'Advisor')+'</p><p>'+esc(account.email)+'</p><p>Student records and plans are private to your account. Original PDFs stay in this browser. The active schedule is shared.</p>'+(legacy?'<button onclick="importOld()">Import previous browser records</button><small>Moves the previous planner records and schedules into this account. Only schedules are shared.</small>':'')+'<p><button class=primary onclick="leavePlanner()">Sign out</button></p>')
}
async function leavePlanner(){
 await writeQueue
 if(saveError)return alert('Changes are unsaved. Resolve the save error before leaving.')
 signOut()
}
async function importOld(){
 if(!account.admin)return
 const old=JSON.parse(localStorage.getItem('bucRecords2')||'[]')
 const add=old.filter(a=>!data.some(b=>b.id===a.id))
 const terms=JSON.parse(localStorage.getItem('bucCalendars')||'{}')
 if(!confirm('Copy '+add.length+' student records into your private account and share '+Object.keys(terms).length+' saved schedules? Existing student IDs will be skipped.'))return
 try{
  if(Object.keys(terms).length)await publishSchedules({...terms,...schoolTerms},account.calendarRev?activeID:localStorage.getItem('bucActive')||activeID)
  if(!await saveRecords([...data,...add]))throw Error('Import incomplete. Previous records remain available.')
  if(add.length===old.length){localStorage.removeItem('bucRecords2');localStorage.removeItem('bucDemo1')}
  location.reload()
 }catch(e){alert(e.message)}
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
boot()
let releases
async function versionCheck(){
 try{
  const fresh=await (await fetch('version.json',{cache:'no-store'})).json()
  releases??=fresh
  versionBtn.textContent='v'+releases.version+(fresh.version===releases.version?'':' · Update available')
 }catch{}
}
async function versionInfo(){
 await versionCheck()
 modal('Planner releases','<p>Current version · '+esc(releases.version)+'</p>'+releases.history.map(([v,desc])=>'<p><b>v'+esc(v)+'</b> · '+esc(desc)+'</p>').join('')+'<button onclick="reloadPlanner()">Refresh to latest version</button>')
}
async function reloadPlanner(){await writeQueue;if(saveError)return alert('Check unsaved changes first.');location.reload()}
versionCheck()
setInterval(versionCheck,300000)
