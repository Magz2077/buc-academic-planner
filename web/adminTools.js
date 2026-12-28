function displayAnnouncement(){
 const box=document.getElementById('announcement')
 box.textContent=settings.announcement||''
 box.hidden=!box.textContent||account.readOnly
}
function impact(a,c){
 const seen=a.meetings||[],changed=new Set(),groups=effectiveGroups(c)
 for(const k of a.lms||[])if(!groups['Online Courses']?.[k])changed.add(k)
 for(const [page,k,t] of seen){
  if(page==='Online Courses'){if(!groups[page]?.[k])changed.add(k);continue}
  const next=groups[page]?.[k]||[]
  if(!next.includes(t)||page!=='Online Courses'&&next.some(n=>n.endsWith('L')===t.endsWith('L')&&!seen.some(([g,code,time])=>g===page&&code===k&&n===time)))changed.add(k)
 }
 return [...changed]
}
function audit(c){
 const rows=timeRows(c.groups),warnings=new Set(),errors=new Set(),used=new Map()
 if(!rows.length)errors.add('Empty timetable')
 for(const r of rows){
  const {group,day,start,len,code,type}=r
  if(!groupPattern.test(group)||!(day>=0&&day<6&&start>=0&&len>0&&start+len<=8&&calTypes[type]))errors.add(group+' · '+code+' invalid meeting')
  if(!codes.includes(code))warnings.add(code+' · reference only')
  if(group==='Online Courses')continue
  for(let n=start;n<start+len;n++){
   const k=[group,day,n].join('|'),other=used.get(k)
   if(other)(other===code?errors:warnings).add(group+' · '+calDays[day]+' · '+other+' / '+code+' overlap')
   used.set(k,code)
  }
 }
 for(const warning of roomConflicts29(c).values())for(const msg of warning)warnings.add(msg)
 const keys=cal=>new Set(timeRows(cal.groups).map(r=>[r.group,r.code,rowRoom(r,cal),timesText([''+r.day+r.start+r.len+r.type])].join(' · ')))
 const before=keys(currentCalendar),after=keys(c)
 const affected=data.map(a=>[a,[...new Set([...impact(a,c),...roomChanges29(a,c)])]]).filter(x=>x[1].length)
 const added=[...after].filter(k=>!before.has(k)),removed=[...before].filter(k=>!after.has(k))
 return {added,removed,affected,warnings:[...warnings],errors:[...errors],label:added.length+' added · '+removed.length+' removed · '+affected.length+' affected plans in this profile · '+warnings.size+' warnings'}
}
function auditConfirm(c){
 const report=audit(c)
 if(report.errors.length){alert(report.errors.slice(0,8).join('\n'));return false}
 return confirm([report.label,...report.warnings.slice(0,6),'Continue after checking these changes?'].join('\n'))
}
function compareSchedules(c){
 const r=audit(c)
 modal('Compare schedules','<div class=batch><b>Active → '+esc(c.name||termName(c))+'</b><p>'+r.label+'</p>'+scheduleDiff29(c)+Object.entries({'Affected in this profile':r.affected.map(([a,v])=>a.name+' · '+v.join(', ')),Errors:r.errors,Warnings:r.warnings,Added:r.added,Removed:r.removed}).map(([label,list])=>'<details><summary>'+label+' · '+list.length+'</summary>'+list.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>').join('')+'</div>')
}
function checkRules(a){
 const revision=settings.revision||""
 if((a.ruleVersion||'')!==revision&&a.plan?.length){
  a.versions=[{when:Date.now(),state:JSON.parse(snapshot(a))},...(a.versions||[])].slice(0,15)
  a.affected=[...new Set([...(a.affected||[]),'Academic rules changed'])]
  a.stage=''
 }
 a.ruleVersion=revision
}
function adminRules(){
 if(!account.publisher)return
 const fields={projectPct:'Project minimum (%)',threshold:'Standard load CGPA',low:'Reduced CH',normal:'Standard CH',qualify:'Overload CGPA',extra:'Requested CH',warning:'Warning CGPA'}
 modal('Rules & announcements','<form id=rulesForm class=batch><p>These settings are public and apply to all advisors on their next load. Keep student information private.</p><label>Announcement<textarea name=notice maxlength=800 rows=3>'+esc(settings.announcement||'')+'</textarea></label><div class=fields>'+Object.entries(fields).map(([k,label])=>'<label>'+label+'<input type=number required name="'+k+'" value="'+policy[k]+'" '+(k==='projectPct'?'min=0 max=100':label.includes('CGPA')?'min=0 max=4 step=0.01':'min=1 max=40')+'></label>').join('')+'</div><label><input type=checkbox name=summer '+(policy.summerReset?'checked':'')+'>Summer recovery clears warnings</label><details><summary>Course credits and prerequisites</summary>'+courses.map(([k,title,req,,,,,ch],i)=>'<label class=ruleLine><b>'+k+' · '+esc(title)+'</b><input aria-label="Credit hours" type=number min=0 max=12 required name=h'+i+' value="'+ch+'"><input aria-label="Prerequisite" name=r'+i+' placeholder="No prerequisite" list=courseCodes value="'+esc(req||'')+'"></label>').join('')+'<datalist id=courseCodes>'+codes.map(k=>'<option value="'+k+'">').join('')+'</datalist></details><p role=alert class=danger></p><button class=primary>Publish settings</button></form>')
 const form=rulesForm
 form.onsubmit=async e=>{
  e.preventDefault()
  const f=new FormData(form),rules={summerReset:f.has('summer')},catalog={},err=form.querySelector('.danger')
  for(const k in fields)rules[k]=+f.get(k)
  if(rules.threshold>rules.qualify||rules.low>rules.normal||rules.normal>rules.extra)return err.textContent='Check CGPA thresholds and credit limits.'
  for(const [i,k] of codes.entries()){
   const hours=+f.get('h'+i),raw=f.get('r'+i).trim(),requires=raw?codes.find(c=>c.toLowerCase()===raw.toLowerCase()):''
   if(raw&&!requires)return err.textContent='Unknown prerequisite for '+k
   if(hours!==catalogDefaults[i].hours||requires!==(catalogDefaults[i].requires||''))catalog[k]={hours,requires}
  }
  for(const k of codes){
   const seen=new Set()
   for(let p=k;p;p=(catalog[p]||catalogDefaults[codes.indexOf(p)])?.requires){
    if(seen.has(p))return err.textContent='Circular prerequisite at '+p
    seen.add(p)
   }
  }
  if(cycle25(settings.advanced||{},catalog))return err.textContent='Circular advanced prerequisites'
  if(!confirm('Publish these settings to GitHub? Changed academic rules will flag existing plans for review.'))return
  const config={...settings,rules:undefined,catalog,announcement:f.get('notice').trim()}
  if(Object.keys(rules).some(k=>rules[k]!==policyDefaults[k]))config.rules=rules
  const academics=x=>JSON.stringify([x.rules||{},x.catalog||{}])
  config.revision=academics(config)===academics(settings)?settings.revision||'':crypto.randomUUID()
  try{form.querySelector('button').disabled=true;await publisher.save(schoolTerms,activeID,config);dlg.close()}
  catch(e){err.textContent=e.message;form.querySelector('button').disabled=false}
 }
}
