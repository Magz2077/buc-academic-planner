function prepareTerm(a){
 a.plan??=[]
 for(const key of Object.keys(a.pins||{}))if(a.pins[key].some(t=>t.startsWith('Online Courses|')))delete a.pins[key]
 if(a.stage==='Finalized'&&planApproval(a)&&planApproval(a)!=='Approved'){a.stage='Reviewed';a.affected=['Check overload approval']}

}
function miniWeek(solution){
 const slots=[]
 for(const i of s.plan)for(const t of solution[i].times){
  const {start,len,day}=decode(t)
  slots.push('<span title="'+esc(courses[i][1]+' '+origin(solution[i],t).page)+'" style="grid-area:'+(day+2)+'/'+(start+2)+' / auto / span '+len+';background:#'+courses[i][6]+';color:#'+courses[i][5]+'">'+codes[i]+' '+t[3]+'</span>')
 }
 return '<div class=mini25><b></b>'+periods.slice(0,8).map(t=>'<b>'+t.slice(0,2)+'</b>').join('')+calDays.map((d,i)=>'<b style="grid-area:'+(i+2)+'/1">'+d+'</b>').join('')+slots.join('')+'</div>'
}
function onlineList(a=s,solution=assigned){
 return (a.plan||[]).filter(i=>solution?.[i]?.online).map(i=>courses[i][1])
}
function enhanceStudent(){
 const lms=onlineList()
 if(lms.length)app.querySelector('.studentOptions').insertAdjacentHTML('afterend','<div class="foot lms25"><b>LMS · Outside university hours</b><p>'+esc(lms.join(' · '))+'</p></div>')
 const overview=app.querySelector('[data-page=overview]')
 overview.querySelector('.metrics').insertAdjacentHTML('afterend','<div class="row tools25"><button onclick="reviewNext()">Review next student</button><button onclick="approvalForm()">Approvals</button><button onclick="explain25()">Why this plan?</button><button onclick="recovery25()">Recovery planner</button></div>'+(s.searchLimited?'<p>Search limit reached. Other combinations may be available.</p>':'')+(s.rollover?'<p class=notice>New schedule · Check the semester, grades and level before finalizing. <button onclick="termReview()">Review semester</button></p>':''))
 app.querySelector('[data-page=progress]').insertAdjacentHTML('beforeend','<div class="row tools25"><button onclick="scenarios25()">Graduation scenarios</button><button onclick="recovery25()">Recovery planner</button></div>')
 app.querySelector('[data-page=docs]').insertAdjacentHTML('beforeend','<div class="row tools25"><button onclick="termReview()">Semester history</button><button onclick="share25()">Student package & calendar</button></div>')
}
function approvalForm(){
 const state=planApproval(s),req=codes.filter(k=>extended(k).permission)
 modal('Approval record','<form class=batch id=approval25><p>This records an external university decision. It does not submit a request.</p>'+(state?'<label>Overload · '+sum(s.plan)+' CH<select name=state>'+['Pending','Submitted','Approved','Denied'].map(k=>'<option value="'+k+'" '+(state===k?'selected':'')+'>'+k+'</option>').join('')+'</select></label><label>Decision reference or note<input name=ref maxlength=100 value="'+esc(s.overload?.ref||'')+'"></label>':'<p>No overload in this plan. Select the higher planning limit and add eligible courses to request extra hours.</p>')+req.map(k=>'<label class=item><input type=checkbox name=perm value="'+k+'" '+(s.permissions?.includes(k)?'checked':'')+'>Department approved · '+esc(courseAt(k)[1])+'</label>').join('')+'<output class=danger></output><button class=primary>Save decision</button></form>')
 const form=approval25
 form.onsubmit=e=>{
  e.preventDefault();if(!editable())return
  const f=new FormData(form),value=f.get('state'),ref=f.get('ref')?.trim()
  if(value==='Approved'&&!ref)return form.querySelector('output').textContent='Enter the approval reference.'
  const perm=f.getAll('perm')
  if(s.plan.some(i=>extended(codes[i]).permission&&!perm.includes(codes[i])))return form.querySelector('output').textContent='Remove the affected course first.'
  s.permissions=perm
  if(value)s.overload={key:approvalKey(s),state:value,ref,when:Date.now()}
  s.modified=Date.now();dlg.close();render()
 }
}
function explain25(){
 const report=groupReport(s,assigned)
 modal('Why this plan?','<div class=batch><b>'+modes25[s.mode||'balanced']+' · '+sum(s.plan)+' / '+limit()+' CH</b><p>Selection factors and departures from group preferences</p>'+s.plan.map(i=>{
  const k=codes[i],row=report.rows.find(x=>x.i===i),reasons=[s.pins?.[i]?'Locked':'',isRetake(s,i)?'Retake':'',termOf(i)?'Required · term '+termOf(i):'Elective',unlockCount(k)+' downstream requirements',assigned[i].online?'LMS · no campus hours':assigned[i].page]
  return '<div class=foot><b>'+esc(courses[i][1])+'</b><small>'+esc(reasons.filter(Boolean).join(' · '))+'</small>'+(row?reasonsHTML(row):'')+'</div>'
 }).join('')+'<button onclick="shortfall()">Review other courses</button></div>')
}
function recovery25(){
 const failed=s.f.filter(k=>courseAt(k)).sort((a,b)=>unlockCount(b)-unlockCount(a)||courseAt(b)[7]-courseAt(a)[7])
 modal('Recovery planner','<form class=batch id=recover25><p>CGPA '+s.g.toFixed(2)+' · Recovery threshold '+policy.warning.toFixed(2)+'. Enter GPA-bearing hours, including failed attempts. Estimates assume a failed attempt earned zero points.</p><div class=fields><label>GPA-bearing hours<input name=h type=number min=1 max=500 required></label><label>New graded CH including retakes<input name=n type=number min=1 max=40 required value="'+(sum(s.plan)||limit())+'"></label><label>Expected semester GPA<input name=g type=number step=.01 min=0 max=4 required value=3></label><label>Repeat rule<select name=rule><option value=both>Count both attempts</option><option value=replace>Replace failed attempt</option></select></label></div><h3>Retakes to include</h3>'+failed.map(k=>'<label class=item><input type=checkbox name=retake value="'+k+'" '+(s.plan.includes(codes.indexOf(k))?'checked':'')+'><span>'+esc(courseAt(k)[1])+' · '+courseAt(k)[7]+' CH<small>'+unlockCount(k)+' downstream requirements · '+(opts(codes.indexOf(k)).length?'Scheduled':'No verified offering')+'</small></span></label>').join('')+'<output></output><button type=button onclick="scenarios25()">Graduation scenarios</button></form>')
 const form=recover25
 form.elements.rule.value=settings.repeat||'both'
 form.onsubmit=e=>e.preventDefault()
 form.oninput=()=>{
  const f=new FormData(form),h=+f.get('h'),n=+f.get('n'),g=+f.get('g'),out=form.querySelector('output')
  const repeats=f.getAll('retake'),r=repeats.reduce((v,k)=>v+courseAt(k)[7],0)
  if(!form.checkValidity()||r>n||r>h)return out.textContent='Check hours and selected retakes.'
  const total=h+n-(f.get('rule')==='replace'?r:0),need=(policy.warning*total-s.g*h)/n
  out.innerHTML='<p>Projected CGPA · '+((s.g*h+n*g)/total).toFixed(3)+'</p><p>'+(need>4+1e-8?'Target beyond 4.00 for this load':'Minimum semester GPA · '+(Math.max(0,Math.ceil(need*100-1e-8))/100).toFixed(2))+'</p>'+repeats.map(k=>'<small>'+esc(k)+' · GPA impact of a 1-point grade improvement: +'+(courseAt(k)[7]/total).toFixed(3)+'</small>').join('')
 }
}
function scenarios25(){
 if(!s.plan.length)return alert('Build the current plan first.')
 modal('Graduation scenarios','<div class=batch><p>Estimates only. The current plan stays fixed. Later terms assume successful completion, normal loads for the selected CGPA and flexible elective timing. Verify future offerings and permissions.</p><div class=fields><label>Future CGPA<input id=futureG type=number min=0 max=4 step=.01 value="'+Math.max(policy.threshold,s.g)+'"></label><label>Possible failure<select id=fail25>'+s.plan.map(i=>'<option value="'+i+'">'+esc(courses[i][1])+'</option>').join('')+'</select></label><label>Assume passed in summer<select id=summer25><option value="">None</option>'+degree(s).slots.filter(x=>['Remaining','Failed'].includes(x.status)&&courseAt(x.k)&&!x.blocked.length&&!isProject(x.k)).map(x=>'<option value="'+x.k+'">'+esc(x.title)+'</option>').join('')+'</select></label></div><div id=paths25></div></div>')
 function update(){
  if(!futureG.checkValidity()||!futureG.value)return
  const g=+futureG.value,failed=+fail25.value,summer=summer25.value
  const rows=[['Current CGPA',s],['Future CGPA '+g,{...s,g}],['Fail '+codes[failed],{...s,g,plan:s.plan.filter(i=>i!==failed),f:[...s.f,codes[failed]]}]]
  if(summer)rows.push(['Summer pass · '+summer,{...s,g,summerPass:summer}])
  paths25.innerHTML=rows.map(([label,a])=>{
   const f=forecast(a),last=f.future.at(-1),result=f.pending.length?'Unresolved · '+f.pending.length+' requirements':last?season(last.term)+' '+last.year+'/'+(last.year+1):'Current term'
   return '<div class=foot><b>'+esc(label)+' · '+result+'</b><small>'+f.load+' CH limit · '+(f.pending.length?'Review sequence':f.delay+' extra terms')+'</small></div>'
  }).join('')
 }
 futureG.oninput=fail25.onchange=summer25.onchange=update;update()
}
let queueFilter25={d:'',level:'',failed:'',warn:'',statement:'',sort:''},reviewIDs25=[]
function queueControls(){
 const choose=(k,label,list)=>'<select aria-label="'+label+'" onchange="queueFilter25.'+k+'=this.value;dashList()"><option value="">'+label+'</option>'+list.map(x=>'<option value="'+esc(x)+'" '+(String(x)===queueFilter25[k]?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select>'
 return '<div class="row tools25"><button class=primary onclick="reviewNext(true)">Review next student</button><button onclick="demandReport()">Course demand</button><button onclick="rollover25()">Semester rollover</button><button onclick="recycle25()">Recycle bin</button><button onclick="endReport()">Advising report</button></div><div class="row tools25">'+choose('d','Department',['EEC','CES'])+choose('level','Level',[1,2,3,4,5])+choose('warn','Warning count',[...new Set(data.map(warningCount).filter(x=>x!==''))].sort())+choose('failed','Failed course',[...new Set(data.flatMap(a=>a.f))].sort())+choose('statement','Statement',['Missing PDF','Earlier or unknown term','Current term'])+choose('sort','Last modified',['Newest first','Oldest first'])+'</div>'
}
function matchesQueue(a){
 const {d,level,warn,failed}=queueFilter25
 const status=!a.pdfKey?'Missing PDF':a.statementTerm===termName(currentCalendar)?'Current term':'Earlier or unknown term'
 return (!queueFilter25.statement||queueFilter25.statement===status)&&(!d||d===a.d)&&(!level||+level===+a.level)&&(!warn||String(warningCount(a))===warn)&&(!failed||a.f.includes(failed))
}
function reviewNext(fromDashboard=false){
 const list=reviewIDs25.length||fromDashboard?reviewIDs25.map(id=>data.find(x=>x.id===id)).filter(Boolean):data
 const n=fromDashboard?-1:list.indexOf(s)
 const next=[...list.slice(n+1),...list.slice(0,Math.max(0,n))].find(a=>a.stage!=='Finalized')
 if(!next)return alert('No other unfinished plans in this queue. Change filters on Dashboard.')
 showGuide(false);choose(data.indexOf(next))
}
function endReport(){
 const rows=[['Term','Total','Not planned','Draft','Reviewed','Finalized','Active warnings','Pending decisions','Outside preference','Planned CH'],[termName(currentCalendar),data.length,...['Not planned','Draft','Reviewed','Finalized'].map(k=>data.filter(a=>stageOf(a)===k).length),data.filter(a=>warningCount(a)>0).length,data.filter(a=>['Pending','Submitted'].includes(planApproval(a))).length,data.filter(a=>groupReport(a).rows.length).length,data.reduce((n,a)=>n+sum(a.plan||[]),0)]]
 saveFile25(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}),'Advising-summary.csv')
}
function demand25(){
 const seats=new Map(),demand=new Map(),invalid=[]
 for(const a of data){
  const p=a.plan||[],solution=asStudent(a,()=>solve(p))
  if(!solution){invalid.push(a.id);continue}
  for(const i of p){
   const k=codes[i],o=solution[i],r=demand.get(k)||{total:0,online:0,retakes:0,final:0}
   r.total++;r.retakes+=Number(isRetake(a,i));r.online+=Number(!!o.online);r.final+=Number(stageOf(a)==='Finalized');demand.set(k,r)
   for(const key of new Set(o.times.map(t=>[k,origin(o,t).page,t[3]].join('|'))))seats.set(key,(seats.get(key)||0)+1)
  }
 }
 return {seats,demand,invalid}
}
function demandReport(){
 const {seats,demand,invalid}=demand25(),limits=settings.capacity?.[activeID]||{}
 modal('Course demand','<div class=batch><p>Current profile only · '+data.length+' students. Counts reflect planned choices, including drafts. Live registration and other advisors are excluded. '+invalid.length+' infeasible plans excluded.</p>'+[...demand].sort((a,b)=>b[1].total-a[1].total).map(([k,r])=>'<div class=foot><b>'+esc(courseAt(k)[1])+' · '+r.total+'</b><small>'+r.final+' finalized · '+r.retakes+' retakes · '+r.online+' LMS</small>'+[...seats].filter(([key])=>key.startsWith(k+'|')).map(([key,n])=>{
  const [,page,kind]=key.split('|'),max=limits[key]
  return '<div class="item '+(max!=null&&n>max?'danger':'')+'">'+esc(page)+' · '+calTypes[kind]+'<b>'+n+' / '+(max??'Unset')+(max!=null&&n>max?' · '+(n-max)+' over capacity':'')+'</b></div>'
 }).join('')+'</div>').join('')+'</div>')
}
function capacityEditor(){
 if(!account.publisher)return
 const keys=[...new Set(timeRows(timetable).filter(x=>x.group!=='Online Courses'&&courseAt(x.code)).map(x=>[x.code,x.group,x.type].join('|')))].sort()
 const limits=settings.capacity?.[activeID]||{}
 modal('Group capacities','<form class=batch id=seats25><p>'+termName(currentCalendar)+' · Public capacity per group and meeting type. Leave unknown values blank.</p><input type=search placeholder="Filter course or group">'+keys.map((key,n)=>{
  const [k,page,type]=key.split('|')
  return '<label class=item>'+esc(k+' · '+courseAt(k)[1]+' · '+page+' · '+calTypes[type])+'<input type=number min=0 max=5000 name="s'+n+'" value="'+(limits[key]??'')+'"></label>'
 }).join('')+'<output class=danger></output><button class=primary>Publish capacities</button></form>')
 const form=seats25
 form.querySelector('[type=search]').oninput=e=>form.querySelectorAll('label').forEach(l=>l.style.display=l.textContent.toLowerCase().includes(e.target.value.toLowerCase())?'':'none')
 form.onsubmit=async e=>{
  e.preventDefault()
  const f=new FormData(form),values={}
  keys.forEach((key,n)=>{if(f.get('s'+n)!=='')values[key]=+f.get('s'+n)})
  if(!confirm('Publish these group capacities?'))return
  try{await publisher.save(schoolTerms,activeID,{...settings,capacity:{...settings.capacity,[activeID]:values}});dlg.close()}
  catch(err){form.querySelector('output').textContent=err.message}
 }
}
function rollover25(){
 modal('Semester rollover','<div class=batch><p>'+termName(currentCalendar)+' · Activating a schedule archives earlier plans. Verify the newest statement and level before finalizing. Students are never automatically promoted.</p>'+data.map((a,i)=>'<div class=item><span>'+esc(a.name)+'<small>'+esc(a.id)+' · '+(a.rollover?'Review required':'Checked or current')+' · '+Object.keys(a.termPlans||{}).length+' archived schedules</small></span><button onclick="dashOpen('+i+',termReview)">Review semester</button></div>').join('')+'</div>')
}
function termReview(){
 const history=s.statements||[]
 modal('Semester history','<div class=batch><b>'+esc(s.name)+' · '+termName(currentCalendar)+'</b><p>Level '+s.level+' · '+s.hours+' CH · CGPA '+s.g+'</p><div class=row><button onclick="dlg.close();edit()">Edit record</button><button onclick="newStatement()">Update from PDF</button>'+(s.rollover?'<button id=checked25>Confirm semester details</button>':'')+'</div><h3>Archived plans</h3>'+Object.entries(s.termPlans||{}).map(([id,a])=>'<div class=foot>'+esc(schoolTerms[id]?termName(schoolTerms[id]):id===fallID?termName(baseCalendar):id)+' · '+esc(stageOf(a))+'<small>'+esc((a.plan||[]).map(i=>codes[i]).join(', '))+'</small></div>').join('')+'<h3>Earlier statements</h3>'+history.map((h,i)=>'<div class=item><span>'+esc(h.term)+' · CGPA '+h.g+' · '+h.hours+' CH<small>'+(h.at?new Date(h.at).toLocaleDateString():'Date unknown')+'</small></span><button onclick="oldPDF25('+i+')">View PDF</button></div>').join('')+'</div>')
 if(s.rollover)checked25.onclick=()=>{s.rollover=false;s.modified=Date.now();dlg.close();render()}
}
async function oldPDF25(i){
 try{await showPDF(await storedStatement(s.statements[i]))}catch{alert('This attachment is unavailable on the current device.')}
}
