const originalSchedule=schedules
const schoolTerms=account.calendar?.terms||{}
const fallID='2026-1'
let activeID=account.calendar?.active||fallID
let currentCalendar=schoolTerms[activeID]||{year:2026,semester:1,groups:originalSchedule,rooms:fallRooms}
const termName=c=>'Semester '+c.semester+' · '+c.year+'/'+(+c.year+1)
const groupPattern=/^(?:[1-4] (?:CES|EEC) [A-Z0-9(),-]{1,14}|Freshmen [A-Z]\d{1,2}|(?:Online|Common) Courses)$/
function normalizeGroup(text){
 return text.trim().toUpperCase().replace(/\s+/g,' ').replace(/^(\d) *(EEC|CES) */,'$1 $2 ').replace(/^FRESHMEN */,'Freshmen ').replace(/^ONLINE COURSES$/,'Online Courses').replace(/^COMMON COURSES$/,'Common Courses')
}
function classify(text){
 const raw=text.replace(/\s+/g,' ').trim(),u=raw.toUpperCase().replace(/_/g,' ').replace(/ (TUES|THURS)$/,'')
 let code=codes.slice().sort((a,b)=>b.length-a.length).find(k=>u.replace(/ +/g,'').includes(k.toUpperCase()))
 const aliases=[[/HUMAN RESOURCES/,'HUMx15'],[/INDUSTRIAL AND ENVIR/,'HUMx17'],[/COMM & PRESENTATION/,'HUMx13'],[/SCIENTIFIC THINKING/,'HUMx14'],[/HUMAN RIGHTS/,'HUM111'],[/INTRODUCTION TO DATA SCIENCE/,'ELC376'],[/DIFFERENTIAL EQUATION/,'BAS114'],[/LOGIC DESIGN/,'ELC151'],[/MECHANICS\s*\(?1/,'BAS031'],[/CHEMISTRY/,'BAS041'],[/DRAWING AND PROJECTION/,'BAS061'],[/ENGLISH LANGUAGE/,'HUM012'],[/PHYSICS\s*\(?1/,'BAS021'],[/MATH(?:EMATICS)?\s*\(?1/,'BAS011'],[/MATH(?:EMATICS)?\s*\(?3/,'BAS113']]
 if(!code&&!/[A-Z]{3}[X0-9]\d\d/.test(u))code=aliases.find(([re])=>re.test(u))?.[1]||courses.find(c=>u.startsWith(c[1].toUpperCase()+' '))?.[0]
 if(/SOCIETAL ISSUES/.test(u))code='Review-SI'
 if(/PROJECTS MANAGEMENT/.test(u)&&!code)code='Review-PM'
 if(/COMPUTER NETWORKS/.test(u)&&code==='ELC462'||/GRADUATION PROJECT/.test(u)&&code==='ELC492'&&/PROJECT *\(1\)/.test(u))code=''
 if(!code)code=Object.keys(review).find(k=>u.replace(/ +/g,'').includes(k))||''
 const type=/\bLAB|\bB$/.test(u)?'B':/\bTUT|\bSECTION|\bT$/.test(u)?'T':/\bLEC|\bL$/.test(u)?'L':''
 return {code:code||'',type}
}
function locationKey(group,code,t){return [group,code,t].join('|')}
function normalizeRoom(value){
 const name=typeof value==='string'?value.trim().replace(/\s+/g,' '):''
 return /^lab *x$/i.test(name)?'Lab 317':name.replace(/^(\d+) Lab$/i,'Lab $1')
}
function roomOf(group,code,t,c=currentCalendar){
 if(group==='Online Courses')return ''
 const value=c.rooms?.[locationKey(group,code,t)]
 return normalizeRoom(value)
}
function roomLabel(value){
 return normalizeRoom(value)||'Room TBA'
}
function rowRoom(r,c){
 return roomOf(r.group,r.code,''+r.day+r.start+r.len+r.type,c)
}
function roomMap(rows){
 return Object.fromEntries(rows.filter(r=>r.group!=='Online Courses'&&r.room).map(r=>[locationKey(r.group,r.code,''+r.day+r.start+r.len+r.type),normalizeRoom(r.room)]))
}
function pdfLocation(items,x,y,r,b){
 const labels=items.filter(t=>{
  const left=t.transform[4]/.75,cy=(612-t.transform[5]-t.height/3)/.75
  return left>x&&left<=x+39&&left<r&&cy>y&&cy<b&&t.height<7
 }).map(t=>t.str.trim().replace(/\s+/g,' ')).filter(v=>/^(?:(?:H|L|Lab|CP|DS|CR) *[0-9X]+|[0-9]+ Lab)$/i.test(v))
 return labels.length===1?normalizeRoom(labels[0]):''
}
async function schedulePDF(file){
 const pdf=await import('./pdf.min.mjs')
 pdf.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
 const doc=await pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise
 const rows=[]
 try{
 for(let n=1;n<=doc.numPages;n++){
  const p=await doc.getPage(n),items=(await p.getTextContent()).items.filter(i=>i.str?.trim())
  const group=items.map(i=>normalizeGroup(i.str)).find(g=>groupPattern.test(g))
  if(!group||!items.some(i=>i.str.includes('8:30'))||!items.some(i=>i.str.trim()==='Sat'))throw Error('Unsupported BUC timetable layout on page '+n)
  const ops=await p.getOperatorList(),seen=new Set(),before=rows.length
  for(let i=0;i<ops.fnArray.length;i++){
   if(ops.fnArray[i]!==pdf.OPS.constructPath)continue
   const box=ops.argsArray[i].at(-1)
   if(!box||box.length!==4)continue
   const [x,y,r,b]=box,start=Math.round((x-92)/118.45),len=Math.round((r-x)/118.45),day=Math.floor((y-151)/99.4)
   if(len<1||start<0||start+len>8||day<0||day>5||!([99.4,49.7].some(h=>Math.abs(b-y-h)<2))||Math.abs(x-92-118.45*start)>2||Math.abs(y-153.76-99.4*day)>52||Math.abs(r-x-118.45*len)>2)continue
   const key=[day,start,len,y].join('-')
   if(seen.has(key))continue
   seen.add(key)
   const text=items.filter(t=>{
    const cx=(t.transform[4]+t.width/2)/.75,cy=(612-t.transform[5]-t.height/3)/.75
    return cx>x&&cx<r&&cy>y+4&&cy<b-5&&t.height>=7&&!/^(Sat|Sun|Mon|Tues|Wed|Thurs)$/.test(t.str.trim())
   }).map(t=>t.str).join(' ').trim()
   if(!text||/university activities|weekend vacation/i.test(text))continue
   const picked=classify(text)
   if(group==='Online Courses'&&!picked.type)picked.type='L'
   rows.push({group,day,start,len,...picked,room:group==='Online Courses'?'':pdfLocation(items,x,y,r,b),text:'p. '+n+' · '+text})
  }
  if(rows.length===before)throw Error('Cannot read meetings on page '+n)
 }
 return rows
 }finally{await doc.destroy()}
}
let timetable=currentCalendar.groups
const baseCalendar={year:2026,semester:1,groups:originalSchedule,rooms:fallRooms}
let draftRows=[],scheduleGroup='',calendarFiles=[],calendarWarnings=[],calendarDraft=null
function timeRows(groups){
 return Object.entries(groups).flatMap(([group,v])=>Object.entries(v).flatMap(([code,times])=>times.map(([day,start,len,type])=>({group,code,day:+day,start:+start,len:+len,type}))))
}
function manager(editor=false){
 if(!account.admin&&!(account.local&&editor===true))return modal('Shared schedule','<p>'+termName(currentCalendar)+' · '+esc(currentCalendar.name||'BUC timetable')+'</p><p>Your administrator manages the schedule. You can choose groups for your own students.</p><button onclick="directory()">Browse groups</button>'+(account.local?'<button onclick="manager(true)">Prepare schedule for GitHub</button><p>Only the repository owner can publish changes.</p>':''))

 const versions=[[fallID,baseCalendar],...Object.entries(schoolTerms)]
 modal('Semester schedules','<div class=batch><p class=entrynote>'+(account.publisher?'Save a public version, then select Use schedule to activate it.':account.local?'Drafts stay in this tab. Choose Download to publish, then upload shared.json through GitHub.':'Shared with every advisor.')+' Each schedule has its own draft plans. Student records and course histories are shared across terms.</p><label>Import schedule file (.json)<input type=file accept=".json,application/json" onchange="importTimetable(this)"></label><p class=entrynote>Use a formatted timetable from ChatGPT or an exported planner schedule. Review it before saving. Only timetable data is transferred.</p><div class=row><button class=primary onclick="editSchedule(false)">New schedule</button><button onclick="exportTimetable()">Export active schedule</button><button onclick="editSchedule(true)">Edit active schedule</button><button onclick="directory()">Browse groups</button></div>'+versions.map(([key,c])=>'<div class=item><div><b>'+termName(c)+'</b><small>'+esc(c.name||'Original BUC timetable')+' · '+Object.keys(c.groups).length+' groups</small></div>'+(account.local&&!account.publisher?'<button onclick="publishFile(\''+key+'\')">Download to publish</button>':key===activeID?'<span class=tag>Active</span>':'<button onclick="switchTerm(\''+key+'\')">Use schedule</button>')+'</div>').join('')+'<output class=danger></output></div>')
 dlg.scrollTop=0
}
function editSchedule(copy){
 calendarDraft=copy?{year:currentCalendar.year,semester:currentCalendar.semester,name:'Edited timetable'}:{year:+currentCalendar.year+(currentCalendar.semester===2?1:0),semester:currentCalendar.semester===1?2:1,name:''}
 draftRows=copy?timeRows(timetable).map(r=>({...r,room:rowRoom(r,currentCalendar)})):[]
 scheduleGroup=draftRows[0]?.group||''
 calendarFiles=[];calendarWarnings=[]
 modal(copy?'Edit a copy':'New schedule','<div class=batch><div class=fields><label>Starting year<input id=calYear type=number min=2000 max=2100 value="'+calendarDraft.year+'"></label><label>Semester<select id=calSemester><option value=1>1 · Fall</option><option value=2>2 · Spring</option></select></label></div><label>Schedule name (optional)<input maxlength=60 id=calName value="'+esc(calendarDraft.name)+'" placeholder="e.g. Final timetable"></label><label>Upload timetable PDFs<input type=file accept=".pdf,application/pdf" multiple id=calInput></label><p class=entrynote>Select the BUC timetable PDFs together or add one at a time. Use the same grid layout as the Fall 2026 files. A matching group replaces its draft entries. You can also add meetings manually.</p><div id=importLog role=status></div><div id=calBody></div><div class=bottom><output class=danger id=calError role=alert></output><div class=row><button onclick="manager(true)">Cancel</button><button onclick="semesterView.draft()">Preview schedule</button><button class=primary id=calSave onclick="saveSchedule()">Save as new schedule</button></div></div></div>')
 calSemester.value=calendarDraft.semester
 calInput.onchange=()=>importSchedules([...calInput.files])
 scheduleBody();dlg.scrollTop=0
}
async function importSchedules(files){
 const log=importLog,control=calInput
 control.disabled=calSave.disabled=true
 calBody.inert=true
 for(const file of files){
  log.textContent='Reading '+file.name
  try{
   const incoming=await schedulePDF(file)
   if(!log.isConnected||!dlg.open)return
   const names=new Set(incoming.map(r=>r.group))
   const conflicts=new Set(draftRows.filter(r=>names.has(r.group)).map(r=>r.group))
   if(conflicts.size&&!confirm('Replace draft meetings for '+[...conflicts].join(', ')+'?'))continue
   const n=calendarFiles.push(file)-1
   draftRows=draftRows.filter(r=>!names.has(r.group)).concat(incoming.map(r=>({...r,source:n})))
   scheduleGroup=incoming[0].group
  }catch(e){if(!log.isConnected)return;calendarWarnings.push(file.name+' · '+e.message)}
 }
 if(!log.isConnected)return
 log.innerHTML=calendarFiles.map((f,i)=>'<button class=plain onclick="showPDF(calendarFiles['+i+'])">View '+esc(f.name)+'</button>').join('')+calendarWarnings.map(w=>'<small class=danger>'+esc(w)+'</small>').join('')
 control.value='';control.disabled=calSave.disabled=calBody.inert=false
 scheduleBody()
}
function rowProblem(r){
 if(!groupPattern.test(r.group))return 'Check group'
 if(!codes.includes(r.code)&&!Object.hasOwn(review,r.code))return 'Choose course'
 if(!['T','L','B'].includes(r.type))return 'Choose meeting type'
 if(r.start+r.len>8)return 'Ends after 16:30'
 if(draftRows.some(o=>o!==r&&r.group===o.group&&r.code===o.code&&r.day===o.day&&r.start<o.start+o.len&&o.start<r.start+r.len&&(r.group!=='Online Courses'||r.start===o.start&&r.len===o.len)))return 'Overlapping meetings for this course'
 return ''
}
const calDays=['Sat','Sun','Mon','Tue','Wed','Thu'],calTypes={L:'Lecture',T:'Section',B:'Lab'}
function scheduleBody(){
 const groups=[...new Set(draftRows.map(r=>r.group))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
 const bad=draftRows.filter(rowProblem)
 const rows=draftRows.filter(r=>r.group===scheduleGroup).sort((a,b)=>a.day-b.day||a.start-b.start)
 calBody.innerHTML='<p><b>'+groups.length+' groups · '+draftRows.length+' meetings</b></p>'+(bad.length?'<button class=danger onclick="nextIssue()">Review '+bad.length+' unresolved meetings</button>':'')+'<p class=entrynote>Verify imported times and codes against the original PDFs. Courses marked reference only do not enter student plans.</p><label>Group to review<select onchange="scheduleGroup=this.value;scheduleBody()">'+groups.map(g=>'<option '+(g===scheduleGroup?'selected':'')+'>'+esc(g)+'</option>').join('')+'</select></label><div class=row><button onclick="meetingEditor(-1)">＋ Add meeting</button><button onclick="newGroup()">＋ New group</button></div>'+rows.map(r=>{
 const idx=draftRows.indexOf(r)
 return '<div class=item><div><b>'+esc(r.code||'Unknown')+' · '+(r.group==='Online Courses'?'LMS':(calTypes[r.type]||'Choose type')+' · '+esc(roomLabel(r.room)))+'</b><small>'+(r.group==='Online Courses'?'Outside university hours':calDays[r.day]+' '+(8+r.start)+':30–'+(8+r.start+r.len)+':30')+' · '+esc(courses[codes.indexOf(r.code)]?.[1]||'Reference only')+'</small><small>'+esc(r.text||'')+'</small><small class=danger>'+rowProblem(r)+'</small></div><button onclick="meetingEditor('+idx+')">Edit</button><button class=danger onclick="dropMeeting('+idx+')">Remove</button></div>'
 }).join('')
}
function nextIssue(){const i=draftRows.findIndex(rowProblem);if(i>=0)meetingEditor(i)}
function newGroup(){meetingEditor(-1,true)}
function dropMeeting(i){
 if(!confirm('Remove this meeting from the draft schedule?'))return
 draftRows.splice(i,1)
 if(!draftRows.some(r=>r.group===scheduleGroup))scheduleGroup=draftRows[0]?.group||''
 scheduleBody()
}
function meetingEditor(i,fresh=false){
 const r=draftRows[i]||{group:fresh?'':scheduleGroup,day:0,start:0,len:1,type:'L',code:''}
 const panel=document.createElement('dialog')
 document.body.append(panel)
 const options=(values,current)=>values.map(([k,label])=>'<option value="'+esc(k)+'" '+(k===current?'selected':'')+'>'+esc(label)+'</option>').join('')
 panel.innerHTML='<h2>'+(i<0?'Add meeting':'Edit meeting')+'</h2><p>'+esc(r.text||'')+'</p><form><label>Group<input name=group required placeholder="1 EEC A1" value="'+esc(r.group)+'"></label><small>Use 1 EEC A1, 2 CES B2, Freshmen A1, Online Courses or Common Courses.</small><label>Course<select name=course required>'+options([['','Choose course'],...courses.map(c=>[c[0],c[0]+' · '+c[1]]).sort(),...Object.keys(review).map(k=>[k,k+' · Reference only'])],r.code)+'</select></label><div class=fields><label>Meeting<select name=kind required>'+options([['','Choose type'],...Object.entries(calTypes)],r.type)+'</select></label><label>Day<select name=day>'+options(calDays.map((v,k)=>[k,v]),r.day)+'</select></label><label>Starts<select name=start>'+options(Array.from({length:8},(_,k)=>[k,(8+k)+':30']),r.start)+'</select></label><label>Duration (hours)<input name=hours required type=number min=1 max=8 value="'+r.len+'"></label></div><p class=danger role=alert></p><div class=row><button type=button onclick="this.closest(\'dialog\').close()">Cancel</button><button class=primary>Save meeting</button></div></form>'
 const fields25=panel.querySelector('.fields'),group25=panel.querySelector('[name=group]')
 fields25.insertAdjacentHTML('beforeend','<label>Location<input name="room" maxlength="60" placeholder="Room TBA" value="'+esc(r.room||'')+'"></label>')
 fields25.insertAdjacentHTML('afterend','<p>Online courses run on the LMS outside university hours.</p>')
 group25.oninput=()=>{
  const online=normalizeGroup(group25.value)==='Online Courses'
  fields25.style.display=online?'none':''
  fields25.nextElementSibling.hidden=!online
  for(const field of fields25.querySelectorAll('input,select'))field.disabled=online
 }
 group25.oninput()
 panel.onclose=()=>panel.remove()
 panel.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const v=Object.fromEntries(new FormData(e.target))
  const item={...r,group:normalizeGroup(v.group),code:v.course,room:normalizeRoom(v.room),type:v.kind,day:+v.day,start:+v.start,len:+v.hours}
  if(item.group==='Online Courses')Object.assign(item,r.group==='Online Courses'&&r.type?{type:r.type,day:r.day,start:r.start,len:r.len}:{type:'L',day:0,start:0,len:1})
  const index=i<0?draftRows.length:i
  draftRows[index]=item
  const problem=rowProblem(item)
  if(problem){if(i<0)draftRows.pop();else draftRows[i]=r;panel.querySelector('[role=alert]').textContent=problem;return}
  scheduleGroup=item.group;panel.close();scheduleBody()
 }
 panel.showModal()
}
async function saveSchedule(){
 if(!account.admin&&!account.local)return
 if(calInput.disabled)return
 if(!calYear.value||!calYear.checkValidity())return calError.textContent='Enter the starting year.'
 if(!draftRows.length)return calError.textContent='Upload a schedule or add a meeting first.'
 if(draftRows.some(rowProblem))return calError.textContent='Resolve flagged meetings before saving.'
 const groups={}
 for(const r of draftRows){
  const times=((groups[r.group]??={})[r.code]??=[])
  times.push(''+r.day+r.start+r.len+r.type)
 }
 const id=crypto.randomUUID(),c={year:+calYear.value,semester:+calSemester.value,name:calName.value.trim()||'Schedule '+(Object.keys(schoolTerms).length+1),groups,rooms:roomMap(draftRows)}
 if(!auditConfirm(c))return
 if(!confirm((account.publisher?'Publish this version to the public repository? It will stay inactive until you activate it. ':'')+'Save '+termName(c)+' with '+Object.keys(groups).length+' groups and '+draftRows.length+' meetings? '+(calendarWarnings.length?'Some files failed to import. ':'')+'Review the timetable before using it.'))return
 try{if(account.publisher||!account.local)await publishSchedules({...schoolTerms,[id]:c},activeID)}catch(e){return calError.textContent=e.message}
 schoolTerms[id]=c;calendarFiles=[];draftRows=[];if(account.publisher)dlg.close();else manager(true)
}
async function switchTerm(id){
 if(!account.admin)return
 if(!auditConfirm(schoolTerms[id]||baseCalendar))return
 if(!confirm('Change the active schedule for every advisor? Current plans are saved separately. New schedules start with automatic plans using existing student histories. Review levels, grades and groups before printing.'))return
 try{await writeQueue;if(saveError)return alert('Check unsaved changes before switching.');await publishSchedules(schoolTerms,id);if(account.publisher)dlg.close();else location.reload()}catch(e){const out=dlg.open?dlg.querySelector('output'):document.getElementById('publishStatus');if(out)out.textContent=e.message;else alert(e.message)}
}
function loadTermPlans(){
 priorPlans.clear()
 for(const a of data){
  const previous=a.scheduleID||fallID
  if(previous===activeID){prepareTerm(a);checkRules(a);if(a.demoSeed){a.plan=asStudent(a,best);delete a.demoSeed}continue}
  const saved=a.termPlans??={}
  saved[previous]={rollover:!!a.rollover,lms:a.lms,overload:a.overload,permissions:a.permissions,affected:a.affected,...JSON.parse(snapshot(a)),stage:a.stage,versions:a.versions,meetings:a.meetings,ruleVersion:a.ruleVersion}
  const changed=impact(a,currentCalendar)
  const prior=saved[activeID]
  Object.assign(a,{rollover:!prior,lms:[],overload:null,permissions:[],mode:"balanced",excluded:[],recoveryLoad:null,avoidGroups:[],stage:"",preferences:null,versions:[],meetings:null,ruleVersion:"",affected:changed,variant:null,plan:undefined,pins:{},request:0,home:allowedHome(a,a.home)?a.home:'',retake:homePages.includes(a.retake)?a.retake:''},prior||{})
  delete saved[activeID]
  a.scheduleID=activeID
  if(!a.plan)a.plan=asStudent(a,best)
  prepareTerm(a)
  if(!prior)a.ruleVersion=settings.revision
  checkRules(a)
 }
 render()
}

const scheduleFormat='BUC-Schedule-v1'
const periods=Array.from({length:9},(_,i)=>String(i+8).padStart(2,'0')+':30')
function schedulePackage(c){
 return {format:scheduleFormat,year:c.year,semester:c.semester,name:c.name||'BUC timetable',meetings:timeRows(c.groups).map(r=>({
  group:r.group,course:r.code,room:rowRoom(r,c),type:calTypes[r.type],day:calDays[r.day],start:periods[r.start],end:periods[r.start+r.len]
 }))}
}
function exportTimetable(){
 const c=currentCalendar
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(schedulePackage(c),null,2)],{type:'application/json'}))
 link.download='BUC_Schedule_'+c.year+'_'+(+c.year+1)+'_S'+c.semester+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function decodeSchedule(text){
 let c
 try{c=JSON.parse(text.replace(/^\uFEFF/,''))}catch{throw Error('Choose a valid JSON schedule file.')}
 if(c?.format!==scheduleFormat||![1,2].includes(c.semester)||!Number.isInteger(c.year)||c.year<2000||c.year>2100||typeof c.name!=='string'||c.name.length>60||!Array.isArray(c.meetings)||!c.meetings.length||c.meetings.length>5000)throw Error('Expected a BUC-Schedule-v1 file with a name, starting year, semester and 1–5,000 meetings.')
 const seen=new Set(),busy=new Map()
 const rows=c.meetings.map((m,i)=>{
  const fail=reason=>{throw Error('Meeting '+(i+1)+' · '+reason)}
  if(!m||typeof m.group!=='string'||!groupPattern.test(m.group))fail('Invalid group')
  if(typeof m.course!=='string'||!codes.includes(m.course)&&!Object.hasOwn(review,m.course))fail('Unknown course code')
  const type=Object.keys(calTypes).find(k=>calTypes[k]===m.type)
  if(!type)fail('Expected Lecture, Section or Lab')
  const day=calDays.indexOf(m.day),start=periods.indexOf(m.start),end=periods.indexOf(m.end)
  if(day<0||start<0||end<=start)fail('Check the day and time range')
  const key=[m.group,m.course,day].join('|'),slot=key+'|'+start+'|'+end
  const bits=((1<<(end-start))-1)<<start
  if(seen.has(slot)||m.group!=='Online Courses'&&(busy.get(key)&bits))fail('Duplicate or overlapping meeting for this course')
  seen.add(slot);busy.set(key,(busy.get(key)||0)|bits)
  if(m.room!=null&&(typeof m.room!=='string'||m.room.length>60||/[\r\n]/.test(m.room)))fail('Invalid meeting location')
  return {group:m.group,code:m.course,type,day,start,len:end-start,room:m.group==='Online Courses'?'':normalizeRoom(m.room)}
 })
 return {year:c.year,semester:c.semester,name:c.name,rows}
}
async function importTimetable(input){
 const file=input.files[0]
 if(!file)return
 const msg=dlg.querySelector('output')
 input.disabled=true
 try{
  if(file.size>3000000)throw Error('Schedule file exceeds 3 MB.')
  const c=decodeSchedule(await file.text())
  if(!input.isConnected||!dlg.open)return
  editSchedule(false)
  calYear.value=c.year;calSemester.value=c.semester;calName.value=c.name
  draftRows=c.rows;scheduleGroup=draftRows[0].group
  importLog.textContent='Imported '+file.name+' · '+termName(c)+'. Review the groups below before saving.'
  scheduleBody()
 }catch(e){msg.textContent=e.message}
 finally{input.value='';input.disabled=false}
}
