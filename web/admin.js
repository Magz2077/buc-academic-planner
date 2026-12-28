// The owner profile is independent of local advisor profiles. Only OAuth transaction
// state and a short-lived PKCE verifier cross the GitHub redirect.
const publisher=(()=>{
 const home='https://magz2077.github.io/buc-academic-planner/web/'
 const repo='Magz2077/buc-academic-planner',owner=373907323
 const endpoint='https://buc-advising-ma26.mahmoud-adel-1748.chatgpt.site/publisher'
 const file='/repos/'+repo+'/contents/web/shared.json'
 const bytes64=bytes=>btoa(Array.from(bytes,x=>String.fromCharCode(x)).join(''))
 const url64=bytes=>bytes64(bytes).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 const nonce=()=>url64(crypto.getRandomValues(new Uint8Array(32)))
 let token,sha,slug,busy=false,active,commit,permissionCheck
 async function exchange(payload){
  const res=await fetch(endpoint,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
  const result=await res.json()
  if(!res.ok)throw Error(result.error||'Unable to connect GitHub.')
  return result
 }
 async function github(path,body){
  if(!token)throw Error('Sign in with GitHub first.')
  const res=await fetch('https://api.github.com'+path,{method:body?'PUT':'GET',cache:'no-store',credentials:'omit',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined})
  if(!res.ok)throw Error(({401:'GitHub authorization expired. Reopen Admin to sign in again.',409:'The schedule changed in another tab. Reload before publishing.',422:'GitHub rejected the change. Reload to check the latest schedule.',403:'Check GitHub App access to repository contents.',404:'Install the app on buc-academic-planner, then try again.'})[res.status]||'GitHub request failed. Check your connection and retry.')
  return res.json()
 }
 function begin(action){
  const flow={state:nonce(),verifier:nonce(),action,started:Date.now()}
  sessionStorage.setItem('plannerGitHub',JSON.stringify(flow))
  return flow
 }
 function register(){
  const flow=begin('register')
  const form=document.createElement('form')
  form.method='POST'
  form.action='https://github.com/settings/apps/new?state='+flow.state
  const input=document.createElement('input')
  input.type='hidden';input.name='manifest'
  input.value=JSON.stringify({name:'BUC Planner Magz2077',url:home,redirect_url:home,callback_urls:[home],setup_url:home+'?admin=installed',public:false,hook_attributes:{url:endpoint+'/webhook',active:false},default_permissions:{contents:'write'},default_events:[],request_oauth_on_install:false})
  form.append(input);document.body.append(form);form.submit()
 }
 async function authorize(client){
  const flow=begin('authorize')
  const challenge=url64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(flow.verifier))))
  location.assign('https://github.com/login/oauth/authorize?'+new URLSearchParams({client_id:client,redirect_uri:home,state:flow.state,code_challenge:challenge,code_challenge_method:'S256',login:'Magz2077'}))
 }
 function entryScreen(){
  gateTitle.textContent='Administrator · Magz2077'
  gateMsg.textContent=''
  gate.querySelector('p').textContent='Plan your students’ courses and manage shared schedules with one GitHub sign-in.'
  gateActions.innerHTML='<div id="ownerActions"></div><p><a href="./" class="backLocal">Back to advisor profiles</a></p>'
  return gateActions.querySelector('#ownerActions')
 }
 function install(panel){
  panel.innerHTML='<p>Choose <b>Only select repositories</b> and select <b>buc-academic-planner</b>. Return here after installing.</p><a href="https://github.com/apps/'+encodeURIComponent(slug)+'/installations/new">Install GitHub App</a><p><a href="?admin=1">Continue to sign in</a></p>'
 }
 async function open(params){
  const panel=entryScreen()
  panel.textContent='Checking GitHub connection…'
  history.replaceState(null,'','?admin=1')
  try{
   if(params.has('error'))throw Error('GitHub authorization was cancelled. Try again when ready.')
   if(params.has('code')){
    const flow=JSON.parse(sessionStorage.getItem('plannerGitHub')||'null')
    sessionStorage.removeItem('plannerGitHub')
    if(!flow||flow.state!==params.get('state')||Date.now()-flow.started>3600000)throw Error('Sign-in expired. Restart in the same browser tab.')
    const result=await exchange({action:flow.action,code:params.get('code'),verifier:flow.verifier,planning:true})
    if(flow.action==='register'){slug=result.slug;return install(panel)}
    token=result.token
    const user=await github('/user')
    if(user.id!==owner)throw Error('Only Magz2077 can manage schedules.')
    const access=await github('/repos/'+repo)
    if(access.owner?.id!==owner)throw Error('Check repository ownership before continuing.')
    permissionCheck=access.permissions?.push===false?Promise.resolve(false):checkInstallation()
    let calendar
    try{
     const contents=await github(file+'?ref=main')
     if(!contents.content)throw Error('Schedule file could not be loaded.')
     calendar=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(contents.content),c=>c.charCodeAt(0))))
     sha=contents.sha
    }catch{
     sha=null;permissionCheck=Promise.resolve(false);calendar=await sharedCalendar()
    }
    active=calendar.active
    const profile=await ownerProfile(owner,result.planningKey,user.name||user.login)
    return boot({...profile,admin:true,publisher:true,calendar})
   }
   const config=await exchange({action:'config'})
   if(config.setup){
    panel.innerHTML='<p><b>One-time setup</b></p><p>First <a href="https://github.com/settings/apps" target="_blank" rel="noopener noreferrer">check your GitHub sign-in</a> in a new tab. Return here as Magz2077 and create the private app. Install it only on <b>buc-academic-planner</b>. GitHub requires Contents read and write permission to publish schedules.</p><button class="primary">Set up with GitHub</button>'
    panel.querySelector('button').onclick=register
   }else{
    slug=config.slug
    panel.innerHTML='<button class="primary">Sign in with GitHub</button><p><button class="plain">Install or review app access</button></p>'
    panel.querySelector('button').onclick=()=>authorize(config.client)
    panel.querySelector('.plain').onclick=()=>install(panel)
   }
  }catch(e){
   token=null
   panel.innerHTML='<a href="?admin=1">Return to Admin</a>'
   gateMsg.textContent=e.message
  }
 }
 async function checkInstallation(){
  try{
   const installs=await github('/user/installations?per_page=100')
   const app=installs.installations.find(i=>i.account?.id===owner&&!i.suspended_at)
   if(!app||app.permissions?.contents!=='write')return false
   if(app.repository_selection==='all')return true
   for(let page=1;page<=10;page++){
    const result=await github('/user/installations/'+app.id+'/repositories?per_page=100&page='+page)
    if(result.repositories.some(r=>r.full_name.toLowerCase()===repo.toLowerCase()))return true
    if(page*100>=result.total_count)return false
   }
  }catch{}
  return null
 }
 function renderAdmin(){
  const current=schoolTerms[active]||baseCalendar
  const versions=[[fallID,baseCalendar],...Object.entries(schoolTerms)]
  const area=document.getElementById('adminContent')
  area.innerHTML='<div class="row heading between"><div><small class=ownerCheck>GitHub · Magz2077 · Checking schedule access…</small><h1>Admin dashboard</h1></div><div class=row><button onclick="showGuide(false)">Plan students</button><button class=primary onclick="manager()">Manage schedules</button><button onclick="adminRules()">Rules & announcements</button><button onclick="electiveManager()">Electives manager</button><button onclick="mapEditor()">Edit course map</button><button onclick="advancedEditor()">Advanced eligibility</button><button onclick="capacityEditor()">Group capacities</button></div></div><article class="ownerHero"><div><small>Active semester schedule</small><h2>'+termName(current)+' · '+esc(current.name||'Original BUC timetable')+'</h2><p>'+Object.keys(current.groups).length+' groups · '+timeRows(current.groups).length+' meetings</p></div><div class=row><button onclick="editSchedule(true)">Edit a copy</button><button onclick="editSchedule(false)">New schedule</button><button onclick="directory()">Full screen</button></div></article><section id=sharedView></section><h2>Schedule versions</h2><article class="batch profile"><p>Use Manage schedules to import JSON or timetable PDFs. Saving adds a public version. Choose Make active to switch the schedule for all advisors.</p><div id=adminVersions></div><p role=status id=publishStatus></p><a href="https://github.com/'+repo+'/actions" target="_blank" rel="noopener">View GitHub Pages deployment</a></article>'
  semesterView.viewer(area.querySelector('#sharedView'),current,s?.home)
  const check=area.querySelector('.ownerCheck')
  permissionCheck.then(verified=>{
   check.classList.toggle('warn',!verified)
   check.textContent='GitHub · Magz2077 · '+(verified?'Schedule write permission verified':verified===false?'Check app installation and Contents write permission':'Unable to confirm app permissions')
   if(!verified){
    const link=document.createElement('a')
    link.href='https://github.com/settings/installations';link.target='_blank';link.rel='noopener';link.textContent=' Review access'
    check.append(link)
   }
  })
  versions.reverse().forEach(([id,c])=>{
   const row=document.createElement('div')
   row.className='item'
   row.innerHTML='<div><b>'+esc(c.name||'Original BUC timetable')+'</b><small>'+termName(c)+' · '+Object.keys(c.groups).length+' groups</small></div>'+(id===active?'<span class=tag>Active</span>':'<button>Make active</button>')
   if(id!==active)row.querySelector('button').onclick=()=>switchTerm(id)
   const preview=document.createElement('button')
   preview.textContent='Preview'
   preview.onclick=()=>semesterView.open(c,'',id===active?'Active':'Inactive')
   row.insertBefore(preview,row.lastElementChild)
   if(id!==active){const cmp=document.createElement('button');cmp.textContent='Compare';cmp.onclick=()=>compareSchedules(c);row.prepend(cmp)}
   area.querySelector('#adminVersions').append(row)
  })
  area.querySelector('.heading').insertAdjacentHTML('beforeend','<button onclick="campus29()">Campus routes</button>')
  if(commit)area.querySelector('#publishStatus').textContent='Saved to GitHub · '+commit.slice(0,7)+'. Advisors can reload once GitHub Pages finishes deploying.'
  term.textContent=termName(current)
 }
 function mount(){
  document.getElementById('ownerTab').hidden=false
  loadTermPlans()
  accountName.textContent='Admin · Magz2077'
  accountName.onclick=ownerPanel
  renderAdmin()
  showGuide(false,false,true)
 }
 async function save(terms,id,config=settings){
  if(!sha||await permissionCheck===false)throw Error('Review the GitHub App access to buc-academic-planner and sign in again before publishing.')
  if(busy)throw Error('A schedule is already being saved.')
  const bytes=new TextEncoder().encode(JSON.stringify({terms,active:id,settings:config}))
  if(bytes.length>1000000)throw Error('Shared schedules exceed the 1 MB file limit.')
  busy=true
  try{
   const result=await github(file,{sha,branch:'main',message:config!==settings?'Update public curriculum and advising settings':active===id?'Add a semester schedule':'Activate semester schedule',content:bytes64(bytes)})
   sha=result.content.sha;commit=result.commit.sha
   Object.assign(schoolTerms,terms)
   const switched=activeID!==id
   active=activeID=id
   currentCalendar=schoolTerms[id]||baseCalendar
   timetable=effectiveGroups(currentCalendar)
   if(settings!==config){settings=config;loadCurriculum();displayAnnouncement()}
   if(switched)refreshChoices()
   loadTermPlans()
   renderAdmin();showGuide(false,false,true)
  }finally{busy=false}
 }
 return {open,mount,save}
})()
