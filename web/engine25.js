const modes25={balanced:'Balanced',maximum:'Maximum credits',graduation:'Graduation priority',recovery:'Academic recovery'}
function extended(k){return settings.advanced?.[k]||{}}
function passedSet(a){
 const done=new Set(a.pass)
 for(const [k,r] of Object.entries(settings.advanced||{}))if(r.equal?.some(x=>a.pass.includes(x)))done.add(k)
 return done
}
function requiredCodes(k){
 const r=extended(k),base=courseAt(k)?.[2]
 return [...new Set([base,...(r.all||[])].filter(Boolean))]
}
function ruleProblem(k,a,passed=passedSet(a),level=+a.level,hours=+a.hours,projection=false){
 const r=extended(k),missing=requiredCodes(k).filter(x=>!passed.has(x))
 if(missing.length)return 'Pass '+missing.join(' and ')+' first'
 if(r.any?.length&&!r.any.some(x=>passed.has(x)))return 'Pass one of '+r.any.join(', ')
 if(r.hours>hours)return 'Requires '+r.hours+' passed CH'
 if(r.level>level)return 'Requires level '+r.level
 if(r.gpa>a.g)return 'Requires '+r.gpa+' CGPA'
 if(r.permission&&!projection&&!a.permissions?.includes(k))return 'Department approval required'
 return ''
}
function bundled(i,p){
 const done=passedSet(s),out=[],seen=new Set(p)
 function include(j){
  if(seen.has(j))return
  seen.add(j)
  for(const k of extended(codes[j]).co||[])if(!done.has(k))include(codes.indexOf(k))
  out.push(j)
 }
 include(i)
 return out
}
function missingCoreq(a,p){
 const have=passedSet(a)
 for(const i of p)have.add(codes[i])
 for(const i of p)for(const k of extended(codes[i]).co||[])if(!have.has(k))return codes[i]+' requires '+k+' in the same or a prior term'
 return ''
}
function addBundle(i,p){
 const more=bundled(i,p),next=p.slice()
 for(const j of more){
  if(j<0||!courses[j])return {why:'Unknown corequisite'}
  const why=singleReason(j,next)
  if(why)return {why:(i===j?'':'Corequisite '+codes[j]+' · ')+why}
  next.push(j)
 }
 return {next,why:missingCoreq(s,next)}
}
function reason(i,p){return addBundle(i,p).why||''}
function planApproval(a){
 if(sum(a.plan||[])<=policy.normal)return ''
 return approvalStillApplies28(a)?a.overload.state:'Pending'
}
function approvalKey(a){return JSON.stringify([activeID,a.g,(a.plan||[]).map(i=>[codes[i],courses[i][7]]).sort(),settings.revision])}
function finalProblem(a){
 const status=planApproval(a)
 return validatePlan(a)||(a.affected?.length?"Review changes and mark the plan reviewed first":"")||(a.rollover?"Review semester details first":"")||(status&&status!=='Approved'?'Overload '+status.toLowerCase()+' · record university approval':'')
}
function planLabel(a){return [stageOf(a),planApproval(a)&&'Overload '+planApproval(a)].filter(Boolean).join(' · ')}
function cycle25(extra,catalog=settings.catalog||{}){
 const visiting=new Set(),done=new Set()
 function loop(k){
  if(visiting.has(k))return k
  if(done.has(k))return ''
  visiting.add(k)
  const r=extra[k]||{},base=(catalog[k]||catalogDefaults[codes.indexOf(k)])?.requires
  for(const next of [base,...(r.all||[]),...(r.any||[])].filter(Boolean)){
   const hit=loop(next);if(hit)return hit
  }
  visiting.delete(k);done.add(k)
  return ''
 }
 for(const k of codes){const found=loop(k);if(found)return found}
 return ''
}
function advancedEditor(k=codes[0]){
 if(!account.publisher)return
 const r=extended(k)
 modal('Advanced eligibility','<form class=batch id=advanced25><label>Course<select name=subject>'+codes.map(c=>'<option value="'+c+'" '+(c===k?'selected':'')+'>'+c+' · '+esc(courseAt(c)[1])+'</option>').join('')+'</select></label><p>Base prerequisite · '+esc(courseAt(k)[2]||'None')+'. Change it in Rules & announcements. These conditions apply in addition. Separate codes with commas.</p><div class=fields>'+
 Object.entries({all:'Pass all (AND)',any:'Pass at least one (OR)',co:'Corequisites',equal:'Prior equivalents accepted for this course'}).map(([field,label])=>'<label>'+label+'<input name="'+field+'" value="'+esc((r[field]||[]).join(', '))+'"></label>').join('')+
 ['hours','level','gpa'].map((field,n)=>'<label>'+['Minimum passed CH','Minimum level (1–5)','Minimum CGPA'][n]+'<input type=number name="'+field+'" min=0 max="'+[300,5,4][n]+'" step="'+[1,1,0.01][n]+'" value="'+(r[field]||0)+'"></label>').join('')+
 '<label><input type=checkbox name=permission '+(r.permission?'checked':'')+'> Department approval</label></div><output class=danger></output><button class=primary>Publish eligibility rules</button></form>')
 const form=advanced25
 form.elements.subject.onchange=e=>advancedEditor(e.target.value)
 form.onsubmit=async e=>{
  e.preventDefault()
  const f=new FormData(form),out=form.querySelector('output'),rule={permission:f.has('permission')}
  for(const name of ['hours','level','gpa'])rule[name]=Number(f.get(name))
  for(const name of ['all','any','co','equal']){
   const list=f.get(name).split(/[,\s]+/).filter(Boolean).map(x=>codes.find(c=>c.toUpperCase()===x.toUpperCase()))
   if(list.includes(undefined)||list.includes(k))return out.textContent='Unknown course or self-reference in '+name
   rule[name]=[...new Set(list)]
  }
  const advanced={...settings.advanced,[k]:rule},cycle=cycle25(advanced)
  if(cycle)return out.textContent='Circular prerequisite at '+cycle
  if(!confirm('Publish shared eligibility rules for '+k+'? Existing plans will require review.'))return
  try{await publisher.save(schoolTerms,activeID,{...settings,advanced,revision:crypto.randomUUID()});dlg.close()}
  catch(err){out.textContent=err.message}
 }
}
function generate25(){
 if(!s)return entry()
 if(!editable())return
 modal('Generate plan','<form class=batch id=mode25><p>'+esc(s.name)+' · '+limit()+' CH maximum. Rebuild selections while keeping eligible locked courses.</p>'+Object.entries(modes25).map(([k,v],i)=>'<label class=item><input type=radio name=mode value="'+k+'" '+((s.mode||'balanced')===k?'checked':'')+'><span><b>'+v+'</b><small>'+['Retakes, core courses, then eligible fillers','Largest feasible load, then required courses','Earlier estimated graduation and prerequisites','Retakes first, within your chosen workload'][i]+'</small></span></label>').join('')+'<label>Recovery workload ceiling<input name=load type=number min=1 max="'+limit()+'" value="'+Math.min(s.recoveryLoad||policy.low,limit())+'"></label><label>Exclude groups (locked meetings take precedence)<select name=avoid multiple size=4>'+homePages.filter(g=>g.includes(s.d)||g.startsWith('Freshmen')).map(g=>'<option '+(s.avoidGroups?.includes(g)?'selected':'')+'>'+esc(g)+'</option>').join('')+'</select></label><p>Search is bounded for large schedules. Check electives and approvals before finalizing.</p><button class=primary>Generate plan</button></form>')
 mode25.onsubmit=e=>{
  e.preventDefault()
  const f=new FormData(e.target),a={...s,mode:f.get('mode'),recoveryLoad:+f.get('load'),avoidGroups:f.getAll('avoid'),variant:null}
  a.plan=asStudent(a,best)
  if(!a.plan.length)return alert('No eligible combination found. Check course locks, excluded groups and workload. The existing plan was kept.')
  if(s.plan.some(i=>s.pins?.[i]&&!a.plan.includes(i)))return alert('Review locked courses or workload first.')
  Object.assign(s,a);optimize();dlg.close();studentPage='courses';render()
 }
}
function search25(){
 const mode=s.mode||'balanced',cap=Math.min(s.searchCap28??Infinity,mode==='recovery'?Math.min(limit(),s.recoveryLoad||policy.low):limit())
 let fixed=[]
 for(const i of s.plan||[])if((s.pins?.[i]||s.keep29?.includes(i))&&!fixed.includes(i)){const r=addBundle(i,fixed);if(r.why||sum(r.next)>cap)return [];fixed=r.next}
 // Taking a later course early is an advisor choice. Keep explicit locks and retakes.
 const list=available().filter(i=>(termOf(i)<=termNow(s)||isRetake(s,i))&&!s.excluded?.includes(codes[i])&&!fixed.includes(i)&&opts(i).length&&!academicIssue(i,fixed)).sort(priority)
 const scores=new Map(list.map(i=>[i,unlockCount(codes[i])*100+Math.max(0,20-(termOf(i)||99))]))
 let visits=0,leaders=[],rank=null
 const seen=new Set(),max=mode==='maximum'?40000:12000
 function walk(n,p,h,failed,core,weight){
  if(++visits>max||h>cap)return
  const key=p.slice().sort((x,y)=>x-y).join(',')
  if(!seen.has(key)){
   seen.add(key)
   const value=mode==='core29'?[Number(failed>0||fixed.some(i=>isRetake(s,i))),core,failed,h]:mode==='maximum'?[h,failed,core]:mode==='graduation'?[failed]:mode==='recovery'?[failed,weight,h]:[failed,core,h]
   const diff=rank?value.findIndex((v,i)=>v!==rank[i]):0
   if(!rank||diff>=0&&value[diff]>rank[diff]){rank=value;leaders=[]}
   if(diff<0||rank===value){
    leaders.push({p,h,core,weight})
    leaders.sort((a,b)=>b.weight-a.weight||b.h-a.h)
    if(leaders.length>24)leaders.pop()
   }
  }
  if(h===cap||n>=list.length)return
  const i=list[n]
  if(!p.includes(i)&&h+courses[i][7]<=cap){
   const b=addBundle(i,p)
   if(!b.why&&!b.next.slice(p.length).some(j=>s.excluded?.includes(codes[j]))){
    const added=b.next.slice(p.length)
    walk(n+1,b.next,sum(b.next),failed+added.filter(j=>isRetake(s,j)).length,core+added.filter(j=>termOf(j)&&!isRetake(s,j)).length,weight+added.reduce((v,j)=>v+(scores.get(j)||0),0))
   }
  }
  walk(n+1,p,h,failed,core,weight)
 }
 walk(0,fixed,sum(fixed),0,0,0)
 let top=fixed,bestScore=-Infinity
 for(const x of leaders){
  const path=forecast({...s,plan:x.p}),delay=path.pending.length*40+path.delay
  const score=-delay*1000000+x.weight*10+x.h
  if(score>bestScore){bestScore=score;top=x.p}
  if(mode!=='graduation'&&!delay)break
 }
 s.searchLimited=visits>max
 return top
}
