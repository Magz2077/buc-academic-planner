// Dashboard, batch review and the student checklist share the same decisions.
const queues27={attention:'Needs attention',decision:'Needs decision',clearPlan:'Ready to finalize',complete:'Finalized'}
function missingParts27(a,solution){
 if(!solution)return 'No compatible timetable'
 for(const i of a.plan){
  const o=solution[i]
  if(o.online)continue
  const expected=new Set(choices[a.d][i].flatMap(x=>x.times.map(t=>t.at(-1))))
  if(!o.times.length)return codes[i]+' · Missing meeting'
  for(const type of expected)if(!o.times.some(t=>t.endsWith(type)))return codes[i]+' · Missing '+({L:'lecture',T:'section',B:'lab'})[type]
 }
 return ''
}
function reasons27(a,exceptions){
 const room=cap28(a)-sum(a.plan||[])
 return [room>0&&room+' CH unused',room<0&&'Above recovery workload',exceptions.length&&exceptions.length+' outside group',
  a.f?.some(k=>!a.plan.includes(codes.indexOf(k)))&&retakeNote28(a),a.affected?.length&&'Schedule changed',a.rollover&&'Semester review',
  planApproval(a)&&planApproval(a)!=='Approved'&&'Overload '+planApproval(a)].filter(Boolean)
}
function queue27(a,error,exceptions){
 if(error||a.f?.some(k=>!a.plan?.includes(codes.indexOf(k)))&&a.stage!=='Reviewed'&&a.stage!=='Finalized')return 'attention'
 if(stageOf(a)==='Finalized'&&!finalProblem(a))return 'complete'
 return finalProblem(a)||sum(a.plan)>cap28(a)||stageOf(a)!=='Reviewed'&&reasons27(a,exceptions).length?'decision':'clearPlan'
}
function checks27(a){
 return asStudent(a,()=>{
  const plan=a.plan||[],sol=plan.length?solve(plan):null
  const exceptions=sol?groupReport(a,sol).rows:[]
  const used=sum(plan),academic=[],electives=[],seen=[]
  for(const i of plan){
   const why=academicIssue(i,seen,a)
   if(why)(termOf(i)?academic:electives).push(codes[i]+' · '+why)
   seen.push(i)
  }
  const checks=[
   [used+' / '+limit()+' CH',used>limit()?'Credit limit exceeded':''],
   ['Prerequisites and corequisites',academic[0]||missingCoreq(a,plan)],
   ['Elective eligibility',electives[0]],
   ['Timetable conflicts',!sol?'Select compatible courses and groups':''],
   ['Required lectures, sections and labs',missingParts27(a,sol)],
   ['Overload approval',planApproval(a)&&planApproval(a)!=='Approved'?'Record university approval in Overview':''],
   ['Plan and semester review',finalProblem(a)|| (used>cap28(a)?'Above recovery ceiling · review planning mode':'')]
  ]
  return {checks,exceptions,block:checks.find(x=>x[1])?.[1]||'',notes:reasons27(a,exceptions)}
 })
}
function decision27(a){
 const c=checks27(a)
 return c.block||(a.stage!=='Reviewed'&&c.notes.length?'Review individually · '+c.notes.join(' · '):'')
}
function roster27(){
 if(!reviewIDs25.includes(s?.id))return data
 const byID=new Map(data.map(a=>[a.id,a]))
 return reviewIDs25.map(id=>byID.get(id)).filter(Boolean)
}
function advance27(){
 const list=roster27(),n=list.indexOf(s)
 const next=[...list.slice(n+1),...list.slice(0,n)].find(a=>a.stage!=='Finalized')
 if(next)choose(data.indexOf(next))
 else dashboardTab.click()
 window.scrollTo(0,0)
}
function finalize27(mode){
 if(!editable())return
 const a=s,c=checks27(a)
 const rows=c.checks.map(([name,error])=>'<div class="check27 '+(error?'danger':'')+'"><b>'+(error?'× ':'✓ ')+esc(name)+'</b>'+ (error?'<small>'+esc(error)+'</small>':'')+'</div>').join('')
 const notes=c.notes.length?'<p class=notice>'+esc(c.notes.join(' · '))+'</p>':''
 const exceptions=warnings29(a)+c.exceptions.map(r=>'<p><b>'+esc(courses[r.i][1])+'</b> · '+esc(assigned[r.i].page)+reasonsHTML(r)+'</p>').join('')
 const btn={stay:'Finalize',next:'Finalize &amp; next',print:'Finalize, print &amp; next'}[mode]
 modal('Final checks','<div class=batch><b>'+esc(a.name+' · '+a.id)+'</b>'+rows+notes+exceptions+
 (c.notes.length?'<label><input type=checkbox id=ack27> I reviewed the exceptions and course load.</label>':'')+
 '<div class="row bottom"><button onclick="dlg.close()">Back</button><button class=primary id=finish27>'+btn+'</button></div></div>')
 dlg.scrollTop=0
 const finish=dlg.querySelector('#finish27'),ack=dlg.querySelector('#ack27')
 finish.disabled=!!(c.block||ack)
 if(ack)ack.onchange=()=>finish.disabled=!!c.block||!ack.checked
 finish.onclick=async()=>{
  if(a!==s||checks27(a).block||ack&&!ack.checked)return
  finish.disabled=true
  const updated={stage:'Finalized',modified:Date.now(),affected:[]}
  if(!await saveRecords(data.map(x=>x===a?{...a,...updated}:x))){
   finish.disabled=false;return alert('Save failed. Plan remains unlocked.')
  }
  Object.assign(a,updated)
  if(a!==s)return
  dlg.close();render()
  if(mode==='next')advance27()
  if(mode==='print')previewPlan(true)
 }
}
function batchResults27(list,skipped=[],kept=[]){
 if(!list.length)return alert('Select students first.')
 selectedIDs=new Set(list.map(a=>a.id))
 const cache=new Map(),groups={attention:[],decision:[],clearPlan:[],complete:[]}
 for(const a of list){
  const r=dashboardState(a,data.indexOf(a),cache)
  const k=kept.includes(a.id)?'attention':r.queue
  const note=kept.includes(a.id)?'Generation failed · Existing plan kept':r.error||reasons27(a,r.exceptions).join(' · ')
  groups[k].push({a,note})
 }
 const section=Object.entries(groups).map(([key,items])=>'<details '+(items.length&&key!=='complete'&&key!=='clearPlan'?'open':'')+'><summary>'+queues27[key]+' · '+items.length+'</summary>'+items.map(({a,note})=>'<div class=item><span>'+esc(a.name+' · '+a.id+' · '+sum(a.plan||[])+' CH')+'<small>'+esc(note)+'</small></span><button onclick="choose('+data.indexOf(a)+')">Open</button></div>').join('')+'</details>').join('')
 const rows=Object.values(groups).flat()
 reviewIDs25=rows.map(r=>r.a.id)
 modal('Batch results','<div class=batch><p>'+list.length+(list.length===1?' student':' students')+' · '+rows.filter(r=>r.a.plan?.length).length+' with courses · '+skipped.length+(skipped.length===1?' statement':' statements')+' skipped</p>'+skipped.map(([file,why])=>'<p class=notice>'+esc(file+' · '+why)+'</p>').join('')+section+'<div class="row bottom"><button onclick="quickReview29(chosen())">Quick review</button><button onclick="batchHome()">Batch plans</button><button onclick="bulkReview()">Finalize selected</button><button onclick="exportSetup()">Combined PDF</button><button class=primary onclick="reviewNext(true)">Review next student</button></div></div>')
 dlg.scrollTop=0
}
function autoPlan27(){
 if(!s)return entry()
 if(!editable())return
 const draft={...s,variant:null,mode:s.mode||'balanced',preferences:s.preferences||defaultPrefs29()}
 draft.plan=asStudent(draft,best)
 if(!draft.plan.length||s.plan.some(i=>s.pins?.[i]&&!draft.plan.includes(i))||validatePlan(draft))return alert('No eligible plan found. Check locked courses and excluded groups. Your plan was kept.')
 asStudent(draft,optimize)
 Object.assign(s,draft)
 studentPage='courses';render()
}
function badge27(i,report){
 const o=assigned[i],row=report.rows.find(r=>r.i===i)
 const type=o.online?'lms':row?'away':isRetake(s,i)?'repeat':'home'
 const label=o.online?'LMS':o.page+(row?row.conflict?' · Conflict avoided':row.unavailable?' · Preferred unavailable':' · Outside group':isRetake(s,i)?' · Retake':'')
 return '<span class="badge27 '+type+'">'+esc(label)+(s.pins?.[i]?' · Locked':'')+'</span>'
}
function mountDesk27(left,right){
 const locked=s.stage==='Finalized',report=groupReport(s,assigned),room=cap28(s)-sum(s.plan)
 const who=esc([s.name,groupNames(s)||'No preference',s.g.toFixed(2)+' CGPA',warningCount(s)===''?'Check warnings':warningCount(s)+' warnings'].join(' · '))
 const bottom=document.createElement('div')
 bottom.className='actions27 row'
 bottom.innerHTML='<small>'+who+'</small><button onclick="shortfall()">'+sum(s.plan)+' / '+cap28(s)+' CH'+(room>0?' · '+room+' unused':'')+'</button>'+
 (locked?'<button onclick="advance27()">Next unfinished</button>':'<button id=save27>Save draft</button><button onclick="finalize27(\'print\')">Finalize, print &amp; next</button><button class=primary onclick="finalize27(\'next\')">Finalize &amp; next</button>')
 app.append(bottom)
 const save=bottom.querySelector('#save27')
 if(save)save.onclick=async()=>{
  const a=s
  if(!editable())return
  save.disabled=true
  const updated={stage:'',modified:Date.now()}
  if(!await saveRecords(data.map(x=>x===a?{...a,...updated}:x))){save.disabled=false;return alert('Could not save draft. Check storage and try again.')}
  Object.assign(a,updated);render()
  app.querySelector('#save27').textContent='Draft saved'
 }
 const list=document.createElement('div')
 list.className='list27'
 const panels=[...left.querySelectorAll('details')]
 const wasOpen=panels.map(x=>x.open)
 list.append(...panels)
 left.querySelector('.panel').after(list)
 list.insertAdjacentHTML('beforebegin','<div class="filters27"><input type=search aria-label="Find course" placeholder="Name or code"><select aria-label="Course filter"><option value="">All courses</option><option value=on>Selected</option><option value=fit>Fits now</option><option value=early>Future courses available early</option><option value=failed>Retakes</option><option value=elective>Electives</option></select></div>')
 const input=left.querySelector('input[type=search]'),pick=left.querySelector('select')
 const filter=()=>{
  const q=input.value.trim().toLowerCase(),k=pick.value
  for(const el of list.querySelectorAll('[data-course]')){
   const i=+el.dataset.course,on=s.plan.includes(i)
   el.hidden=!(codes[i]+' '+courses[i][1]).toLowerCase().includes(q)||!!k&&!({on,early:k==="early"&&earlyOption(i),fit:!on&&!el.dataset.reason,failed:isRetake(s,i),elective:!!poolFor(s.d,codes[i])})[k]
  }
  panels.forEach((x,n)=>{
   x.hidden=!!(q||k)&&!x.querySelector('[data-course]:not([hidden])')
   x.open=q||k?!x.hidden:wasOpen[n]
  })
 }
 input.oninput=pick.onchange=filter
 for(const i of s.plan){
  const el=list.querySelector('[data-course="'+i+'"] .end')
  if(el)el.innerHTML=badge27(i,report)
 }
 for(const item of right.querySelectorAll('[data-meeting]')){
  const i=+item.dataset.meeting
  item.onclick=()=>quick27(i)
  item.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();quick27(i)}}
 }
 right.insertAdjacentHTML('beforeend','<div class="chips27">'+s.plan.map(i=>'<button onclick="quick27('+i+')">'+esc(courses[i][1])+badge27(i,report)+'</button>').join('')+'</div>')
 if(room>0)left.querySelector('.panel').insertAdjacentHTML('afterend','<button class=room27 onclick="shortfall()">'+room+' CH unused · Find courses or replacements</button>')
}
function quick27(i){
 const o=assigned[i],pin=s.pins?.[i],locked=s.stage==='Finalized'
 if(!o)return
 const button=(action,label)=>'<button onclick="'+action+'">'+label+'</button>'
 const meetings=o.times.map(t=>'<p>'+esc(timesText([t]).replace('Tutorial','Section')+' · '+origin(o,t).page+' · '+roomLabel(roomOf(origin(o,t).page,codes[i],t)))+'</p>').join('')
 const changes=[partKey(o,true)&&button('pickGroups('+i+',0)','Change lecture'),partKey(o,false)&&button('pickGroups('+i+',1)','Change section / lab'),
 !o.online&&button('compatible27('+i+')','Find compatible groups'),
 button('lock27('+i+')',pin?'Unlock course':'Lock course'),
 !pin&&button('replace27('+i+')','Replace course'),!pin&&button('dlg.close();toggle('+i+')','Remove course')].filter(Boolean)
 modal(esc(courses[i][1]),'<div class=batch>'+badge27(i,groupReport(s,assigned))+meetings+(locked?'<p>Reopen the plan to edit.</p>':'<div class=row>'+changes.join('')+'</div>')+'</div>')
}
function lock27(i){
 if(!editable())return
 if(s.pins[i])delete s.pins[i]
 else s.pins[i]=[partKey(assigned[i],true),partKey(assigned[i],false)]
 delete s.variant;dlg.close();render()
}
function replace27(j){
 if(!editable()||s.pins?.[j])return
 const rest=s.plan.filter(i=>i!==j)
 const list=available().filter(i=>{
  if(s.plan.includes(i))return false
  const b=addBundle(i,rest)
  return !b.why&&!b.next.includes(j)&&!validatePlan({...s,variant:null,plan:b.next})
 }).sort(priority)
 modal('Replace '+esc(courses[j][1]),'<div class=batch><p>Compatible with the remaining courses and locked groups.</p>'+(list.map(i=>'<div class=item><span>'+esc(codes[i]+' · '+courses[i][1])+'<small>'+courses[i][7]+' CH</small></span><button onclick="swapCourse('+i+','+j+')">Replace</button></div>').join('')||'<p>No eligible replacement fits this plan.</p>')+'</div>')
 dlg.scrollTop=0
}
function compatible27(i){
 const busy=s.plan.reduce((m,j)=>j===i?m:m|assigned[j].mask,0n)
 const alternatives=opts(i).filter(o=>!(busy&o.mask)&&o!==assigned[i]).sort((a,b)=>describeChoice(i,a).off-describeChoice(i,b).off)
 modal('Compatible groups','<div class=batch><p>'+esc(courses[i][1])+' · Other meetings will stay in place. Applying a group locks this course.</p>'+(alternatives.map((o,n)=>'<div class=item><span>'+esc(o.page)+'<small>'+esc(o.times.map(t=>timesText([t])+' · '+roomLabel(roomOf(origin(o,t).page,codes[i],t))).join(' · '))+'</small></span><button data-option="'+n+'">Apply group</button></div>').join('')||'<p>No other group fits. Check course locks or open Choose groups.</p>')+'</div>')
 dlg.scrollTop=0
 for(const btn of dlg.querySelectorAll('[data-option]'))btn.onclick=()=>{
  if(!editable())return
  const o=alternatives[btn.dataset.option]
  s.pins[i]=[partKey(o,true),partKey(o,false)]
  s.variant={key:planSignature(s),groups:Object.fromEntries(s.plan.map(j=>[j,choiceCode(j===i?o:assigned[j])]))}
  dlg.close();render()
 }
}
// Reduce an infeasible schedule to a set of courses that cannot coexist.
function conflictSet27(draft){
 return asStudent(draft,()=>{
  let core=draft.plan.slice()
  for(const i of draft.plan){
   const rest=core.filter(j=>j!==i)
   if(!solve(rest))core=rest
  }
  return core
 })
}
function conflict27(draft){
 const core=conflictSet27(draft),examples=[]
 asStudent(draft,()=>{
  for(const i of core)for(const j of core){
   if(i>=j||examples.length)continue
   const left=opts(i),right=opts(j)
   for(const a of left){
    const b=right.find(v=>a.mask&v.mask)
    if(!b)continue
    const t=a.times.find(t=>mask([t])&b.mask),u=b.times.find(v=>mask([t])&mask([v]))
    for(const [n,o,time] of [[i,a,t],[j,b,u]])examples.push(courses[n][1]+' · '+origin(o,time).page+' · '+timesText([time]).replace('Tutorial','Section'))
    break
   }
  }
 })
 const panel=document.createElement('div')
 panel.className='resolve27'
 panel.innerHTML='<b>'+esc(core.map(i=>codes[i]+' '+courses[i][1]).join(' + '))+' cannot fit together</b>'+
 (examples.length?'<small>Overlapping meetings</small>'+examples.map(x=>'<div>'+esc(x)+'</div>').join(''):'<div>Check excluded groups and the available combinations.</div>')
 const edits=[...dlg.querySelectorAll('select[data-index]')].filter(el=>el.value&&el.value!==s.pins?.[el.dataset.index]?.[el.dataset.part])
 function suggest(label,apply){
  const row=document.createElement('div'),button=document.createElement('button')
  row.className='row';button.textContent='Apply solution';button.onclick=()=>{apply();checkGroups(false)}
  row.append(label,button);panel.append(row)
 }
 edits.sort((a,b)=>fixRank28(a)-fixRank28(b))
 for(const el of edits){
  const i=+el.dataset.index,k=+el.dataset.part
  if(!core.includes(i))continue
  const copy=structuredClone(draft.pins)
  copy[i][k]=s.pins?.[i]?.[k]||''
  if(!copy[i].some(Boolean))delete copy[i]
  const sol=asStudent({...draft,pins:copy},()=>solve(draft.plan))
  if(!sol)continue
  const key=partKey(sol[i],k===0),option=[...el.options].find(o=>o.value===key)
  if(option&&key!==el.value)suggest(codes[i]+' · '+option.textContent,()=>el.value=key)
 }
 if(!panel.querySelector('button')&&edits.length)suggest('Undo new group choices and keep existing locks',()=>edits.forEach(el=>el.value=s.pins?.[el.dataset.index]?.[el.dataset.part]||''))
 for(const i of core.filter(i=>!s.pins?.[i]).sort((a,b)=>Number(!!termOf(a))-Number(!!termOf(b)))){
  const button=document.createElement('button')
  button.textContent='Find replacement · '+codes[i]
  button.onclick=()=>{if(confirm('Discard unsaved group edits and find a replacement?'))replace27(i)}
  panel.append(button)
  if(termOf(i)){
   const drop=document.createElement('button')
   drop.textContent='Remove '+codes[i]+' as last resort'
   drop.onclick=()=>{if(confirm('Discard the group edits and remove '+courses[i][1]+' from this plan?')){dlg.close();toggle(i)}}
   panel.append(drop)
  }
 }
 groupMsg.replaceChildren(panel)
}
