// Working alternatives are deliberately separate from the advisor's saved draft.
const visits29=new WeakMap()
function defaultPrefs29(){
 try{return JSON.parse(localStorage.getItem('planning29:'+account.user))||{mode:'group'}}catch{return {mode:'group'}}
}
function rememberPrefs29(p){
 if(account.user==='sample')return
 try{localStorage.setItem('planning29:'+account.user,JSON.stringify(p))}catch{alert('Applied to this student. Browser storage could not remember the default.')}
}
function generate29(a,mode,keep=[]){
 keep=[...new Set([...keep,...(a.held29||[])])]
 const d={...a,mode,keep29:keep,variant:null,searchCap28:cap28(a)}
 d.plan=asStudent(d,best)
 if(!d.plan.length||validatePlan(d)||keep.some(i=>!d.plan.includes(i))||a.plan.some(i=>a.pins?.[i]&&!d.plan.includes(i)))return null
 delete d.keep29;delete d.searchCap28
 d.mode=a.mode;d.preferences=a.preferences||defaultPrefs29()
 asStudent(d,optimize)
 return d
}
function core29(a){
 return asStudent(a,()=>available().filter(i=>termOf(i)&&termOf(i)===termNow(a)&&!isRetake(a,i)&&!passedSet(a).has(codes[i])).sort(priority))
}
function name29(i){return courses[i][1]+' ('+codes[i]+')'}
function week29(a){
 if(!a.plan.length)return '<p>Choose courses to start the week.</p>'
 return asStudent(a,()=>{
  assigned=solve(a.plan)
  if(!assigned)return '<p class=danger>Review group conflicts.</p>'
  const p=semesterView.studentPlan()
  return '<div class=week29>'+semesterView.sheet(currentCalendar,a.name,'',p).svg+'</div>'
 })
}
function changes29(a,b){
 if(!asStudent(a,()=>solve(a.plan))||!asStudent(b,()=>solve(b.plan)))return '<p>Resolve incompatible groups first.</p>'
 return asStudent(a,()=>difference28(a,b))
}
function possible29(a,i,remove=-1){
 if(i<0||a.plan.includes(i)||a.pins?.[remove]||a.held29?.includes(remove))return null
 const base={...a,variant:null,plan:a.plan.filter(j=>j!==remove)}
 const result=asStudent(base,()=>addBundle(i,base.plan))
 if(result.why||!result.next||result.next.includes(remove)||sum(result.next)>cap28(a))return null
 const d={...base,plan:result.next,excluded:[...new Set([...(a.excluded||[]),...(remove<0?[]:[codes[remove]])])].filter(k=>!result.next.includes(codes.indexOf(k)))}
 if(validatePlan(d))return null
 return d
}
function propose29(a,i){
 const direct=possible29(a,i)
 if(direct)return {draft:direct,label:'Add '+courses[i][1]}
 const order=a.plan.filter(j=>!a.pins?.[j]).sort((m,n)=>Number(isRetake(a,m))-Number(isRetake(a,n))||Number(!!termFor(m,a.d))-Number(!!termFor(n,a.d))||unlockCount(codes[m],a)-unlockCount(codes[n],a))
 for(const j of order){
  const draft=possible29(a,i,j)
  if(draft)return {draft,label:'Swap out '+courses[j][1]}
 }
 // Try a multi-course change, retaining pinned meetings and the requested course.
 const forced=generate29({...a,plan:[...a.plan,i],excluded:(a.excluded||[]).filter(k=>k!==codes[i])},'balanced',[i])
 if(forced)return {draft:forced,label:'Rebuild around '+courses[i][1]}
 return null
}
function fallback29(a,missing){
 const list=asStudent(a,()=>available().filter(j=>j!==missing&&!a.plan.includes(j)&&!a.excluded?.includes(codes[j])&&!academicIssue(j,a.plan)).sort(priority))
 for(const j of list){
  const draft=possible29(a,j)
  if(draft)return {draft,label:'Instead add '+courses[j][1]}
 }
 for(const j of list){
  if(!termFor(j,a.d))continue
  const swap=propose29(a,j)
  if(swap)return {...swap,label:'Alternative · '+courses[j][1]+' · '+swap.label}
 }
 return null
}
function removal29(a,i){
 if(a.pins?.[i]||a.held29?.includes(i))return null
 const d={...a,variant:null,plan:a.plan.filter(j=>j!==i),excluded:[...new Set([...(a.excluded||[]),codes[i]])]}
 return d.plan.length&&validatePlan(d)?null:d
}
function alternateWeeks29(a){
 if(!a.plan.length)return []
 return asStudent(a,()=>{
  assigned=solve(a.plan)
  if(!assigned)return []
  const options=alternativePlans().slice(1)
  const chosen=new Set()
  for(const mode of ['group','days','gaps'])for(const option of options.slice().sort(rankBy(mode)).slice(0,2))chosen.add(option)
  return [...chosen].map(({solution})=>({...a,variant:{key:planSignature(a),groups:Object.fromEntries(a.plan.map(i=>[i,choiceCode(solution[i])]))}}))
 })
}
function visitKey29(a){return JSON.stringify([activeID,settings.revision,a.g,a.level,a.hours,a.d,a.pass,a.f,a.permissions,snapshot(a)])}
function appointment29(reset=false){
 if(!s||!editable())return
 const person=s,key=visitKey29(s)
 let v=visits29.get(person)
 if(reset||!v||v.key!==key){
  const current={...s,plan:s.plan.slice(),held29:[]}
  v={key,slot:0,slots:[current,generate29(s,'balanced')||current,generate29(s,'core29')||current],undo:[[],[],[]]}
  visits29.set(s,v)
 }
 const labels=['A · Draft trial','B · Retakes first','C · Core first']
 const panel=()=>dlg.querySelector('#visit29')
 const active=()=>v.slots[v.slot]
 function change(d){
  v.undo[v.slot].push(active());v.slots[v.slot]=d
  draw()
 }
 function preview(d,heading='Try this change'){
  const a=active(),target=panel().querySelector('.right29')
  panel().querySelector('#apply29').disabled=true
  target.innerHTML='<h3>'+esc(heading)+'</h3>'+changes29(a,d)+warnings29(d)+'<div class=row><button id=cancelTry29>Back</button><button class=primary id=take29>Keep in option '+String.fromCharCode(65+v.slot)+'</button></div>'+week29(d)
  target.querySelector('#cancelTry29').onclick=()=>draw()
  target.querySelector('#take29').onclick=()=>change(d)
  target.scrollIntoView({block:'nearest'})
 }
 function draw(){
  const a=active(),selected=a.plan,core=core29(a),failed=a.f.map(k=>codes.indexOf(k))
  const prior=asStudent(a,()=>available().filter(i=>termOf(i)>0&&termOf(i)<termNow(a)&&!isRetake(a,i)&&!passedSet(a).has(codes[i])).sort(priority))
  const early=asStudent(a,()=>available().filter(i=>earlyOption(i,a)).sort(priority))
  const rest=selected.filter(i=>!early.includes(i)&&!core.includes(i)&&!failed.includes(i)&&!prior.includes(i))
  const seen=new Set([...failed,...core,...prior,...rest])
  const more=asStudent(a,()=>available().filter(i=>!seen.has(i)&&!passedSet(a).has(codes[i])&&termOf(i)<=termNow(a)&&choices[a.d][i].length).sort(priority))
  const held=a.held29||[]
  const line=(i,k)=>{
   if(i<0)return '<p class=danger>'+esc(k)+' · Check course code</p>'
   const on=selected.includes(i),pin=a.pins?.[i],bad=on?'':asStudent(a,()=>reason(i,selected))||(sum(selected)+courses[i][7]>cap28(a)?'Workload ceiling':a.excluded?.includes(codes[i])?'Excluded by advisor':'Fits')
   const button=pin?'Locked':on?'Remove':bad==='Fits'?'Add':'Find options'
   const keep=on&&!pin?'<label class=keep29><input type=checkbox data-keep="'+i+'" '+(held.includes(i)?'checked':'')+'> Keep course</label>':''
   return '<div class="course29 '+(on?'on29':'')+'"><div><b>'+esc(courses[i][1])+'</b><small>'+esc(codes[i]+(early.includes(i)?' · Term '+termFor(i,a.d)+(courses[i][10]==='Online'?' · LMS':''):'')+' · '+courses[i][7]+' CH · '+(on?'Selected':bad))+'</small>'+keep+'</div><button data-item="'+i+'" '+(pin||held.includes(i)?'disabled':'')+'>'+button+'</button></div>'
  }
  const group=(heading,items,open=true)=>items.length?'<details '+(open?'open':'')+'><summary>'+heading+' · '+items.filter(i=>selected.includes(i)).length+' / '+items.length+'</summary>'+items.map((i,n)=>line(i,a.f[n])).join('')+'</details>':''
  const nav=labels.map((t,i)=>'<button data-slot="'+i+'" aria-pressed="'+(i===v.slot)+'">'+t+' · '+sum(v.slots[i].plan)+' CH</button>').join('')
  const missing=a.f.filter(k=>!selected.includes(codes.indexOf(k)))
  const alerts=missing.length?'<p class=notice>Retakes left out · '+esc(missing.join(', '))+'</p>':''
  const html='<div class="row nav29">'+nav+'<button id=side29>Compare</button><button id=reset29>Reset options</button></div><div class=columns29><section class=left29><button id=build29>Refill around kept courses</button>'+group('Retakes',failed)+group('Current term core',core)+group('Earlier core courses',prior)+group('Future courses available early',early)+group('Other selected',rest)+group('Other courses',more,false)+'</section><section class=right29><button id=weeks29>Same courses · Other times</button>'+alerts+changes29(person,a)+warnings29(a)+week29(a)+'</section></div><div class="row foot29"><small>Only Apply to draft changes the saved plan. Options stay in this tab.</small><button id=undo29 '+(!v.undo[v.slot].length?'disabled':'')+'>Undo trial</button><button class=primary id=apply29 '+(!selected.length?'disabled':'')+'>Apply to draft</button></div>'
  if(!dlg.open||!panel())modal('Plan together · '+esc(person.name)+' · '+cap28(a)+' CH limit','<div id=visit29></div>')
  panel().innerHTML=html
  const root=panel()
  for(const el of root.querySelectorAll('[data-keep]'))el.onchange=()=>{
   const i=+el.dataset.keep
   change({...a,held29:el.checked?[...held,i]:held.filter(j=>j!==i)})
  }
  root.querySelector('#weeks29').onclick=()=>{
   const choices=alternateWeeks29(a)
   if(!choices.length)return alert('No other meeting times found under the current locks and exclusions.')
   function show(n){
    preview(choices[n],'Same courses · Timetable '+(n+1)+' of '+choices.length)
    const next=document.createElement('button')
    next.textContent='Next timetable'
    next.onclick=()=>show((n+1)%choices.length)
    if(choices.length>1)root.querySelector('#cancelTry29').after(next)
   }
   show(0)
  }
  root.querySelector('#build29').onclick=()=>{
   const result=generate29(a,v.slot===2?'core29':'balanced')
   if(result)preview(result)
   else alert('No valid combination found. Check kept courses, locks and exclusions.')
  }
  for(const el of root.querySelectorAll('[data-slot]'))el.onclick=()=>{v.slot=+el.dataset.slot;draw()}
  for(const el of root.querySelectorAll('[data-item]'))el.onclick=()=>{
   const i=+el.dataset.item
   if(selected.includes(i)){
    const d=removal29(a,i)
    if(!d)return alert('Keep locked courses and corequisites together.')
    return preview(d)
   }
   const suggestion=propose29(a,i)||fallback29(a,i)
   if(!suggestion)return alert('No eligible change found within the credit ceiling and locked groups. Review prerequisites, choices and workload.')
   preview(suggestion.draft)
   root.querySelector('.right29 h3').textContent=suggestion.label
  }
  root.querySelector('#undo29').onclick=()=>{v.slots[v.slot]=v.undo[v.slot].pop();draw()}
  root.querySelector('#reset29').onclick=()=>{if(confirm('Reset all three options to the current draft and new suggestions?'))appointment29(true)}
  root.querySelector('#side29').onclick=()=>{
   root.querySelector('#side29').disabled=true
   root.querySelector('.columns29').innerHTML=v.slots.map((d,n)=>'<section><b>'+labels[n]+'</b>'+changes29(person,d)+week29(d)+'<button data-open="'+n+'">View option '+String.fromCharCode(65+n)+'</button></section>').join('')
   root.querySelector('.columns29').classList.add('compared29')
   root.querySelectorAll('[data-open]').forEach(el=>el.onclick=()=>{v.slot=+el.dataset.open;draw()})
   root.querySelector('#apply29').disabled=true
  }
  root.querySelector('#apply29').onclick=()=>{
   if(person!==s||visitKey29(s)!==v.key||!editable()||validatePlan(a)||sum(a.plan)>cap28(s))return alert('Check the updated student record before applying.')
   if(planApproval(s)==='Approved'&&!approvalStillApplies28(a)&&!confirm('This change requires a new overload approval. Continue?'))return
   const chosenPlan=JSON.parse(snapshot(a))
   Object.assign(s,chosenPlan)
   dlg.close();studentPage='courses';render();v.key=visitKey29(s)
  }
 }
 draw()
}
function roomConflicts29(c){
 const busy=new Map(),warnings=new Map()
 for(const r of timeRows(c.groups)){
  if(r.group==='Online Courses')continue
  const place=rowRoom(r,c)
  if(!place)continue
  const key=locationKey(r.group,r.code,''+r.day+r.start+r.len+r.type)
  for(let n=r.start;n<r.start+r.len;n++){
   const at=place.toUpperCase().replace(/\s+/g,'')+'|'+r.day+'|'+n
   if(!busy.has(at))busy.set(at,[])
   for(const other of busy.get(at)){
    if(other.r.code===r.code&&other.r.type===r.type&&other.r.start===r.start&&other.r.len===r.len)continue
    const msg=calDays[r.day]+' '+periods[Math.max(r.start,other.r.start)]+' · Check shared room '+place+' · '+other.r.code+' / '+r.code
    for(const k of [key,other.key]){
     if(!warnings.has(k))warnings.set(k,new Set())
     warnings.get(k).add(msg)
    }
   }
   busy.get(at).push({key,r})
  }
 }
 return warnings
}
function warnings29(a){
 if(!a.plan?.length)return ''
 const sol=asStudent(a,()=>solve(a.plan))
 if(!sol)return ''
 const warnings=new Set(),conflicts=roomConflicts29(currentCalendar),route=settings.routes29||{}
 const rows=a.plan.flatMap(i=>sol[i].times.map(t=>{
  const group=origin(sol[i],t).page,room=roomOf(group,codes[i],t)
  if(!room)warnings.add(codes[i]+' · '+timesText([t])+' · Room TBA')
  for(const msg of conflicts.get(locationKey(group,codes[i],t))||[])warnings.add(msg)
  return {...decode(t),room,building:route.buildings?.[room]}
 })).sort((x,y)=>x.day-y.day||x.start-y.start)
 for(let n=1;n<rows.length;n++){
  const from=rows[n-1],to=rows[n]
  if(from.day!==to.day||!from.building||!to.building||from.building===to.building)continue
  const minutes=route.times?.[[from.building,to.building].sort().join('|')]
  const gap=60*(to.start-from.start-from.len)
  if(gap===0||minutes>gap)warnings.add(calDays[to.day]+' · '+from.room+' → '+to.room+' · '+gap+' min available'+(minutes?' · '+minutes+' min walk':' · Check building change'))
 }
 return warnings.size?'<details class=warning29 open><summary>Location checks · '+warnings.size+'</summary>'+[...warnings].map(w=>'<small>'+esc(w)+'</small>').join('')+'</details>':''
}
function campus29(){
 if(!account.publisher)return
 const routes=settings.routes29||{}
 const lines=o=>Object.entries(o||{}).map(([k,v])=>k+'|'+v).join('\n')
 modal('Campus routes','<form class=batch id=route29><p>Enter verified locations only. Leave unknown routes blank. Walking times apply in both directions.</p><label>Room | Building<textarea rows=7 name=buildings placeholder="Room label | Building name">'+esc(lines(routes.buildings))+'</textarea></label><label>Building | Building | Minutes<textarea rows=5 name=times placeholder="Building name | Other building | Minutes">'+esc(lines(routes.times))+'</textarea></label><output class=danger></output><button class=primary>Publish campus routes</button></form>')
 const form=dlg.querySelector('form')
 form.onsubmit=async e=>{
  e.preventDefault()
  const routes={buildings:Object.create(null),times:Object.create(null)}
  try{
   for(const key of ['buildings','times'])for(const row of form.elements[key].value.split('\n').filter(x=>x.trim())){
    const parts=row.split('|').map(x=>x.trim())
    if(parts.some(x=>!x||x.length>60)||parts.length!==(key==='times'?3:2))throw Error('Check this row · '+row)
    const v=parts.pop()
    if(key==='times'&&(!Number.isInteger(+v)||+v<=0||+v>240||parts.some(p=>!Object.values(routes.buildings).includes(p))))throw Error('Check buildings and walking minutes · '+row)
    routes[key][parts.sort().join('|')]=key==='times'?+v:v
   }
   await publisher.save(schoolTerms,activeID,{...settings,routes29:routes});dlg.close()
  }catch(err){form.querySelector('output').textContent=err.message}
 }
}
function roomChanges29(a,c){
 return (a.meetings||[]).filter(([g,k,t])=>c.groups[g]?.[k]?.includes(t)&&roomOf(g,k,t,c)!==roomOf(g,k,t)).map(x=>x[1])
}
function scheduleDiff29(c){
 const groups=effectiveGroups(c)
 const changes=data.map(a=>{
  const rows=(a.meetings||[]).flatMap(([g,k,t])=>{
   const after=groups[g]?.[k]?.filter(u=>u[3]===t[3])||[]
   const line=(time,cal)=>timesText([time])+' · '+roomLabel(roomOf(g,k,time,cal))
   if(after.includes(t)&&roomOf(g,k,t,c)===roomOf(g,k,t))return []
   return [k+' · '+g+' · '+line(t,currentCalendar)+' → '+(after.map(u=>line(u,c)).join(' / ')||'No longer offered in this group')]
  })
  const selected=new Set((a.meetings||[]).map(([g,k])=>g+'|'+k))
  for(const pair of selected){
   const [g,k]=pair.split('|')
   for(const t of groups[g]?.[k]||[]){
    if(a.meetings.some(([page,code,u])=>g===page&&k===code&&t[3]===u[3]))continue
    rows.push(k+' · '+g+' · New meeting → '+timesText([t])+' · '+roomLabel(roomOf(g,k,t,c)))
   }
  }
  for(const k of a.lms||[])if(!groups['Online Courses']?.[k])rows.push(k+' · LMS → unavailable')
  return rows.length?'<details><summary>'+esc(a.name+' · '+a.id)+'</summary>'+rows.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':''
 }).join('')
 return changes?'<h3>Student meetings · Before → after</h3>'+changes:''
}
function dragOptions29(i,t){
 const original=assigned[i],other=t.endsWith('L'),busy=s.plan.reduce((mask,j)=>j===i?mask:mask|assigned[j].mask,0n)
 return opts(i).filter(o=>!(o.mask&busy)&&partKey(o,!other)===partKey(original,!other)&&o.times.some(u=>u[3]===t[3]&&u.slice(0,2)!==t.slice(0,2)))
}
function drop29(i,t,options){
 const lecture=t.endsWith('L')
 modal('Change group · '+esc(courses[i][1]),'<div class=batch><p>Choose a meeting to lock. The other courses stay in place. Sections and labs move together.</p>'+options.map((o,n)=>'<div class=item><div><b>'+esc(o.page)+'</b>'+o.times.map(u=>'<small>'+esc(timesText([u])+' · '+roomLabel(roomOf(origin(o,u).page,codes[i],u)))+'</small>').join('')+'</div><button data-move="'+n+'">Apply group</button></div>').join('')+'</div>')
 for(const b of dlg.querySelectorAll('[data-move]'))b.onclick=()=>{
  const o=options[b.dataset.move]
  if(!editable()||!dragOptions29(i,t).includes(o))return
  const lock=[...(s.pins[i]||['',''])]
  lock[lecture?0:1]=partKey(o,lecture)
  s.pins[i]=lock
  s.variant={key:planSignature(s),groups:Object.fromEntries(s.plan.map(j=>[j,choiceCode(j===i?o:assigned[j])]))}
  dlg.close();render()
 }
}
function mount29(left,right){
 const issues=warnings29(s)
 if(issues)right.querySelector('.studentOptions').insertAdjacentHTML('afterend',issues)
 if(s.stage==='Finalized')return
 const grid=right.querySelector('.studentWeek')
 const clear=()=>grid.querySelectorAll('.drop29').forEach(el=>el.remove())
 for(const item of grid.querySelectorAll('[data-time]')){
  const i=+item.dataset.meeting,t=item.dataset.time
  if(s.pins[i]?.[t.endsWith('L')?0:1])continue
  const options=dragOptions29(i,t)
  if(!options.length)continue
  item.draggable=true
  item.title+=' · Drag to another highlighted start time'
  item.ondragstart=e=>{
   e.dataTransfer.setData('text/plain',codes[i]);e.dataTransfer.effectAllowed='move'
   const targets=new Map()
   for(const o of options)for(const u of o.times.filter(x=>x[3]===t[3]&&x.slice(0,2)!==t.slice(0,2))){
    const slot=u.slice(0,2)
    if(!targets.has(slot))targets.set(slot,[])
    targets.get(slot).push(o)
   }
   for(const [slot,choices] of targets){
    const target=document.createElement('div')
    target.className='drop29';target.style.gridArea=(+slot[0]+2)+' / '+(+slot[1]+2)
    target.textContent=[...new Set(choices.map(o=>origin(o,t).label))].join(' / ')
    target.ondragover=ev=>{ev.preventDefault();ev.dataTransfer.dropEffect='move'}
    target.ondrop=ev=>{ev.preventDefault();clear();drop29(i,t,choices)}
    grid.append(target)
   }
  }
  item.ondragend=clear
 }
}
