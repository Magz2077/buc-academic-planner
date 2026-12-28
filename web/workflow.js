const priorPlans=new Map()
function stageOf(a){return a.plan?.length?a.stage||'Draft':'Not planned'}
function editable(a=s){
 if(a?.stage!=='Finalized')return true
 alert('Reopen the finalized plan for '+a.name+' before editing.')
 return false
}
function snapshot(a){
 const {mode="balanced",avoidGroups=[],excluded=[],recoveryLoad=null,plan=[],pins={},home='',retake='',request=0,variant=null,preferences=null}=a
 return JSON.stringify({mode,avoidGroups,excluded,recoveryLoad,plan,pins,home,retake,request,variant,preferences})
}
function trackPlans(){
 for(const a of data){
  const key=JSON.stringify([activeID,a.id]),now=snapshot(a),previous=priorPlans.get(key)
  if(previous&&previous!==now){
   a.versions=[{when:Date.now(),state:JSON.parse(previous)},...(a.versions||[])].slice(0,15)
   a.stage='';a.modified=Date.now();if(!approvalStillApplies28(a))delete a.overload
  }
  priorPlans.set(key,now)
  if(!a.plan?.length){a.meetings=[];a.lms=[];delete a.tracked;continue}
  if(previous!==now||!a.meetings){
   const sol=asStudent(a,()=>solve(a.plan))
   if(sol)a.lms=a.plan.filter(i=>sol[i].online).map(i=>codes[i])
   if(sol)a.meetings=a.plan.flatMap(i=>sol[i].times.map(t=>[origin(sol[i],t).page,codes[i],t]))
   delete a.tracked
  }
 }
}
function changeStage(stage){
 if(stage&& !dashboardState(s,0,new Map()).flags.ready)return alert('Resolve academic or timetable issues first.')
 if(stage==='Finalized'&&checks27(s).block)return alert(checks27(s).block)
 if(stage==='Reviewed'){
  const c=checks27(s)
  if(c.notes.length&&!confirm(c.notes.concat(c.exceptions.map(r=>courses[r.i][1]+' · '+assigned[r.i].page)).join('\n')+'\nConfirm you reviewed these items?'))return
 }

 s.stage=stage;s.modified=Date.now()
 if(stage)s.affected=[]
 render()
}
function workflowBar(){
 const fit=fitScore(assigned),stage=stageOf(s),locked=stage==='Finalized'
 gen.disabled=locked
 return '<article class="workflow"><div class="row"><strong class=tag>'+stage+'</strong>'+
 (locked?'<button onclick="changeStage(\'\')">Reopen</button>':s.plan.length?'<button onclick="changeStage(\'Reviewed\')">Mark reviewed</button><button onclick="finalize27(\'stay\')">Finalize</button>':'')+
 '</div><div class=row>'+
 (s.preferences?'<small>'+fit.campus+' campus days · '+fit.breaks+' gap hours · '+fit.avoid+' avoided slots still used</small>':'')+
 (s.affected?.length?'<b class=danger>Review changes · '+esc(s.affected.join(', '))+'</b>':'')+'</div></article>'
}
function historyView(){
 const versions=s.versions||[]
 modal('Plan history','<div class=batch><p>Current · '+s.plan.map(i=>codes[i]).join(', ')+' · '+sum(s.plan)+' CH</p>'+ (versions.map(({state:v,when},j)=>{
  const diff=(a,b)=>a.filter(i=>!b.includes(i)).map(i=>codes[i]).join(', ')||'—'
  return '<div class=item><div><b>'+new Date(when).toLocaleString()+' · '+sum(v.plan)+' CH</b><small>Restoring adds '+diff(v.plan,s.plan)+' · removes '+diff(s.plan,v.plan)+'</small><small>'+esc(groupNames(v)||'Automatic groups')+' · '+(v.variant?'Alternative':'Default')+' · '+Object.keys(v.pins).length+' locks</small>'+v.plan.map(i=>{
   const label=a=>a.variant?.groups[i]||a.pins?.[i]?.join(' / ')||preferredFor(a,i)||'Automatic'
   return s.plan.includes(i)&&label({...s,...v})!==label(s)?'<small>'+codes[i]+' · '+esc(label(s))+' → '+esc(label({...s,...v}))+'</small>':''
  }).join('')+'</div><button onclick="restorePlan('+j+')">Restore</button></div>'
 }).join('')||'Up to 15 previous plans for this schedule will appear here.')+'</div>')
}
function restorePlan(j){
 if(!editable())return
 const v=structuredClone(s.versions[j].state)
 if(v.plan.length&&validatePlan({...s,...v}))return alert('This plan no longer meets the academic or schedule rules.')
 Object.assign(s,{excluded:[],recoveryLoad:null},v,{stage:''});dlg.close();render()
}
function preferencesView(){
 const p=s.preferences||{}
 modal('Preferences & locks','<form class=batch id=planningPrefs><label>First priority<select name=mode>'+Object.entries({group:'Preferred groups',days:'Fewest campus days',gaps:'Fewest gaps'}).map(([v,n])=>'<option value="'+v+'" '+(v===p.mode?'selected':'')+'>'+n+'</option>').join('')+'</select></label><p>Avoid days</p><div class=row>'+calDays.map((d,i)=>'<label><input name=day type=checkbox value="'+i+'" '+(p.days?.includes(i)?'checked':'')+'>'+d+'</label>').join('')+'</div><label><input type=checkbox name=early '+(p.early?'checked':'')+'>Avoid 8:30 lectures</label><p>These time preferences become defaults for new students in this browser. Avoidance comes first, then your priority. Preferences are best effort. Locked courses keep their meetings.</p>'+s.plan.map(i=>'<label class=item><input type=checkbox name=lock value="'+i+'" '+(s.pins[i]?'checked':'')+'>'+esc(courses[i][1])+' · '+esc(assigned[i].page)+'</label>').join('')+'<button class=primary>Apply preferences</button></form>')
 planningPrefs.onsubmit=e=>{
  e.preventDefault();if(!editable())return
  const f=new FormData(e.target)
  s.preferences={mode:f.get('mode'),days:f.getAll('day').map(Number),early:f.has('early')}
  rememberPrefs29(s.preferences)
  s.pins=Object.fromEntries(f.getAll('lock').map(i=>[i,s.pins?.[i]||[partKey(assigned[i],true),partKey(assigned[i],false)]]))
  delete s.variant;optimize();dlg.close();render()
 }
}
function fitScore(solution){
 const p=s.preferences||{},campus=[],all=[]
 let avoid=0
 for(const o of Object.values(solution))for(const t of o.times){
  if(origin(o,t).page!=='Online Courses')campus.push(t)
  all.push(t)
  if(p.days?.includes(+t[0])||p.early&&t[1]==='0'&&t.endsWith('L'))avoid++
 }
 return {avoid,campus:weekStats(mask(campus)).days,breaks:weekStats(mask(all)).gaps}
}
function compareFit(a,b){
 const mode=s.preferences.mode,keys=['avoid',mode==='days'?'campus':mode==='gaps'?'breaks':'off','off','campus','breaks','split']
 for(const k of keys)if(a[k]!==b[k])return a[k]-b[k]
 return 0
}
function optimize(){
 if(!s.preferences||!s.plan.length)return
 assigned=solve(s.plan)
 if(!assigned)return
 const options=alternativePlans().map(x=>({...x,...fitScore(x.solution)}))
 const sol=options.sort(compareFit)[0].solution
 s.variant={key:planSignature(s),groups:Object.fromEntries(s.plan.map(i=>[i,choiceCode(sol[i])]))}
}
