// Profile-scoped session state. Only the open record carries a resume marker.
let rosterLevel28='',rosterIDs28=[]
function levels28(value){
 return '<option value="">All levels</option>'+['First','Second','Third','Fourth','Fifth'].map((label,n)=>'<option value="'+(n+1)+'" '+(+value===n+1?'selected':'')+'>'+label+' level · '+(n+1)+'</option>').join('')
}
function openRoster28(i){
 reviewIDs25=rosterIDs28.slice()
 choose(i)
}
function remember28(){
 for(const a of data)if(a.resumeTerm===activeID)delete a.resumeTerm
 s.resumeTerm=activeID
}
function resume28(){
 const a=data.find(a=>a.resumeTerm===activeID)
 if(!a)return
 showGuide(false);choose(data.indexOf(a))
}
function fixRank28(el){
 return isRetake(s,+el.dataset.index)?2:+el.dataset.part
}
function approvalStillApplies28(a){
 if(!a.overload?.key)return false
 try{
  const fields=JSON.parse(a.overload.key)
  fields[2].sort()
  return JSON.stringify(fields)===approvalKey(a)
 }catch{return false}
}
function retakeNote28(a){
 const omitted=a.f.filter(k=>!a.plan.includes(codes.indexOf(k)))
 return omitted.length?'Retake missing · '+omitted.map(k=>[k,courseAt(k)?.[1]].filter(Boolean).join(' ')).join(', '):'Retake review · '+a.f.join(', ')
}
function retakeRows28(){
 return s.f.map(k=>{
  const i=codes.indexOf(k),o=assigned[i],label=k+' · '+(courseAt(k)?.[1]||'Unlisted course')
  const why=o?o.page+(s.home&&!s.retake&&!choices[s.d][i].some(v=>v.page===s.home)&&!o.online?' · Not offered in '+s.home:''):
   i<0?'Check the course code':s.excluded?.includes(k)?'Excluded by advisor':reason(i,s.plan)||'Fits now'
  return '<div class="retake28 '+(o?'':'miss28')+'"><b>'+esc(label)+'</b><small>'+esc((o?'Scheduled · ':'Missing · ')+why)+'</small>'+
  (s.stage==='Finalized'?'':o?'<button onclick="quick27('+i+')">Review</button>':i<0?'<button onclick="edit()">Edit record</button>':!reason(i,s.plan)?'<button onclick="toggle('+i+')">Add retake</button>':'<button onclick="shortfall()">Course options</button>')+'</div>'
 }).join('')
}
function exclusions28(){
 const list=s.excluded||[]
 modal('Exclusions','<div class=batch><p>Auto plan skips courses you remove. Select a course again to include it. Clearing an exclusion makes it eligible for generation.</p>'+
 list.map((k,n)=>'<div class=item><span>'+esc(k+' · '+(courseAt(k)?.[1]||''))+'</span><button data-allow="'+n+'">Allow</button></div>').join('')+'</div>')
 for(const el of dlg.querySelectorAll('[data-allow]'))el.onclick=()=>{
  if(!editable())return
  s.excluded=list.filter((k,n)=>n!==+el.dataset.allow)
  dlg.close();render()
 }
}
function undo28(){
 if(!s?.versions?.length||!editable())return
 restorePlan(0)
}
function cap28(a){
 return asStudent(a,()=>a.mode==='recovery'?Math.min(limit(),a.recoveryLoad||policy.low):limit())
}
function options28(a){
 const cap=cap28(a),results=[]
 for(const mode of ['balanced','maximum','days']){
  const d={...a,variant:null,mode:mode==='days'?'balanced':mode,searchCap28:cap}
  d.plan=mode==='days'?results[0]?.plan.slice()||[]:asStudent(d,best)
  if(!d.plan.length||validatePlan(d)||a.plan.some(i=>a.pins?.[i]&&!d.plan.includes(i))){
   results.push(null);continue
  }
  const prefs=d.preferences
  d.preferences={mode:'group',...prefs}
  if(mode==='days')d.preferences.mode='days'
  asStudent(d,optimize)
  d.preferences=prefs
  d.mode=a.mode
  delete d.searchCap28
  results.push(d)
 }
 return results
}
function stats28(a){
 return asStudent(a,()=>{
  const sol=solve(a.plan),fit=fitScore(sol)
  return [sum(a.plan),fit.campus,fit.breaks,groupReport(a,sol).rows.length,a.plan.filter(i=>isRetake(a,i)).length]
 })
}
function difference28(a,b){
 const names=(x,y)=>x.plan.filter(i=>!y.plan.includes(i)).map(i=>courses[i][1]).join(', ')
 const old=stats28(a),next=stats28(b),add=names(b,a),remove=names(a,b)
 const before=asStudent(a,()=>solve(a.plan)),after=asStudent(b,()=>solve(b.plan))
 const moved=b.plan.filter(i=>before[i]&&choiceCode(before[i])!==choiceCode(after[i])).map(i=>courses[i][1]+' · '+before[i].page+' → '+after[i].page)
 return '<dl class=stats28>'+['Credits','Days','Gap hours','Outside group','Retakes'].map((key,n)=>'<div><dt>'+key+'</dt><dd>'+(old[n]===next[n]?'':old[n]+' → ')+next[n]+'</dd></div>').join('')+'</dl>'+
 (remove?'<p class=danger>Remove · '+esc(remove)+'</p>':'')+(add?'<p>Add · '+esc(add)+'</p>':'')+
 moved.map(x=>'<small>'+esc(x)+'</small>').join('')+(!add&&!remove&&!moved.length?'<small>Same as current plan</small>':'')+
 (planApproval(a)==='Approved'&&!approvalStillApplies28(b)?'<p class=danger>Changes invalidate the current overload approval.</p>':'')
}
function compare28(){
 if(!s||!editable())return
 const variants=options28(s)
 modal('Compare options','<div class=batch><p>'+esc(s.name)+' · '+cap28(s)+' CH ceiling · Best options found within the search limit. Arrows compare with the current plan.</p>'+
 variants.map((d,n)=>'<section class=proposal28><b>'+['Recommended','Maximum credits','Best timetable'][n]+'</b><small>'+['Retakes and required courses first','Highest load found within the ceiling','Recommended courses with fewer campus days, then gaps'][n]+'</small>'+
 (d?difference28(s,d)+'<details><summary>View courses and groups</summary>'+asStudent(d,()=>{const sol=solve(d.plan);return d.plan.map(i=>'<p>'+esc(courses[i][1]+' · '+sol[i].page)+'</p>').join('')})+'</details><button data-proposal="'+n+'">Use this plan</button>':'<p>No valid plan found with these constraints.</p>')+'</section>').join('')+'</div>')
 dlg.scrollTop=0
 for(const btn of dlg.querySelectorAll('[data-proposal]'))btn.onclick=()=>{
  const d=variants[btn.dataset.proposal]
  if(!editable()||validatePlan(d))return
  s.plan=d.plan;s.variant=d.variant;s.searchLimited=d.searchLimited;dlg.close();render()
 }
}
function previewSwap28(next,j){
 const draft={...s,plan:next,variant:null,excluded:[...new Set([...(s.excluded||[]),...(j>=0?[codes[j]]:[])])].filter(k=>!next.includes(codes.indexOf(k)))}
 const error=validatePlan(draft)
 if(error)return alert(error)
 modal(j<0?'Preview addition':'Preview replacement','<div class=batch>'+difference28(s,draft)+
 (sum(next)>cap28(s)?'<p class=danger>Above recovery ceiling. Adjust your planning mode first.</p>':'')+
 '<div class=row><button id=back28>Back</button><button class=primary id=apply28>Apply changes</button></div></div>')
 dlg.scrollTop=0
 dlg.querySelector('#back28').onclick=()=>j<0?shortfall():replace27(j)
 const apply=dlg.querySelector('#apply28')
 apply.disabled=sum(next)>cap28(s)
 apply.onclick=()=>{if(editable()&&!validatePlan(draft)){Object.assign(s,draft);dlg.close();render()}}
}
async function progress28(list,task){
 const box=document.createElement('div')
 box.className='work28'
 box.innerHTML='<strong role=status>Generating plans…</strong><progress></progress><button>Cancel</button>'
 const panel=dlg.querySelector('.batch')
 if(!panel||!list.length)return false
 panel.inert=true;dlg.prepend(box);dlg.scrollTop=0
 const bar=box.querySelector('progress'),text=box.querySelector('strong')
 bar.max=list.length;bar.value=0
 let stop=false
 box.querySelector('button').onclick=()=>{stop=true}
 const start=performance.now()
 try{
  for(const [n,a] of list.entries()){
   await new Promise(r=>setTimeout(r,12))
   if(stop||!dlg.open||!box.isConnected)return false
   task(a)
   bar.value=n+1
   const eta=Math.ceil((performance.now()-start)*(list.length-n-1)/((n+1)*1000))
   text.textContent=(n+1)+' / '+list.length+' planned · about '+eta+' s left'
  }
  return true
 }finally{
  panel.inert=false;box.remove()
  if(stop&&dlg.open)dlg.querySelector('button.primary')?.removeAttribute('disabled')
 }
}
function progressLine28(rows){
 const complete=rows.filter(a=>stageOf(a)==='Finalized').length
 return '<span>'+complete+' / '+rows.length+' finalized</span><progress max="'+Math.max(1,rows.length)+'" value="'+complete+'"></progress>'
}
function dashboard28(rows){
 const panel=document.getElementById('overview')
 const resume=rows.find(r=>r.a.resumeTerm===activeID)?.a
 panel.querySelector('.completion').innerHTML=progressLine28(rows.map(r=>r.a))+(resume?'<button onclick="resume28()">Resume · '+esc(resume.name)+'</button>':'')
 const count=k=>rows.filter(r=>r.flags[k]).length
 for(const b of panel.querySelectorAll('[data-flag] strong'))b.textContent=count(b.parentElement.dataset.flag)
 for(const o of dashPick.options)o.textContent=(o.value==='all'?'All students':dashLabels[o.value])+' ('+count(o.value)+')'
 const reasons={under:'Unused credits',omitted:'Missing retakes',outside:'Group exceptions',overloads:'Overload decisions',noFit:'No timetable',missing:'Missing CGPAs'}
 panel.querySelector('#exceptions28').innerHTML=Object.entries(reasons).map(([k,label])=>'<button data-queue="'+k+'" aria-pressed="'+(dashFilter===k)+'" onclick="dashSelect(this.dataset.queue)">'+label+' · '+count(k)+'</button>').join('')
}
function mobile28(key){
 changePage(key)
 app.querySelector('.switch28').scrollIntoView({block:'start'})
}
function focus28(on){
 document.body.classList.toggle('focus28',on)
 const button=document.getElementById('focus28')
 if(button)button.textContent=on?'Exit focus':'Focus'
}
function mount28(left,right,bar){
 const minimize=document.createElement('button')
 minimize.className='compact28'
 minimize.textContent='Student details'
 minimize.setAttribute('aria-expanded','false')
 minimize.onclick=()=>{const open=app.classList.toggle('expanded28');minimize.setAttribute('aria-expanded',String(open));minimize.textContent=open?'Hide details':'Student details'}
 bar.prepend(minimize)
 app.classList.remove('expanded28')
 const list=roster27()
 const locked=stageOf(s)==='Finalized'
 const tools=document.createElement('div')
 tools.className='tools28 row'
 tools.innerHTML='<span class=progress28>'+progressLine28(list)+'</span>'+
 '<small>'+esc(modes25[s.mode||'balanced'])+' · '+cap28(s)+' CH</small>'+
 (locked?'':'<button class=primary onclick="appointment29()">Plan together</button><button onclick="compare28()">Compare options</button><button onclick="undo28()" '+(!s.versions?.length?'disabled':'')+'>Undo</button>'+
 (s.excluded?.length?'<button onclick="exclusions28()">Exclusions · '+s.excluded.length+'</button>':''))+
 '<button id=focus28 onclick="focus28(!document.body.classList.contains(\'focus28\'))">'+(document.body.classList.contains('focus28')?'Exit focus':'Focus')+'</button>'
 bar.after(tools)
 left.querySelector('.filters27').insertAdjacentHTML('beforebegin',retakeRows28())
 const controls=document.createElement('div')
 controls.className='switch28'
 controls.innerHTML='<button onclick="mobile28(\'courses\')">Courses</button><button onclick="mobile28(\'week\')">Week</button>'
 app.querySelector('.tabLayout').before(controls)
 mount29(left,right)
}
window.addEventListener('keydown',event=>{
 if(event.defaultPrevented||event.repeat||dlg.open||!s||document.querySelector('main').hidden||document.getElementById('plannerContent').hidden)return
 const key=event.key.toLowerCase()
 if(key==='escape'&&document.body.classList.contains('focus28'))return focus28(false)
 if(event.target.closest('input,textarea,select,[contenteditable]')||event.shiftKey||event.metaKey)return
 const shortcuts={g:generate,n:()=>turnStudent(1),b:()=>turnStudent(-1),p:()=>previewPlan(),f:()=>finalize27('stay')}
 const action=event.ctrlKey&&!event.altKey&&key==='z'?undo28:event.altKey&&!event.ctrlKey?shortcuts[key]:null
 if(typeof action==='function'){event.preventDefault();action()}
})
