let dashFilter='all',dashQuery='',dashRows=[]
const dashLabels={...queues27,omitted:'Missing retakes',noFit:'No timetable',overloads:'Overload decisions',rollover:'Semester review',under:'Underloaded',delay:'Graduation risk',eligible:'Overload eligible','Not planned':'Not planned',Draft:'Draft',Reviewed:'Reviewed',Finalized:'Finalized',risk:'At risk',affected:'Schedule changed',all:'Students',pending:'Plans to review',warning:'Active warnings',conflict:'Group conflicts',outside:'Outside group',missing:'Missing CGPAs',retake:'Failed courses',over:'Above standard limit',ready:'Scheduled'}
function dashboardState(a,index,cache){
 const hours=sum(a.plan||[]),warnings=warningCount(a)
 const key=JSON.stringify([a.d,a.level,a.plan,a.pins,a.avoidGroups,a.home,a.retake,a.f,a.variant])
 let result=cache.get(key)
 if(!result){
  const schedule=a.plan?.length?asStudent(a,()=>solve(a.plan)):null
  const report=schedule?groupReport(a,schedule):null
  result={parts:schedule?missingParts27(a,schedule):'',fit:!!schedule,exceptions:report?.rows||[]}
  cache.set(key,result)
 }
 const error=validatePlan(a)||result.parts,ready=result.fit&&!error,queue=queue27(a,error,result.exceptions)
 const blocked=result.exceptions.filter(r=>r.conflict),tags=riskTags(a)
 if(a.f.length&&a.f.every(k=>a.plan?.includes(codes.indexOf(k)))&&ready)tags.push('Retakes scheduled')
 return {a,index,hours,warnings,error,queue,exceptions:result.exceptions,blocked,tags,flags:{[queue]:true,noFit:!result.fit,omitted:a.f.some(k=>!a.plan?.includes(codes.indexOf(k))),overloads:['Pending','Submitted'].includes(planApproval(a)),rollover:!!a.rollover,under:!!a.plan?.length&&hours<cap28(a),delay:tags.includes("Delay risk"),eligible:a.g>=policy.qualify,[stageOf(a)]:true,risk:!!tags.length,affected:!!a.affected?.length,all:true,pending:!ready||stageOf(a)==='Draft'||!!a.rollover||!!planApproval(a)&&planApproval(a)!=='Approved',ready,warning:warnings>0,missing:warnings==='',outside:!!result.exceptions.length,conflict:!!blocked.length,retake:!!a.f.length,over:hours>policy.normal}}
}
function openDashboard(){dashLabels.eligible='Eligible for '+policy.extra+' CH'
 const cache=new Map()
 dashRows=data.map((a,i)=>dashboardState(a,i,cache))
 const count=f=>dashRows.filter(r=>r.flags[f]).length
 const cards=Object.keys(queues27).map(k=>'<button data-flag="'+k+'" onclick="dashSelect(this.dataset.flag)"><span>'+dashLabels[k]+'</span><strong>'+count(k)+'</strong><small>'+({attention:'Missing retakes or invalid plans',decision:'Review load or group exceptions',clearPlan:'Awaiting your final check',complete:'Locked plans'})[k]+'</small></button>').join('')
 const complete=data.length?Math.round(100*count('Finalized')/data.length):0
 document.getElementById('overview').innerHTML='<div class="row heading between"><div><h1>Advisor dashboard</h1><button class=primary onclick="groupWizard29()">Group planning</button><button onclick="quickReview29()">Quick review</button><button onclick="exportSummary()">Excel summary</button><small>'+esc([uploadPrefs.ta||account.name,uploadPrefs.home||'No preference'].join(' · '))+' · '+termName(currentCalendar)+'</small></div><div class=row><button onclick="dashAction(batchHome)">Batch plans</button><button class=primary onclick="dashAction(entry)">＋ Add student</button></div></div><div class="row completion"><b>'+complete+'% finalized</b><progress value="'+complete+'" max=100></progress></div><button id="dashboardMore" aria-expanded="false" aria-controls="dashboardOptions" onclick="toggleDashboardOptions()">Filters and tools</button><div id="dashboardOptions">'+backupInfo()+queueControls()+'</div><div class=dashCards>'+cards+'</div><div id=exceptions28 class=row></div><article><div class="row between dashTools"><h2 id=rosterCount>Student plans</h2><div class=row><input id=dashFind aria-label="Search dashboard" placeholder="Name, ID, course or group" type=search value="'+esc(dashQuery)+'" oninput="dashQuery=this.value;dashList()"><select aria-label="Filter dashboard" id=dashPick onchange="dashSelect(this.value)">'+Object.entries(dashLabels).map(([k,v])=>'<option value="'+k+'">'+(k==='all'?'All students':v)+' ('+count(k)+')</option>').join('')+'</select></div></div><div id=dashTable></div><p class=entrynote style="padding:0 20px">Group conflicts show overlaps avoided by changing groups. Missing CGPA history is counted separately from active warnings. Scheduled plans still need advisor review.</p></article>'
 dashList()
}
function dashSelect(f){dashFilter=f;dashList()}
function dashList(){
 document.querySelectorAll('[data-flag]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.flag===dashFilter)))
 dashPick.value=dashFilter
 const scope=dashRows.filter(({a})=>matchesQueue(a)&&[a.name,a.id,a.home,a.retake,a.d,cohort(a),...(a.plan||[]).flatMap(i=>[codes[i],courses[i][1]]),...(a.meetings||[]).map(x=>x[0])].join(' ').toLowerCase().includes(dashQuery.trim().toLowerCase()))
 dashboard28(scope)
 const matched=scope.filter(r=>r.flags[dashFilter])
 if(queueFilter25.sort)matched.sort((x,y)=>((x.a.modified||0)-(y.a.modified||0))*(queueFilter25.sort==='Newest first'?-1:1))
 else matched.sort((x,y)=>Object.keys(queues27).indexOf(x.queue)-Object.keys(queues27).indexOf(y.queue)||Number(y.flags.risk)-Number(x.flags.risk)||y.warnings-x.warnings)
 reviewIDs25=matched.map(r=>r.a.id)
 rosterCount.textContent='Student plans · '+matched.length
 dashTable.innerHTML=matched.length?'<div class="dashLine dashHead"><span>Student</span><span>CGPA</span><span>Warnings</span><span>Plan</span><span>Group check</span><span>Actions</span></div>'+matched.map(({a,index,hours,warnings,blocked,exceptions,flags,tags,queue,error})=>{
  const label=blocked.length?blocked.map(r=>codes[r.i]).join(', ')+' · conflict':exceptions.length?exceptions.length+' outside group':!a.home&&!a.retake?'No preference':flags.ready?'Within preferences':'Check plan'
  return '<div class=dashLine><div><b>'+esc(a.name)+'</b><small>'+esc([queues27[queue],error,planLabel(a),a.modified?new Date(a.modified).toLocaleDateString():'',...tags,...(a.affected||[])].filter(Boolean).join(' · '))+'</small><small>'+esc([a.id,cohort(a),a.home].filter(Boolean).join(' · '))+'</small></div><span><em>CGPA </em>'+a.g.toFixed(2)+'</span><button class="smallbtn '+(warnings>0?'hasWarning':'')+'" onclick="dashOpen('+index+',warningEditor)">'+(warnings===''?'Review':warnings+' active')+'</button><div><b>'+(flags.ready?hours+' / '+asStudent(a,limit)+' CH':'Review plan')+'</b><small>'+[a.plan?.length||0]+' courses'+(a.f.length?' · '+a.f.length+' failed':'')+'</small></div><button class="plain '+(blocked.length?'hasWarning':'')+'" onclick="dashOpen('+index+',allocation)">'+esc(label)+'</button><div class=row><button onclick="dashOpen('+index+')" class=smallbtn>Open</button>'+(flags.ready?'<button class=smallbtn onclick="dashOpen('+index+',comparePlans)">Compare</button>':'')+'</div></div>'
 }).join(''):'<div class=foot>'+(data.length?'No matches. <button class=plain onclick="dashQuery=dashboardEmpty();dashSelect(\'all\')">Clear filters</button>':'Add a student or upload statements in Batch plans to get started.')+'</div>'
}
function dashboardEmpty(){dashQuery='';dashFilter='all';for(const key in queueFilter25)queueFilter25[key]='';openDashboard();return ''}
function dashAction(fn){showGuide(false);fn()}
function dashOpen(i,fn){showGuide(false);choose(i);if(fn)fn()}
function planSignature(a){return JSON.stringify([activeID,a.d,a.level,a.home,a.retake,a.f,a.avoidGroups,a.plan,a.pins||{}])}
function savedVariant(plan){
 const saved=s.variant
 if(!saved||saved.key!==planSignature(s)||plan.length!==s.plan.length||plan.some((i,j)=>i!==s.plan[j]))return null
 const answer={};let busy=0n
 for(const i of plan){
  const o=opts(i).find(v=>choiceCode(v)===saved.groups[i])
  if(!o||o.mask&busy)return null
  answer[i]=o;busy|=o.mask
 }
 return answer
}
function choiceCode(o){return o.page+'|'+o.times.join(',')}
function weekStats(mask){
 let days=0,gaps=0,early=0,finish=0
 for(let d=0;d<6;d++){
  const n=Number((mask>>BigInt(8*d))&255n)
  if(!n)continue
  days++
  if(n&1)early++
  const end=32-Math.clz32(n)
  finish=Math.max(end,finish)
  gaps+=end-(31-Math.clz32(n&-n))-n.toString(2).replaceAll('0','').length
 }
 return {days,gaps,early,finish}
}
function describeChoice(i,o){
 const target=o.page==='Common Courses'?'':preferredFor(s,i)
 const parts=[true,false].map(flag=>o.times.find(t=>t.endsWith('L')===flag)).filter(Boolean)
 return {o,off:target?parts.filter(t=>origin(o,t).page!==target).length:0,split:+!!o.split}
}
function describePlan(solution){
 let busy=0n,off=0,split=0
 for(let i of s.plan){const info=describeChoice(i,solution[i]);busy|=info.o.mask;off+=info.off;split+=info.split}
 return {solution,off,split,...weekStats(busy)}
}
const ranks={group:['off','split','days','gaps','early','finish'],days:['days','gaps','off','early','split','finish'],gaps:['gaps','days','off','split','early','finish'],early:['early','days','gaps','off','split','finish']}
function rankBy(mode){return (a,b)=>{for(const k of ranks[mode])if(a[k]!==b[k])return a[k]-b[k];return 0}}
function alternativePlans(){
 const all=new Map()
 function add(solution){
  const id=s.plan.map(i=>solution[i].times.slice().sort().join(',')).join('|')
  if(!all.has(id))all.set(id,describePlan(solution))
 }
 add(assigned)
 const auto=asStudent({...s,variant:null},()=>solve(s.plan))
 if(auto)add(auto)
 const domains=s.plan.map(i=>{
  const seen=new Set(),list=opts(i).map(o=>describeChoice(i,o)).sort((a,b)=>a.off-b.off||a.split-b.split).filter(({o})=>{
   const k=o.times.slice().sort().join(',')
   if(seen.has(k))return false
   seen.add(k);return true
  })
  return {i,list}
 }).sort((a,b)=>a.list.length-b.list.length)
 // Include single-course substitutions before the bounded multi-course search.
 for(const {i,list} of domains){
  const busy=s.plan.reduce((n,j)=>j===i?n:n|assigned[j].mask,0n)
  for(const {o} of list)if(!(o.mask&busy))add({...assigned,[i]:o})
 }
 let beam=[{busy:0n,solution:{},off:0,split:0}]
 for(const {i,list} of domains){
  const next=[]
  for(const state of beam)for(const {o,off,split} of list){
   if(o.mask&state.busy)continue
   const busy=state.busy|o.mask
   next.push({busy,solution:{...state.solution,[i]:o},off:state.off+off,split:state.split+split,...weekStats(busy)})
  }
  if(next.length<=240)beam=next
  else{
   const keep=new Set()
   if(s.preferences){
    for(const state of next)Object.assign(state,fitScore(state.solution))
    for(const item of next.sort(compareFit).slice(0,60))keep.add(item)
   }
   for(const mode of Object.keys(ranks))for(const item of next.sort(rankBy(mode)).slice(0,60))keep.add(item)
   beam=[...keep]
  }
 }
 for(const v of beam)add(v.solution)
 return [...all.values()]
}
let comparison=[],compareKey=''
function comparePlans(){if(!editable())return;
 if(!s?.plan.length)return modal('Compare timetables','<p>Select courses first.</p>')
 compareKey=planSignature(s)
 comparison=alternativePlans()
 modal('Compare timetables','<div class=batch><p><b>'+esc(s.name)+'</b> · '+s.plan.length+' courses · '+sum(s.plan)+' CH</p><p class=entrynote>Every option keeps the same courses and manual choices. Your current plan stays in place until you apply an option. Other groups can be used to reduce days or gaps.</p><label>Prioritize<select onchange="compareList(this.value)"><option value=group>Preferred groups</option><option value=days>Fewer class days</option><option value=gaps>Fewer gap hours</option><option value=early>Fewer 8:30 starts</option></select></label><div id=optionList></div><div class="row bottom"><button onclick="dlg.close()">Keep current plan</button>'+(s.variant?'<button onclick="delete s.variant;dlg.close();render()">Return to automatic</button>':'')+'</div></div>')
 compareList('group');dlg.scrollTop=0
}
function compareList(mode){
 const list=[comparison[0],...comparison.slice(1).sort(rankBy(mode)).slice(0,2)]
 optionList.innerHTML=list.map((v,n)=>{
  const changed=s.plan.filter(i=>choiceCode(v.solution[i])!==choiceCode(assigned[i]))
  const outside=groupReport(s,v.solution).rows
  const meetings=s.plan.flatMap(i=>v.solution[i].times.map(t=>({i,t,source:origin(v.solution[i],t).page}))).sort((a,b)=>a.t.localeCompare(b.t))
  return '<div class=optionCard><div class="row between"><b>'+(n?'Option '+n:'Current plan')+'</b>'+(n?'<button class="primary smallbtn" onclick="applyAlternative('+comparison.indexOf(v)+')">Apply option '+n+'</button>':'<span class=tag>Selected</span>')+'</div>'+miniWeek(v.solution)+'<div class=stats17>'+[v.days+' days',v.gaps+' gap hours',v.early+' early starts',outside.length+' outside group'].map(t=>'<span>'+t+'</span>').join('')+'</div>'+(changed.length?'<small>Changes · '+changed.map(i=>codes[i]+' → '+esc(v.solution[i].label)).join(' · ')+'</small>':'')+(outside.length?'<small>Outside preferences · '+outside.map(r=>codes[r.i]).join(', ')+'</small>':'')+'<details><summary>Weekly meetings</summary>'+meetings.map(({i,t,source})=>'<div class=slot17><b>'+codes[i]+'</b><span>'+timesText([t])+'</span><span>'+esc(source+' · '+roomLabel(roomOf(source,codes[i],t)))+'</span></div>').join('')+'</details></div>'
 }).join('')+(list.length===1?'<p>No different conflict-free times found. Check manual choices in Choose groups.</p>':'<small>Showing up to two alternatives. LMS courses use no class time. Gaps are free hours between meetings on the same day.</small>')
}
function applyAlternative(index){if(!editable())return;
 if(compareKey!==planSignature(s)||!comparison[index])return comparePlans()
 const solution=comparison[index].solution
 s.variant={key:compareKey,groups:Object.fromEntries(s.plan.map(i=>[i,choiceCode(solution[i])]))}
 dlg.close();render()
}
function toggleDashboardOptions(){
 const button=document.getElementById('dashboardMore')
 button.setAttribute('aria-expanded',String(button.getAttribute('aria-expanded')!=='true'))
}
