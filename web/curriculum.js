// Course indices in saved plans are permanent. Only append new definitions.
// Removing a requirement changes the program map, never the course registry.
const baseMaps=JSON.parse(JSON.stringify(maps))
const defaultCount=codes.length
function loadCurriculum(){
 for(const x of settings.curriculum?.extra||[]){
  if(codes.includes(x.code))continue
  course(x.code,x.title,x.hours,0,'',x.req||'',x.d)
  codes.push(x.code)
  catalogDefaults.push({hours:x.hours,requires:x.req||''})
 }
 for(const d of Object.keys(maps))maps[d]=(settings.curriculum?.maps?.[d]||baseMaps[d]).map(row=>row.slice())
 for(const [k,item] of Object.entries(settings.electives||{})){
  const c=courseAt(k)
  if(!c)continue
  c[1]=item.title;c[9]=item.d;c[10]=item.pool==='U'?'Elective':'Specialization'
 }
 timetable=effectiveGroups(currentCalendar)
 configureAcademics()
 refreshChoices()
}
loadCurriculum()
const termNow=a=>(a.level-1)*2+currentCalendar.semester
const isProject=k=>/^ELC49[1234]$/.test(k)
function requiredProjectHours(d){
 return Math.ceil(maps[d].flat().reduce((n,k)=>n+mapRow(k,d)[2],0)*policy.projectPct/100)
}
function poolFor(d,k){
 const c=courseAt(k)
 if(!c||c[9]&&c[9]!==d||termFor(codes.indexOf(k),d))return ''
 return electivePool(k)
}
function slotPool(d,k){return k.length===2?slotCategory(d,k):''}
function independentCourse(k){
 const r=extended(k)
 return !isProject(k)&&!requiredCodes(k).length&&!r.any?.length&&!r.co?.length
}
function earlyOption(i,a=s){
 return termFor(i,a.d)>termNow(a)&&!isRetake(a,i)&&choices[a.d][i].length>0&&!academicIssue(i,a.plan,a)
}
function academicIssue(i,p,a=s){
 const c=courses[i],k=c[0],d=a.d,term=termFor(i,d),now=termNow(a)
 if(passedSet(a).has(k))return 'Passed'
 if(c[9]&&c[9]!==d)return 'Different department'
 const item=settings.electives?.[k]
 if(item?.retired)return 'Removed elective'
 if(item?.offers?.[activeID]==='off')return 'Unavailable this semester'
 if(item?.terms&&!item.terms.includes(now))return 'Eligible terms · '+item.terms.join(', ')
 const why=ruleProblem(k,a);if(why)return why
 if(isProject(k)&&+a.hours<requiredProjectHours(d))return 'Project requires '+requiredProjectHours(d)+' passed CH'
 if(term>now&&!independentCourse(k))return 'Available from term '+term
 if(!term){
  const pool=poolFor(d,k)
  if(!pool)return 'Outside current course map'
  const slots=maps[d].flatMap((row,t)=>row.filter(x=>slotPool(d,x)===pool).map(()=>t+1))
  const used=[...new Set([...a.pass,...p.map(j=>codes[j])])].filter(x=>poolFor(d,x)===pool).length
  if(used>=slots.length)return 'Elective requirement filled'
  if(pool!=='U'&&slots[used]>now)return 'Program elective from term '+slots[used]
 }
 return ''
}
function validatePlan(a){
 if(!a.plan?.length)return 'No courses selected'
 return asStudent(a,()=>{
  const seen=[]
  for(const i of a.plan){
   if(!courses[i]||seen.includes(i))return 'Check course list'
   const why=academicIssue(i,seen,a)
   if(why)return codes[i]+' · '+why
   seen.push(i)
  }
  if(missingCoreq(a,seen))return missingCoreq(a,seen)
  if(sum(seen)>limit())return 'Credit limit exceeded'
  if(!solve(seen))return 'Check meeting conflicts'
  return ''
 })
}
let mapDraft
function mapEditor(d='EEC',reset=true){
 if(!account.publisher)return
 if(reset)mapDraft=JSON.parse(JSON.stringify({maps,extra:settings.curriculum?.extra||[]}))
 const extra=mapDraft.extra,rows=mapDraft.maps[d]
 const info=k=>{const x=extra.find(v=>v.code===k);return x?[x.code,x.title,x.hours]:mapRow(k,d)}
 const total=rows.flat().reduce((v,k)=>v+info(k)[2],0)
 const options=arr=>arr.map(([k,n])=>'<option value="'+esc(k)+'">'+esc(k+' · '+n)+'</option>').join('')
 const terms=rows.map((_,t)=>[t+1,season(t+1)])
 const existing=courses.slice(0,defaultCount).filter(c=>(!c[9]||c[9]===d)&&!['Elective','Specialization'].includes(c[10])).map(c=>[c[0],c[1]])
 const pool=[...existing,...extra.filter(x=>!x.elective&&x.d===d).map(x=>[x.code,x.title]),...baseMaps[d].flat().filter(k=>k.length===2).map(k=>info(k).map((v,i)=>i?v:k))].filter(([k])=>!rows.flat().includes(k))
 modal('Edit course map','<div class="batch mapEdit"><div class=row>'+['EEC','CES'].map(k=>'<button data-dep="'+k+'" class="'+(k===d?'primary':'')+'">'+k+'</button>').join('')+'<b>'+d+' · '+total+' CH</b></div><p>Edit the public requirements. Removing a course preserves transcripts and archived plans. Add meeting times separately in Schedules.</p>'+electiveMapCatalog(d,null,'',rows)+(d==='CES'&&rows[7].includes('ELC352')&&rows[7].includes('ELC363')&&courseAt('ELC352')[2]==='ELC363'?'<p class=notice>2022 map exception · Both courses appear in term 8. ELC352 still requires a prior pass in ELC363. Verify the intended sequence.</p>':'')+'<form id=mapAdd><div class=fields><label>Term<select name=term>'+options(terms)+'</select></label><label>Course<select name=existing><option value="">Create new course</option>'+options(pool)+'</select></label><label>New code<input name=code placeholder="ELC123" maxlength=12></label><label>New title<input name=title maxlength=100></label><label>New credits<input type=number min=1 max=12 name=hours value=3></label><label>Prerequisite<select name=req><option value="">None</option>'+options([...existing,...extra.filter(x=>!x.elective&&x.d===d).map(x=>[x.code,x.title])])+'</select></label></div><button>Add to map</button></form><output class=danger></output>'+rows.map((row,t)=>'<details><summary>Term '+(t+1)+' · '+row.length+' courses · '+row.reduce((v,k)=>v+info(k)[2],0)+' CH</summary>'+row.map(k=>'<div class=item><span>'+esc(k+' · '+info(k)[1])+' · '+info(k)[2]+' CH'+(k.length===2?'<small>'+electiveSlotPreview(d,k)+'</small>':'')+'</span><select aria-label="Move '+k+'" data-move="'+k+'">'+options(terms)+'</select><button data-remove="'+k+'">Remove</button></div>').join('')+'</details>').join('')+'<div class="row bottom"><button onclick="dlg.close()">Discard</button><button id=publishMap class=primary>Publish map</button></div></div>')
 const error=dlg.querySelector('output')
 const reload=t=>{mapEditor(d,false);if(t)dlg.querySelectorAll('.mapEdit > details')[t-1].open=true}
 for(const el of dlg.querySelectorAll('[data-dep]'))el.onclick=()=>mapEditor(el.dataset.dep,false)
 function move(k,t){
  const old=rows.find(row=>row.includes(k))
  old.splice(old.indexOf(k),1)
  if(t)rows[t-1].push(k)
  reload(t)
 }
 for(const el of dlg.querySelectorAll('[data-remove]'))el.onclick=()=>move(el.dataset.remove,0)
 for(const el of dlg.querySelectorAll('[data-move]')){
  el.value=rows.findIndex(row=>row.includes(el.dataset.move))+1
  el.onchange=()=>move(el.dataset.move,+el.value)
 }
 mapAdd.onsubmit=e=>{
  e.preventDefault()
  const v=Object.fromEntries(new FormData(e.target))
  let k=v.existing
  if(!k){
   k=v.code.trim().toUpperCase()
   if(!/^[A-Z]{3}[A-Z0-9]{2,9}$/.test(k)||[...codes,...extra.map(x=>x.code)].some(c=>c.toUpperCase()===k)||Object.hasOwn(review,k))return error.textContent='Enter a unique code starting with three letters.'
   if(!v.title.trim()||/[<>&"']/.test(v.title))return error.textContent='Enter a plain course title without HTML or quotes.'
   extra.push({code:k,title:v.title.trim(),d,hours:+v.hours,req:v.req})
  }
  rows[v.term-1].push(k);reload(+v.term)
 }
 publishMap.onclick=async e=>{
  const button=e.currentTarget
  for(const [dep,m] of Object.entries(mapDraft.maps)){
   if(!m.flat().length)return error.textContent='Cannot publish an empty program.'
   for(const [t,row] of m.entries())for(const k of row){
    const req=courseAt(k)?.[2]??extra.find(x=>x.code===k)?.req
    if(dep==="CES"&&k==="ELC352"&&req==="ELC363"&&t===7&&m[t].includes(req))continue
    if(req&&!m.slice(0,t).flat().includes(req))return error.textContent=dep+' · Place '+req+' before '+k+' or edit the prerequisite first.'
   }
  }
  if(!confirm('Publish the revised EEC and CES requirements for all advisors? Existing plans will be flagged for review.'))return
  button.disabled=true
  try{await publisher.save(schoolTerms,activeID,{...settings,curriculum:mapDraft,revision:crypto.randomUUID()});dlg.close()}
  catch(e){error.textContent=e.message;button.disabled=false}
 }
}
