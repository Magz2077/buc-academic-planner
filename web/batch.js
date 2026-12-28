let batchLevel28='',filterTA='',filterGroup=''
let queue=[],selectedIDs=new Set(),lastPDF='',job=0
function asStudent(student,fn){
 const previous=s,old=assigned
 try{s=student;return fn()}finally{s=previous;assigned=old}
}
function pickGroups(focusIndex,part=0){if(!editable())return;

 function selector(i,lec){
  let entries=new Map()
  for(let o of choices[s.d][i]){
   let k=partKey(o,lec)
   if(k)entries.set(k,k.split('|')[0]+' · '+k.split('|')[1].split(',').map(t=>timesText([t])+' · '+roomLabel(roomOf(k.split('|')[0],codes[i],t))).join(' · '))
  }
  if(!entries.size)return ''
  let current=partKey(assigned[i],lec)
  return '<label>'+(lec?'Lecture':'Section and lab')+'<select data-index="'+i+'" data-part="'+(lec?0:1)+'"><option value="">Automatic</option>'+[...entries].map(([k,v])=>'<option value="'+esc(k)+'" '+(s.pins?.[i]?.[lec?0:1]===k?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select><small>Current · '+esc(entries.get(current))+'</small></label>'
 }
 modal('Choose groups','<div class=batch><p class=entrynote>Choose a preferred group for each course type. Courses marked Failed use the retake group. A manual choice below takes priority. Automatic choices can move to avoid conflicts. Section and lab stay together.</p><div class=fields><label>Semester courses<select id=semesterHome>'+semesterSelect(s)+'</select></label><label>Failed courses (retakes)<select id=repeatHome>'+retakeSelect(s.retake,s.d)+'</select></label></div>'+s.plan.map(i=>'<details open><summary>'+(isRetake(s,i)?'Retake':'Semester')+' · '+codes[i]+' · '+courses[i][1]+'</summary><div class=fields>'+(assigned[i].online?'LMS · No meeting time':selector(i,true)+selector(i,false))+'</div></details>').join('')+'<div class=bottom><output id=groupMsg role=status></output><div class=row><button onclick="resetGroups()">All automatic</button><button class="primary end" id=applyGroups onclick="checkGroups(true)">Apply groups</button></div></div></div>')
 dlg.querySelectorAll('select').forEach(el=>el.onchange=()=>checkGroups(false));dlg.scrollTop=0
 if(Number.isInteger(focusIndex)){
  const control=dlg.querySelector('select[data-index="'+focusIndex+'"][data-part="'+part+'"]')
  control?.focus();control?.scrollIntoView({block:'center'})
 }
}
function resetGroups(){dlg.querySelectorAll('select[data-index]').forEach(el=>el.value='');checkGroups(false)}
function checkGroups(save){
 let locks=Object.fromEntries(s.plan.filter(i=>assigned[i].online&&s.pins?.[i]).map(i=>[i,s.pins[i]]))
 for(let el of dlg.querySelectorAll('select[data-index]'))if(el.value)(locks[el.dataset.index]??=['',''])[el.dataset.part]=el.value
 const draft={...s,variant:null,pins:locks,home:semesterHome.value,retake:repeatHome.value}
 const result=asStudent(draft,()=>solve(draft.plan))
 if(save&&result)Object.assign(s,draft)
 for(const el of dlg.querySelectorAll('select[data-index]')){
  let key=result&&partKey(result[el.dataset.index],el.dataset.part==='0')
  let opt=key&&Array.from(el.options).find(v=>v.value===key)
  el.nextElementSibling.textContent=opt?'Preview · '+opt.textContent:'No compatible plan'
 }
 groupMsg.className=result?'entrynote':'danger'
 groupMsg.textContent=result?'All selected courses fit. Check Group details after applying to see any exceptions.':'These choices conflict. Change a group or switch one back to Automatic.'
 applyGroups.disabled=!result
 if(!result)conflict27(draft)
 if(save&&result){dlg.close();render()}
}
function validStudent(a){return a&&a.name?.trim()&&a.id?.trim()&&['CES','EEC'].includes(a.d)&&Number.isFinite(a.g)&&a.g>=0&&a.g<=4&&Number.isInteger(+a.hours)&&+a.hours>=0&&+a.hours<=300&&Number.isInteger(+a.level)&&+a.level>=1&&+a.level<=5}
async function importBatch(files,criteria){
 if(!files.length)return
 const ticket=++job,items=Array.from(files)
 modal('Reading statements','<p id=progressLine role=status></p>')
 const progress=dlg.querySelector('p'),rows=[]
 for(let [n,file] of items.entries()){
  if(!dlg.open||!progress.isConnected||ticket!==job)return
  progress.textContent='Reading '+(n+1)+' of '+items.length+' · '+file.name
  try{
   let [a,msg]=await extractStatement(file)
   let warning=msg.includes('unmatched')?msg.split('results. ').pop():''
   let checked=!warning
   if(applyDefaults(a))warning+=' Preferred group unavailable for this department. Review to choose another.'
   if(criteria){
    if(criteria.d!==a.d||criteria.level&&+criteria.level!==+a.level){checked=false;warning+=' Outside selected department or level.'}
    else if(criteria.group&&allowedHome(a,criteria.group))a.home=criteria.group
   }
   pendingPDF.set(a,file);rows.push({a,original:file,file:file.name,warning,checked})
  }catch{rows.push({file:file.name,original:file,checked:false,warning:'Unreadable or multiple student IDs. Use one text-based BUC statement per file.'})}
 }
 if(ticket===job&&progress.isConnected&&dlg.open){queue=rows;reviewBatch()}
}
function issue(r,n){
 if(!r.a)return r.warning
 if(!validStudent(r.a))return 'Missing or invalid fields. Review before saving.'
 if(data.some(b=>b.id===r.a.id))return 'ID already saved. Existing record preserved.'
 if(queue.slice(0,n).some(b=>b.checked&&b.a?.id===r.a.id))return 'Duplicate ID in batch.'
 return ''
}
function updateBatchRecord(n){
 const r=queue[n];startUpdate(r.a,r.original,data.find(a=>a.id===r.a.id),n)
}
function reviewBatch(){
 let top=dlg.scrollTop,count=0
 let rows=queue.map((r,n)=>{
  let a=r.a,problem=issue(r,n)
  if(problem)r.checked=false
  if(r.checked)count++
  return '<div class=item><input type=checkbox aria-label="Include file '+(n+1)+'" '+(r.checked?'checked ':'')+(problem?'disabled ':'')+'onchange="queue['+n+'].checked=this.checked;reviewBatch()"><div><b>'+esc(a?.name||r.file)+'</b><small>'+esc(a?[r.file,a.id,a.d,'CGPA '+(a.g??'—'),a.hours+' CH',a.f.length+' failed',warningLabel(a),a.ta,groupNames(a)].filter(Boolean).join(' · '):'')+'</small><small class=danger>'+esc(problem||r.warning)+'</small></div>'+(a&&data.some(x=>x.id===a.id)?'<button onclick="updateBatchRecord('+n+')">Update saved student</button>':'')+'<button class=smallbtn onclick="showPDF(queue['+n+'].original)">View PDF</button>'+(a?'<button onclick="entry(queue['+n+'].a,false,queue['+n+'].warning,'+n+')">Review</button>':'')+'</div>'
 }).join('')
 modal('Review statements','<div class=batch><p class=entrynote>Verify student details and results before saving. Files with unmatched results start unchecked. Only checked students will be added.</p>'+rows+'<div class="bottom row"><button onclick="batchHome()">Back</button><button class="primary end" '+(!count?'disabled':'')+' onclick="saveBatch()">Save and generate ('+count+')</button></div></div>')
 dlg.scrollTop=top
}
async function saveBatch(){
 batchLevel28='';filterTA='';filterGroup='';deviationFilter='';let picked=queue.filter((r,n)=>r.checked&&!issue(r,n)),added=picked.map(({a})=>({...a,scheduleID:activeID,hours:+a.hours,level:+a.level,request:0,pins:{}}))
 if(!added.length)return
 const skipped=queue.filter(r=>!picked.includes(r)).map(r=>[r.a?.name||r.file||'Statement',issue(r,queue.indexOf(r))||r.warning||'Unchecked'])
 const save=dlg.querySelector('button.primary')
 save.disabled=true
 try{
  if(!await progress28(added,a=>{a.modified=Date.now();a.preferences??=defaultPrefs29();a.plan=asStudent(a,best);asStudent(a,optimize)}))return
  await storePDFs(added.map((a,i)=>[a,picked[i].original]))
  if(!save.isConnected||!dlg.open){await erasePDFs(added);return}
  if(!await saveRecords([...added,...data]))throw Error()
 }catch{await erasePDFs(added).catch(()=>{});return modal('Save failed','<p>Records and PDFs could not be saved. Check your connection and browser storage.</p><button onclick="reviewBatch()">Back</button>')}
 data.unshift(...added);s=added[0];remember28();selectedIDs=new Set(added.map(a=>a.id));queue=[];render();batchResults27(added,skipped)
}
function batchHome(){
 const cache=new Map()
 const reports=data.map(a=>{
  if(batchLevel28&&+a.level!==+batchLevel28||filterTA&&a.ta!==filterTA||filterGroup&&a.home!==filterGroup&&a.retake!==filterGroup)return null
  const key=JSON.stringify([a.d,a.level,a.home,a.retake,a.f,a.plan,a.pins,a.avoidGroups,a.variant])
  if(!cache.has(key))cache.set(key,groupReport(a))
  return cache.get(key)
 })
 let list=data.map((a,i)=>!reports[i]||!matchesReport(reports[i],deviationFilter)?'':'<div class=item><input type=checkbox aria-label="Include '+esc(a.name)+'" data-student="'+i+'" '+(selectedIDs.has(a.id)?'checked':'')+' onchange="selectBatch()"><div><b>'+esc(a.name)+'</b><small>'+esc([a.id,warningLabel(a),a.ta,groupNames(a)].filter(Boolean).join(' · '))+' · '+a.d+' · '+(a.plan?.length?a.plan.length+' courses · '+sum(a.plan)+' CH':a.plan?'No courses selected':'Plan pending')+(Object.keys(a.pins||{}).length?' · Manual groups':'')+'</small>'+reportHTML(reports[i])+'</div>'+statementButton(a,i)+'<button class=smallbtn onclick="choose('+i+')">Open plan</button></div>').join('')
 modal('Batch plans','<div class=batch><div class=row><button onclick="uploadSettings(true)">Upload defaults</button><span class=muted>'+esc([uploadPrefs.ta,groupNames(uploadPrefs)].filter(Boolean).join(' · ')||'No defaults set')+'</span></div><label>Level<select id=batchLevel onchange="batchLevel28=this.value;batchHome()">'+levels28(batchLevel28)+'</select></label><label>Upload statements<input type=file multiple accept=".pdf,application/pdf" onchange="importBatch(this.files)"></label><p class=entrynote>Choose one PDF per student. Original PDFs stay in this browser when you save records.</p>'+(queue.length?'<button onclick="reviewBatch()">Resume statement review</button>':'')+'<div class=fields><label>Filter by advisor<select onchange="filterTA=this.value;batchHome()"><option value="">All advisors</option>'+[...new Set(data.map(a=>a.ta).filter(Boolean))].map(v=>'<option '+(v===filterTA?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label><label>Filter by group<select onchange="filterGroup=this.value;batchHome()">'+homeSelect(filterGroup).replace('No preference','All groups')+'</select></label></div>'+reportFilter(reports.filter(Boolean))+'<div class="row foot"><button class=plain onclick="selectBatch(true)">Select all visible</button><button class=plain onclick="selectBatch(false)">Clear</button><button id=useSaved onclick="previewDefaults()">Apply saved defaults</button><b class=end id=selCount></b></div>'+(list||'<p>No students match these filters.</p>')+'<div class=bottom><output id=batchMsg role=status></output><div class=row><button class=danger id=deleteChosen onclick="confirmRemoval(chosen(),true)">Delete selected</button><button id=prefButton onclick="groupPreferences()">Group preference</button><select id=batchMode25 aria-label="Planning mode"><option value="">Keep individual modes</option>'+Object.entries(modes25).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select><button id=regenerate onclick="regenerateBatch()">Generate plans</button><button onclick="quickReview29(chosen())">Quick review</button><button onclick="batchResults27(chosen())">Review results</button><button onclick="bulkReview()">Finalize selected</button><button onclick="exportPacks(chosen(),false,this)">Timetables ZIP</button><button onclick="exportPacks(chosen(),true,this)">Packages ZIP</button><button onclick="packet29(chosen(),this)">Combined packet</button><button id=combine class="primary end" onclick="exportSetup()">Forms PDF</button></div></div></div>')
 selectBatch();dlg.scrollTop=0
}
function chosen(){return data.filter(a=>selectedIDs.has(a.id))}
function selectBatch(all){
 selectedIDs.clear()
 for(let el of dlg.querySelectorAll('[data-student]')){
  if(typeof all==='boolean')el.checked=all
  if(el.checked)selectedIDs.add(data[el.dataset.student].id)
 }
 let n=selectedIDs.size,empty=chosen().filter(a=>!a.plan?.length)
 selCount.textContent=n+' of '+dlg.querySelectorAll('[data-student]').length+' selected';useSaved.disabled=deleteChosen.disabled=prefButton.disabled=!n
 regenerate.disabled=!n;combine.disabled=!n||!!empty.length
 batchMsg.textContent=empty.length?'Generate or edit '+empty.length+' empty or pending plans, or uncheck them before exporting.':''
}
function groupPreferences(){
 let students=chosen(),first=students[0],dep=students.every(a=>a.d===first.d)?first.d:''
 function optionsFor(field){
  const same=students.every(a=>a[field]===first[field])
  const opts=field==='home'?(students.every(a=>cohort(a)===cohort(first))?semesterSelect(first):'<option value="keep">Mixed years · Keep current groups</option>'):retakeSelect(first.retake,dep)
  return same?opts:'<option value="keep" selected>Keep individual preferences</option>'+opts.replace(' selected','')
 }
 modal('Preferred groups for draft plans','<div class=batch><p class=entrynote>Applies to '+students.length+' students. The planner keeps their selected courses and manual choices, then uses the corresponding preference for each course. This only changes draft timetables.</p><div class=fields><label>Semester courses<select id=taHome>'+optionsFor('home')+'</select></label><label>Failed courses (retakes)<select id=batchRetake>'+optionsFor('retake')+'</select></label></div><output id=taError class=danger></output><div class=row><button onclick="batchHome()">Back</button><button class="primary end" onclick="applyPreference()">Save preference</button></div></div>')
}
function applyPreference(){if(chosen().some(a=>!editable(a)))return;
 let home=taHome.value,retake=batchRetake.value
 if(home&&home!=='keep'&&chosen().some(a=>!allowedHome(a,home))){taError.textContent='Select students in the same year and department.';return}
 if([home,retake].some(g=>g&&g!=='keep'&&!g.startsWith('Freshmen')&&chosen().some(a=>!g.includes(a.d)))){taError.textContent='Select students from the same department for this group.';return}
 for(let a of chosen()){if(home!=='keep')a.home=home;if(retake!=='keep')a.retake=retake}
 filterTA='';filterGroup='';deviationFilter='';render();batchHome()
}
async function regenerateBatch(){if(chosen().some(a=>!editable(a)))return;
 if(chosen().some(a=>a.plan?.length)&&!confirm('Replace selected course plans? Manually fixed groups will be kept.'))return
 const skipped=[],changes=[],list=chosen(),mode=batchMode25.value
 if(!await progress28(list,a=>{
  const draft={...a,mode:mode||a.mode,variant:null,preferences:a.preferences||defaultPrefs29()}
  const plan=asStudent(draft,best)
  if(!plan.length){skipped.push(a.id);return}
  draft.plan=plan
  asStudent(draft,optimize)
  changes.push([a,draft])
 }))return
 for(const [a,draft] of changes)Object.assign(a,draft)
 render();batchResults27(list,[],skipped)
 if(skipped.length)alert('Existing plans kept for '+skipped.join(', ')+'. Check course locks, excluded groups and workload.')
}
function exportSetup(){
 let list=chosen()
 const blocked=list.filter(a=>checks27(a).block)
 if(blocked.length)return alert('Review before exporting · '+blocked.map(a=>a.id+' · '+checks27(a).block).join('\n'))
 modal('Combined advising PDF','<div class=batch><p>'+list.length+' students · '+list.reduce((n,a)=>n+Math.ceil(a.plan.length/7),0)+' pages · Letter landscape</p><div class=fields><label>Advisor override<input placeholder="Use saved advisor names" id=batchAdvisor maxlength=70 value=""></label><label>Date<input id=batchDate type=date value="'+esc(formFields.date)+'"></label></div><p class=entrynote>Each student starts on a new page. Check semester CGPAs before printing. Warnings are blank if history is missing.</p><div class=row><button onclick="batchHome()">Back</button><button class="primary end" id=makePDF onclick="downloadBatch()">Create PDF</button></div><output id=pdfProgress role=status></output></div>')
}
async function makeDocument(list,fields,progress,canvas,template){
 let doc=await PDFLib.PDFDocument.create()
 for(let [n,a] of list.entries()){
  progress(n,a)
  for(let p=0;p*7<a.plan.length;p++){
   asStudent(a,()=>{
    assigned=solve(a.plan)
    if(!assigned||validatePlan(a))throw Error('Review plan for '+a.id)
    drawSheet(canvas,template,p,{...fields,advisor:fields.advisor||a.ta||account.name})
   })
   let jpeg=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Could not render page')),'image/jpeg',.94))
   let img=await doc.embedJpg(await jpeg.arrayBuffer())
   doc.addPage([792,612]).drawImage(img,{x:0,y:0,width:792,height:612})
   await img.embed()
  }
 }
 canvas.width=1
 return doc.save()
}
async function downloadBatch(){
 const status=pdfProgress,btn=makePDF,list=chosen(),fields={advisor:batchAdvisor.value,date:batchDate.value}
 btn.disabled=true
 try{
  await blankForm.decode()
  let bytes=await makeDocument(list,fields,(n,a)=>{
   if(!status.isConnected||!dlg.open)throw Error('Cancelled')
   status.textContent='Preparing '+(n+1)+' of '+list.length+' · '+a.name
  },document.createElement('canvas'),blankForm)
  if(!status.isConnected||!dlg.open)return
  if(lastPDF)URL.revokeObjectURL(lastPDF)
  lastPDF=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
  status.innerHTML='<div class="row foot"><a id=getPDF download="BUC-Advising-S'+currentCalendar.semester+'-'+currentCalendar.year+'.pdf"  href="'+lastPDF+'">Download PDF</a><a target="_blank" rel="noopener" href="'+lastPDF+'">Open PDF to print</a></div>'
  status.querySelector('a').click()
 }catch(e){status.textContent='PDF stopped. '+e.message}
 finally{btn.disabled=false}
}

const uploadPrefs=JSON.parse(localStorage.getItem('bucUploadPrefs:'+account.user)||'null')||{ta:account.name}
function applyDefaults(a){
 a.ta=uploadPrefs.ta||account.name
 const group=uploadPrefs.home
 a.home=allowedHome(a,group)?group:''
 const r=uploadPrefs.retake
 a.retake=r&&homePages.includes(r)&&(r.startsWith('Freshmen')||a.d&&r.includes(a.d))?r:''
 return !!((group&&!a.home)||(r&&!a.retake))
}
function uploadSettings(batch=false){
 modal('Upload defaults','<form class=batch id=prefsForm><p>Use these settings for every new PDF in this browser. For existing students, select them in Batch plans and choose Apply saved defaults. Pending uploads stay unchanged.</p><div class=fields><label>Advisor name<input name=advisor maxlength=80 value="'+esc(uploadPrefs.ta||'')+'"></label><label>Semester courses<select name=preferred>'+homeSelect(uploadPrefs.home)+'</select></label><label>Failed courses (retakes)<select name=retake>'+retakeSelect(uploadPrefs.retake)+'</select></label></div><p class=entrynote>Semester groups apply only to students in the matching year and department. Retake groups can come from other years. You can edit individual records before saving.</p><output class=danger></output><div class=row><button type=button onclick="'+(batch?'batchHome()':'dlg.close()')+'">Cancel</button><button class="primary end">Save defaults</button></div></form>')
 const form=dlg.querySelector('#prefsForm')
 form.onsubmit=e=>{
  e.preventDefault()
  const prefs={ta:form.elements.advisor.value.trim(),home:form.elements.preferred.value,retake:form.elements.retake.value}
  try{localStorage.setItem('bucUploadPrefs:'+account.user,JSON.stringify(prefs))}catch{form.querySelector('output').textContent='Unable to save in this browser.';return}
  Object.assign(uploadPrefs,prefs)
  if(batch)batchHome();else dlg.close()
 }
}
function confirmRemoval(records,batch){
 if(!records.length)return
 const label=records.length===1?'1 student':records.length+' students'
 modal('Delete '+label+'?','<div class=batch><p>Move these records and attached PDFs to the recycle bin. Restore them from Dashboard. University records and downloaded files stay unchanged.</p>'+records.map(a=>'<div class=item><div><b>'+esc(a.name)+'</b><small>'+esc(a.id)+'</small></div></div>').join('')+'<div class=bottom><output class=danger></output><div class=row><button onclick="'+(batch?'batchHome()':'edit()')+'">Cancel</button><button class="danger end" id=confirmDelete>Delete '+label+'</button></div></div></div>')
 dlg.scrollTop=0
 dlg.querySelector('#confirmDelete').onclick=async e=>{
  const ids=new Set(records.map(a=>a.id)),remaining=data.filter(a=>!ids.has(a.id))
  try{
   e.currentTarget.disabled=true
   const old=trash25
   trash25=[...records.map(record=>({record,at:Date.now()})),...trash25]
   if(!await saveRecords(remaining)){trash25=old;throw Error()}
  }catch{dlg.querySelector('output').textContent='Could not save changes. No records deleted.';return}
  for(const id of ids)priorPlans.delete(JSON.stringify([activeID,id]))
  data=remaining
  if(!data.includes(s)){s=data[0];assigned={}}
  queue=queue.filter(r=>!ids.has(r.a?.id))
  selectedIDs.clear();filterGroup=filterTA=deviationFilter=''
  if(lastPDF){URL.revokeObjectURL(lastPDF);lastPDF=''}
  paper.replaceChildren()
  dlg.close();render()
  if(batch)batchHome()
 }
}

function previewDefaults(){if(chosen().some(a=>!editable(a)))return;
 const targets=chosen()
 if(!targets.length)return
 if(!uploadPrefs.ta&&!uploadPrefs.home&&!uploadPrefs.retake)return uploadSettings(true)
 const updates=new Map()
 let skipped=0
 for(const a of targets){
  const prefs={d:a.d,level:a.level}
  if(applyDefaults(prefs))skipped++
  const patch={}
  if(uploadPrefs.ta&&prefs.ta!==a.ta)patch.ta=prefs.ta
  if(prefs.retake&&prefs.retake!==a.retake)patch.retake=prefs.retake
  if(prefs.home&&prefs.home!==a.home)patch.home=prefs.home
  if(Object.keys(patch).length)updates.set(a,patch)
 }
 const rows=targets.map(a=>{
  const patch=updates.get(a)
  const changes=[]
  if(patch?.ta)changes.push('Advisor '+(a.ta||'—')+' → '+patch.ta)
  if(patch?.retake)changes.push("Retakes "+(a.retake||"Semester preference")+" → "+patch.retake)
  if(patch?.home)changes.push('Group '+(a.home||'—')+' → '+patch.home)
  if(applyDefaults({d:a.d,level:a.level}))changes.push('Group unchanged (different year or department)')
  return '<div class=item><div><b>'+esc(a.name)+' · '+esc(a.id)+'</b><small>'+esc(changes.join(' · ')||'Already matches')+'</small></div></div>'
 }).join('')
 modal('Apply saved defaults','<div class=batch><p>'+targets.length+' selected · '+updates.size+' to update</p><p class=entrynote>Blank defaults leave existing values unchanged. Courses and manual group choices stay in place. Automatic groups may change.'+(skipped?' The preferred group is unavailable for '+skipped+' of the selected students.':'')+'</p>'+rows+'<div class=bottom><output role=alert class=danger></output><div class=row><button onclick="batchHome()">Back</button><button onclick="uploadSettings(true)">Edit defaults</button>'+(updates.size?'<button class="primary end" id=saveExisting>Apply changes ('+updates.size+')</button>':'')+'</div></div></div>')
 dlg.scrollTop=0
 if(!updates.size)return
 dlg.querySelector('#saveExisting').onclick=async ()=>{
  const next=data.map(a=>updates.has(a)?{...a,...updates.get(a)}:a)
  try{if(!await saveRecords(next))throw Error()}catch{dlg.querySelector('output').textContent='Could not save changes. No records updated.';return}
  for(const [a,patch] of updates)Object.assign(a,patch)
  filterTA=filterGroup=''
  render();batchHome()
  batchMsg.textContent='Updated '+updates.size+' of '+targets.length+' selected. '+batchMsg.textContent
 }
}

let deviationFilter=''
function groupReport(a,solution){
 const rows=[]
 if(!a.plan?.length||!a.plan.some(i=>preferredFor(a,i)))return {rows,status:a.plan?.length?'No preferred group':'No planned courses'}
 const actual=solution||asStudent(a,()=>solve(a.plan))
 if(!actual)return {rows,status:'No feasible timetable · Review manual choices'}
 for(const i of a.plan){
  const target=preferredFor(a,i)
  if(!target)continue
  const o=actual[i],home=choices[a.d][i].find(v=>v.page===target&&!v.split)
  if(isRetake(a,i)&&!a.retake&&!home)continue
  if(o.online||o.page===target||o.page==='Common Courses')continue
  const item={i,target,parts:[],conflict:false,manual:false,unavailable:false}
  for(const lecture of [true,false]){
   const match=t=>t.endsWith('L')===lecture
   const current=o.times.filter(match)
   if(!current.length||origin(o,current[0]).page===target)continue
   const preferred=home?.times.filter(match)||[]
   const notes=[]
   if(a.pins?.[i]?.[lecture?0:1]){
    item.manual=true
    notes.push('Manually selected')
   }
   if(!preferred.length){
    item.unavailable=true
    notes.push('No verified offering in '+target)
   }
   for(const t of preferred){
    const slot=mask([t])
    for(const j of a.plan){
     if(!(slot&actual[j].mask))continue
     for(const u of actual[j].times){
      if(j===i&&match(u)||!(slot&mask([u])))continue
      item.conflict=true
      notes.push(timesText([t])+' in '+target+' overlaps '+codes[j]+' · '+courses[j][1]+' · '+timesText([u])+' ('+origin(actual[j],u).page+')')
     }
    }
   }
   if(!notes.length)notes.push('Linked group choice · No direct time overlap')
   item.parts.push({page:origin(o,current[0]).page,times:timesText(current),notes})
  }
  if(item.parts.length)rows.push(item)
 }
 return {rows,status:rows.length?'':'No deviations from set preferences'}
}
function reasonsHTML(row){
 return '<small>Preferred group · '+esc(row.target)+'</small>'+row.parts.map(p=>'<div class=reasonBox><b>'+esc(p.page)+'</b> · '+esc(p.times)+p.notes.map(n=>'<div>'+esc(n)+'</div>').join('')+'</div>').join('')
}
function reportHTML(report){
 if(!report.rows.length)return '<small>'+esc(report.status)+'</small>'
 const n=report.rows.length,k=report.rows.filter(r=>r.conflict).length
 return '<details class=outside'+(deviationFilter?' open':'')+'><summary>'+n+(n===1?' course':' courses')+' outside preferred group'+(k?' · '+k+' with preferred-time conflicts':'')+'</summary>'+report.rows.map(r=>'<div><b>'+esc(codes[r.i]+' · '+courses[r.i][1])+'</b>'+reasonsHTML(r)+'</div>').join('')+'</details>'
}
function matchesReport(report,key){
 return !key||report.rows.some(r=>key==='outside'||r[key])
}
function reportFilter(reports){
 return '<label>Preferred group check<select onchange="deviationFilter=this.value;batchHome()">'+[['','All students'],['outside','Outside preferred group'],['conflict','Time conflicts'],['manual','Manual choices outside group'],['unavailable','Unavailable in preferred group']].map(([key,label])=>'<option value="'+key+'" '+(deviationFilter===key?'selected':'')+'>'+label+' ('+reports.filter(r=>matchesReport(r,key)).length+')</option>').join('')+'</select></label><small>Time conflicts show what would overlap in the preferred group. Expand a student’s details to see the alternative meetings.</small>'
}
