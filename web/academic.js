// Degree requirements use the mapped slots, including distinct elective levels.
const policyDefaults={projectPct:70,threshold:2.4,low:14,normal:18,qualify:3,extra:21,warning:2.4,summerReset:true}
const catalogDefaults=courses.map(c=>({hours:c[7],requires:c[2]}))
let settings=account.calendar?.settings||{},policy={...policyDefaults,...settings.rules}
function configureAcademics(){
 ancestryCache.clear()
 policy={...policyDefaults,...settings.rules}
 courses.forEach((c,i)=>{
  const rule=settings.catalog?.[c[0]]||catalogDefaults[i]
  c[7]=rule.hours;c[2]=rule.requires
 })
}
const courseAt=k=>courses[codes.indexOf(k)]
const ancestryCache=new Map()
configureAcademics()
function ancestors(k){
 if(ancestryCache.has(k))return ancestryCache.get(k)
 const visited=[]
 function visit(key){for(const p of [...requiredCodes(key),...(extended(key).any||[])])if(!visited.includes(p)){visited.push(p);visit(p)}}
 visit(k)
 ancestryCache.set(k,visited)
 return visited
}
function unlockCount(k,a=s){
 return maps[a.d].flat().filter(x=>!a.pass.includes(x)&&ancestors(x).includes(k)).length
}
function priority(i,j){
 const rank=n=>termOf(n)||99
 return Number(s.f.includes(codes[j]))-Number(s.f.includes(codes[i]))||unlockCount(codes[j])-unlockCount(codes[i])||rank(i)-rank(j)||i-j
}
function degree(a){
 const passed=passedSet(a),done=new Set(passed),planned=new Set((a.plan||[]).map(i=>codes[i]))
 const slots=maps[a.d].flatMap((row,t)=>row.map(key=>{
  const [,title,hours,req]=mapRow(key,a.d)
  let k=key
  if(key.length===2){
   const matches=x=>{
    const c=courseAt(x)
    return c&&(!c[9]||c[9]===a.d)&&electivePool(x)===slotPool(a.d,key)
   }
   const matched=[...done,...planned].find(matches)
   if(matched){k=matched;done.delete(k);planned.delete(k)}
  }
  const pass=passed.has(k),taken=(a.plan||[]).includes(codes.indexOf(k))
  const blocked=[]
  function check(key){
   const any=extended(key).any||[]
   for(const p of [...requiredCodes(key),...(any.some(v=>passed.has(v))?[]:any)])
    if(!passed.has(p)&&!blocked.includes(p)){blocked.push(p);check(p)}
  }
  check(k)
  const status=pass?'Passed':taken?'Planned':a.f.includes(k)?'Failed':blocked.length?'Blocked':'Remaining'
  return {key,k,term:t+1,title:courseAt(k)?.[1]||title,hours:courseAt(k)?.[7]??hours,req:courseAt(k)?.[2]||req,status,blocked}
 }))
 const total=slots.reduce((n,x)=>n+x.hours,0),completed=slots.filter(x=>x.status==='Passed')
 const earned=completed.reduce((n,x)=>n+x.hours,0)
 return {slots,total,earned,count:completed.length,left:slots.length-completed.length}
}
function forecast(a,model=degree(a)){
 const passed=new Set([...passedSet(a),...(a.plan||[]).map(i=>codes[i])])
 function equivalents(){for(const [k,r] of Object.entries(settings.advanced||{}))if(r.equal?.some(x=>passed.has(x)))passed.add(k)}
 equivalents()
 const pending=model.slots.filter(x=>!passed.has(x.k))
 const now=(+a.level-1)*2+currentCalendar.semester
 const load=a.g<policy.threshold?policy.low:policy.normal
 const future=[]
 for(let step=1;pending.length&&step<=30;step++){
  const year=+currentCalendar.year+Math.floor((currentCalendar.semester-1+step)/2)
  const term=now+step,semester=(term-1)%2+1
  const offered=Object.values(schoolTerms).filter(c=>+c.year===year&&c.semester===semester)
  const known=offered.length===1?offered[0]:null
  if(a.summerPass&&semester===1){passed.add(a.summerPass);equivalents()}
  const earned=model.earned+(a.summerPass&&passed.has(a.summerPass)?courseAt(a.summerPass)[7]:0)+sum(a.plan||[])+future.reduce((n,f)=>n+f.hours,0)
  for(let j=pending.length-1;j>=0;j--)if(passed.has(pending[j].k))pending.splice(j,1)
  if(!pending.length)break
  const list=pending.filter(x=>(x.term<=term||x.key[0]==='U'||x.key[0]==='P'&&term>=(slotPool(a.d,x.key)==='P3'?7:9))&&(!isProject(x.k)||earned>=requiredProjectHours(a.d))&&!ruleProblem(x.k,a,passed,Math.ceil(term/2),earned,true)&&(x.key.length===2|| (known?Object.entries(known.groups).some(([g,v])=>(!/^\d/.test(g)||g.includes(a.d))&&v[x.k]?.length):x.term%2===term%2)))
  list.sort((x,y)=>Number(y.status==='Failed')-Number(x.status==='Failed')||Number(x.key.length===2)-Number(y.key.length===2)||unlockCount(y.k,a)-unlockCount(x.k,a)||x.term-y.term)
  let hours=0,items=[]
  for(const x of list){
   const bundle=new Set()
   function collect(y){
    if(!y)return false
    if(bundle.has(y)||items.includes(y))return true
    bundle.add(y)
    return (extended(y.k).co||[]).every(k=>passed.has(k)||collect(list.find(z=>z.k===k)))
   }
   if(!collect(x)||hours+[...bundle].reduce((n,y)=>n+y.hours,0)>load)continue
   for(const y of bundle){items.push(y);hours+=y.hours;pending.splice(pending.indexOf(y),1)}
  }
  items.forEach(x=>passed.add(x.k))
  equivalents()
  for(let j=pending.length-1;j>=0;j--)if(passed.has(pending[j].k))pending.splice(j,1)
  future.push({term,year,items,hours,known:!!known})
  if(step>=6&&future.slice(-4).every(f=>!f.items.length))break
 }
 return {future,pending,load,delay:Math.max(0,now+future.length-10)}
}
function riskTags(a){
 const tags=[]
 if(a.g<policy.threshold)tags.push('Low CGPA')
 if(warningCount(a)>0)tags.push('Active warnings')
 if(a.f.some(k=>a.attempts?.[k]>=2))tags.push('Repeated failure')
 if(a.f.length>1)tags.push('Multiple failed courses')
 if(!a.plan?.length)return tags
 const f=forecast(a)
 if(f.delay||f.pending.length)tags.push('Delay risk')
 if(a.rollover)tags.push('Check semester')
 return tags
}
function insightHeader(title){
 return '<div class="row insightTabs"><button onclick="progressView()">Progress</button><button onclick="degreeMap()">Course map</button><button onclick="futureView()">Future terms</button><button onclick="shortfall()">Course options</button></div><h3>'+esc(s.name)+' · '+esc(title)+'</h3>'
}
function progressView(){
 const m=degree(s),pct=Math.round(m.earned/m.total*100),tags=riskTags(s)
 modal('Graduation progress','<div class="batch insights">'+insightHeader(s.d)+'<div class=metrics><div><b>'+pct+'%</b>Mapped credits</div><div><b>'+m.earned+' / '+m.total+'</b>Completed CH</div><div><b>'+(m.total-m.earned)+' CH</b>Remaining</div><div><b>'+m.left+' / '+m.slots.length+'</b>Remaining courses</div></div><progress max="'+m.total+'" value="'+m.earned+'"></progress><p>Transcript hours · '+s.hours+' CH. Progress counts mapped requirements only. Electives fill matching slots once. Verify transfer and elective credits with the department.</p><div class=row>'+tags.map(t=>'<span class="tag warn">'+t+'</span>').join('')+'</div>'+['Failed','Blocked','Remaining','Planned','Passed'].map(state=>{
  const rows=m.slots.filter(x=>x.status===state)
  return rows.length?'<details><summary>'+state+' · '+rows.length+'</summary>'+rows.map(x=>'<div class=item><div>'+esc(x.title)+'<small>'+x.k+' · Term '+x.term+(x.blocked.length?' · Requires '+x.blocked.join(', '):'')+'</small></div>'+x.hours+' CH</div>').join('')+'</details>':''
 }).join('')+'</div>')
 dlg.scrollTop=0
}
function degreeMap(key=''){
 if(!s)return courseMap()
 const model=degree(s),focus=model.slots.find(x=>x.key===key)
 const needed=focus?ancestors(focus.k):[],next=focus?model.slots.filter(x=>ancestors(x.k).includes(focus.k)):[]
 const link=k=>'<button class=smallbtn onclick="degreeMap(\''+k+'\')">'+k+'</button>'
 const detail=focus?.key.length===2&&focus.key===focus.k?'<button class=plain onclick="degreeMap()">Clear selection</button>':focus?'<div class=chain><b>'+esc(focus.title)+' · '+focus.hours+' CH</b><div class=row>'+[...needed].reverse().map(link).join(' → ')+(needed.length?' → ':'')+'<strong>'+focus.k+'</strong></div><small>Unlocks · '+next.length+' downstream requirements</small><div class=row>'+next.map(x=>link(x.key)).join('')+'</div>'+(focus.blocked.length?'<p>Missing prerequisites · '+focus.blocked.join(', ')+'</p>':'')+'<button class=plain onclick="degreeMap()">Clear selection</button></div>':'<p>Select a course to trace prerequisites and the requirements it unlocks.</p>'
 modal('Course dependency map','<div class="batch insights">'+insightHeader(s.d)+electiveMapCatalog(s.d,s,key)+detail+'<div class="row legend">'+['Passed','Planned','Failed','Blocked','Remaining'].map(x=>'<span class="node '+x+'">'+x+'</span>').join('')+'</div>'+maps[s.d].map((row,t)=>'<div class=mapBand><b>T'+(t+1)+'</b>'+model.slots.filter(x=>x.term===t+1).map(x=>{
  const hit=needed.includes(x.k)||focus===x||next.includes(x)
  if(x.key.length===2&&x.k===x.key)return '<button class="node electiveSlot '+x.status+(hit?' linked':'')+'" data-slot="'+x.key+'" onclick="degreeMap(this.dataset.slot)"><b>'+esc(x.title)+'</b><small>'+electiveSlotPreview(s.d,x.key,s)+'</small><small>'+x.hours+' CH · '+(document.documentElement.lang==='ar'?'عرض الخيارات':'View options')+'</small></button>'
  return '<button '+(x.key.length===2?'data-slot="'+x.key+'" ':'')+'class="node '+x.status+(hit?' linked':'')+'" onclick="degreeMap(\''+x.key+'\')"><b>'+x.k+'</b>'+esc(x.title)+'<small>'+x.status+(x.blocked.length?' · '+x.blocked.join(', '):'')+'</small></button>'
 }).join('')+'</div>').join('')+'<button onclick="courseMap()">Full curriculum</button></div>')
 dlg.scrollTop=0
}
function futureView(){
 if(!s.plan?.length)return modal('Future semesters','<p>Build a current plan first to estimate remaining semesters.</p>')
 const {future,pending,delay,load}=forecast(s)
 modal('Future semesters','<div class="batch insights">'+insightHeader('Estimated path')+'<div class="notice">'+(pending.length?'Completion date unresolved':delay?'Delay risk · '+delay+' terms beyond term 10':'Within the ten-term map')+'</div><p>Assumes flexible elective timing, successful completion and a '+load+' CH cap, Fall and Spring only, and the same CGPA band. Uses one matching saved schedule when available, otherwise curriculum season. No future time or seat guarantees. Empty terms may need an advisor review.</p>'+future.map(f=>'<details open><summary>'+season(f.term)+' '+f.year+'/'+(f.year+1)+' · '+f.hours+' CH · '+(f.known?'Saved offerings':'Estimated')+'</summary><div class=foot>'+ (f.items.map(x=>esc(x.title)+' ('+x.hours+')').join(' · ')||'Waiting for prerequisites, scheduled offerings or sufficient credits. Review with your advisor.')+'</div></details>').join('')+(pending.length?'<p>Unscheduled · '+pending.map(x=>esc(x.title)).join(', ')+'</p>':'')+'</div>')
 dlg.scrollTop=0
}
function shortfall(){
 const room=cap28(s)-sum(s.plan),rows=available().filter(i=>!s.plan.includes(i)&&!s.pass.includes(codes[i])).sort(priority)
 const groups=new Map()
 for(const i of rows){
  const c=courses[i],why=reason(i,s.plan)||'Fits now'
  if(!groups.has(why))groups.set(why,[])
  const swap=why==='No conflict-free group'||why==='Credit limit exceeded'?s.plan.filter(j=>!s.pins?.[j]&&!reason(i,s.plan.filter(x=>x!==j))):[]
  const title='<b>'+c[0]+' · '+esc(c[1])+'</b><small>'+c[7]+' CH · '+unlockCount(c[0])+' downstream requirements'+(s.f.includes(c[0])?' · Retake':'')+'</small>'
  groups.get(why).push('<div class=item><div>'+title+'</div>'+(why==='Fits now'?'<button onclick="swapCourse('+i+',-1)">Add</button>':swap.map(j=>'<button onclick="swapCourse('+i+','+j+')">Replace '+codes[j]+'</button>').join(''))+'</div>')
 }
 modal('Course options','<div class="batch insights">'+insightHeader(room+' CH remaining')+'<p>'+ (room>0?(groups.has('Fits now')?groups.get('Fits now').length+' eligible options fit the remaining credits.':'No eligible course fits the remaining credits and timetable. Expand a reason below to see blocked courses.'):'Review swaps below. Locked courses stay in place.')+'</p><div class=row>'+s.plan.filter(i=>!s.pins?.[i]).map(i=>'<button onclick="replace27('+i+')">Find replacement · '+codes[i]+'</button>').join('')+'</div>'+[...groups].sort(([a],[b])=>Number(b==='Fits now')-Number(a==='Fits now')).map(([why,items])=>'<details '+(['Fits now','No conflict-free group'].includes(why)?'open':'')+'><summary>'+esc(why)+' · '+items.length+'</summary>'+items.join('')+'</details>').join('')+'</div>')
 dlg.scrollTop=0
}
function swapCourse(i,j){
 if(!editable())return
 const p=s.plan.filter(x=>x!==j)
 if(reason(i,p)||s.pins?.[j])return
 const next=addBundle(i,p).next
 if(j>=0&&next.includes(j))return alert('That replacement still needs the original course.')
 previewSwap28(next,j)
}
