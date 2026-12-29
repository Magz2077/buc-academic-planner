import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import worker from './dist/server/index.js'
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_accounts.sql','utf8'))
const env={PLANNER_OWNER:'owner@example.test',DB:{prepare(q){
 const st=db.prepare(q)
 let v=[]
 return {bind(...args){v=args;return this},first(){return st.get(...v)},run(){return {meta:st.run(...v)}}}
}}}
async function call(id,action='session',payload={},rev=0,user=id,status=200){
 const req=new Request('https://test.site/api',{method:'POST',headers:{origin:'https://test.site','content-type':'application/json','oai-authenticated-user-id':id,'oai-authenticated-user-email':id+'@example.test'},body:JSON.stringify({action,payload,rev,user})})
 const r=await worker.fetch(req,env);assert.equal(r.status,status);return r.json()
}
await call('','session',{},0,'',401)
for(let id of ['advisor','owner','second'])assert.equal((await call(id,'register',{name:id})).admin,id==='owner')
await call('advisor','records',[{id:'secret'}])
await call('advisor','records',[],0,'advisor',409)
assert.equal((await call('owner')).records.length,0)
assert.equal((await call('second')).records.length,0)
assert.equal((await call('advisor')).records[0].id,'secret')
await call('second','records',[],0,'advisor',403)
const c={active:'x',terms:{}}
await call('advisor','schedule',c,0,'advisor',403)
await call('owner','schedule',c)
assert.equal((await call('second')).calendar.active,'x')
await call('second','schedule',c,1,'second',403)
const res=await worker.fetch(new Request('https://test.site/'),env)
assert.match(await res.text(),/Advisor sign-in/)
console.log('Access, concurrency, student separation and shared schedules passed')

import vm from 'node:vm'
const browser=vm.createContext({
 assert,structuredClone,confirm:()=>true,alert:()=>{},logo:{},term:{},printBtn:{},gen:{},app:{},localStorage:{getItem(){},setItem(){}},
 dlg:{showModal(){},close(){},querySelectorAll(){return []}},window:{addEventListener(){}},
 Image:class{},PDFLib:{},account:{records:[{name:'Sample',id:'A',level:2,g:3,d:'EEC',home:'1 EEC B1',f:[]}],name:'Advisor',user:'user1'},saveRecords:()=>true
})
vm.runInContext(['groups','locations','calendar','statements','warnings','app','print','batch','desk27','efficiency28','appointment29','review29','dashboard','academic','electives','curriculum','engine25','advisor25','records25','workflow','advising','documents','excel','adminTools'].map(n=>fs.readFileSync('web/'+n+'.js','utf8')).join('\n')+'\n'+`
loadTermPlans();assert.equal(stageOf(s),"Not planned");s.plan=best();render()
const pinned=s.plan.find(i=>partKey(assigned[i],true)),key17=partKey(assigned[pinned],true)
s.pins={[pinned]:[key17,'']}
render()
comparison=alternativePlans()
compareKey=planSignature(s)
assert(comparison.length>1)
for(const v of comparison){
 let busy=0n
 for(const j of s.plan){
  assert(!(busy&v.solution[j].mask))
  busy|=v.solution[j].mask
 }
 assert.equal(partKey(v.solution[pinned],true),key17)
}
applyAlternative(1)
assert(dashboardState(s,0,new Map()).flags.ready)
const printed=[]
const fakeCtx=new Proxy({fillText(v){printed.push(String(v))}},{get:(target,k)=>target[k]||(()=>{})})
drawSheet({getContext:()=>fakeCtx},{},0,{})
for(const j of s.plan){
 const chosen=comparison[1].solution[j]
 assert.equal(choiceCode(assigned[j]),choiceCode(chosen))
 for(const t of chosen.times)assert(printed.some(x=>x.endsWith(' – '+codes[j]+' – '+origin(chosen,t).label)))
}
`,browser)
console.log('Dashboard, pinned alternatives, overlaps and printed groups passed')

// Exercise the actual registration form without submitting a live app or exposing credentials.
const registerButton={},adminPanel={querySelector:()=>registerButton}
let submitted
const setupPage=vm.createContext({
 crypto,TextEncoder,btoa,URLSearchParams,history:{replaceState(){}},sessionStorage:{setItem(){}},
 gateTitle:{},gateMsg:{},gate:{querySelector:()=>({})},gateActions:{querySelector:()=>adminPanel},
 fetch:async()=>Response.json({setup:true}),
 document:{createElement:()=>({append(field){this.field=field},submit(){submitted=this}}),body:{append(){}}}
})
await vm.runInContext(fs.readFileSync('web/admin.js','utf8')+'\npublisher.open(new URLSearchParams("admin=1"))',setupPage)
registerButton.onclick()
assert.equal(submitted.method,'POST')
assert.match(submitted.action,/^https:\/\/github\.com\/settings\/apps\/new\?state=[\w-]{43}$/)
assert.equal(submitted.field.name,'manifest')
const manifest=JSON.parse(submitted.field.value)
assert.equal(manifest.url,'https://magz2077.github.io/buc-academic-planner/web/')
assert.equal(manifest.redirect_url,manifest.url)
assert.deepEqual(manifest.callback_urls,[manifest.url])
assert.equal(manifest.public,false)
assert.equal(manifest.hook_attributes.active,false)
assert.equal(new URL(manifest.hook_attributes.url).protocol,'https:')
assert.deepEqual(manifest.default_permissions,{contents:'write'})
console.log('GitHub App registration form passed')

vm.runInContext(fs.readFileSync('web/semester.js','utf8')+'\n'+`
for(const g of Object.keys(baseCalendar.groups)){
 const {events}=semesterView.layout(baseCalendar,g)
 assert.equal(events.length,g==='Online Courses'?0:Object.values(baseCalendar.groups[g]).flat().length)
 for(let i=0;i<events.length;i++){
  const a=events[i]
  for(const b of events.slice(i+1))if(a.day===b.day&&a.lane===b.lane)assert(a.start+a.len<=b.start)
 }
}
`,browser)
console.log('Shared timetable meeting counts and overlap layout passed')
browser.document={createElement:()=>({getContext:()=>({measureText:value=>({width:value.length*11})})})}
vm.runInContext(`
for(const g of Object.keys(baseCalendar.groups)){
 const svg=semesterView.sheet(baseCalendar,g,'Active').svg
 const labels=svg.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ')
 for(const k of Object.keys(baseCalendar.groups[g])){
  const name=review[k]?.split(' • ')[0]||courses[codes.indexOf(k)][1]
  assert(labels.includes(esc(name)),g+' missing '+name)
  assert(!labels.includes(k),g+' displays '+k)
 }
}
`,browser)
console.log('Full course names verified in all shared groups')

vm.runInContext(`
const splitIndex=s.plan.find(i=>choices[s.d][i].some(o=>o.split&&o.times.some(t=>t.endsWith('B'))))
const mixed=choices[s.d][splitIndex].find(o=>o.split&&o.times.some(t=>t.endsWith('B')))
s.pins={[splitIndex]:[partKey(mixed,true),partKey(mixed,false)]}
s.plan=[splitIndex,...s.plan.filter(i=>i!==splitIndex)]
render()
assert.equal(Object.keys(fallRooms).length,817)
assert.equal(Object.values(fallRooms).filter(v=>v==='Lab 317').length,6)
assert.equal(roomOf('1 EEC B2','ELC151','042B'),'Lab 317')
assert.equal(roomOf('1 EEC B2','ELC151','042B',{groups:{}}),'')
assert.equal(roomOf('1 EEC B1','ELC151','042B'),'')
assert.equal(normalizeRoom('lab x'),'Lab 317')
assert.equal(roomLabel(''),'Room TBA')
assert.equal(roomOf('4 CES (A,B)','ELC368','302L'),'CR 305')
assert.equal(roomOf('4 CES (A,B)','COM446','302L'),'CR 306')
const roomsRoundTrip=roomMap(decodeSchedule(JSON.stringify(schedulePackage(baseCalendar))).rows)
assert.deepEqual(roomsRoundTrip,fallRooms)
const weekly=semesterView.studentPlan()
assert(assigned[splitIndex].split)
const page22=semesterView.sheet(weekly.calendar,weekly.name,'',weekly).svg
const labels22=page22.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ')
for(const entry of weekly.events){
 const expected=entry.type==='L'?mixed.lec:mixed.practical
 assert.equal(entry.room,rowRoom(entry,baseCalendar))
 assert(page22.includes(esc(roomLabel(entry.room))))
 if(entry.code===codes[splitIndex])assert.equal(entry.group,expected.page)
 assert(labels22.includes(esc(entry.title)+' '+calTypes[entry.type]+' '+esc(entry.group)))
 assert(app.innerHTML.includes('<b>'+esc(entry.title)+'</b><span>'+calTypes[entry.type]+'</span><strong>'+esc(entry.group)+'</strong>'))
}
assert(!page22.includes('CGPA'))
s.plan=[]
render()
assert.equal(semesterView.studentPlan(),null)
`,browser)
console.log('Student timetable matches assigned lecture, section and lab groups')
vm.runInContext(`
for(const [g,request,max] of [[2.39,2,14],[2.4,2,18],[3,0,18],[3,2,21]])assert.equal(asStudent({...s,g,request},limit),max)
const warnings23={history:[{year:2026,term:0,g:2.1},{year:2026,term:1,g:2.3},{year:2026,term:2,g:1.9}]}
assert.equal(warningCount(warnings23),2)
warnings23.history[2].g=2.4
assert.equal(warningCount(warnings23),0)
for(const d of ['EEC','CES']){
 const a={...s,d,pass:[],f:['BAS022'],level:1}
 const m=degree(a)
 assert.equal(m.total,165)
 assert.equal(m.earned,0)
 assert(m.slots.find(x=>x.k==='ELC141').blocked.includes('BAS022'))
 assert.equal(m.slots.find(x=>x.k==='BAS022').status,'Failed')
 assert.equal(degree({...a,pass:['HUMx13']}).earned,2)
 const path=forecast(a)
 const met=new Set()
 for(const term of path.future){
  assert(term.hours<=path.load)
  for(const item of term.items)assert(!item.req||met.has(item.req))
  for(const item of term.items)met.add(item.k)
 }
 assert(met.has('ELC141'))
}
s.pins={};s.plan=best();render()
const prev=s.plan.slice()
changeStage('Reviewed');changeStage('Finalized')
assert.equal(stageOf(s),'Finalized')
toggle(prev[0]);assert.deepEqual(s.plan,prev)
changeStage('');toggle(prev[0])
assert(!s.plan.includes(prev[0]))
restorePlan(0);assert.deepEqual(s.plan,prev)
const fixed=prev[0],lock23=[partKey(assigned[fixed],true),partKey(assigned[fixed],false)]
s.preferences={days:[0],early:true,mode:'days'}
s.pins={[fixed]:lock23}
s.plan=best();optimize();render()
assert.equal(partKey(assigned[fixed],true),lock23[0])
assert.equal(partKey(assigned[fixed],false),lock23[1])
assert.equal(audit(currentCalendar).errors.length,0)
assert.equal(impact(s,currentCalendar).length,0)
const [page23,code23,time23]=s.meetings[0],copy23=structuredClone(currentCalendar)
copy23.groups[page23][code23]=copy23.groups[page23][code23].filter(t=>t!==time23)
assert(impact(s,copy23).includes(code23))
assert.equal(audit(copy23).removed.length,1)
changeStage('Finalized')
const old23=snapshot(s)
activeID='second';currentCalendar=copy23;timetable=currentCalendar.groups;refreshChoices();loadTermPlans()
assert(s.affected.includes(code23))
activeID=fallID;currentCalendar=baseCalendar;timetable=baseCalendar.groups;refreshChoices();loadTermPlans()
assert.equal(stageOf(s),'Finalized');assert.equal(snapshot(s),old23)
settings={revision:'test',rules:{normal:17},catalog:{ELC141:{hours:4,requires:'BAS021'}}}
configureAcademics();loadTermPlans()
assert.equal(stageOf(s),'Draft');assert(s.affected.length)
assert.equal(courseAt('ELC141')[7],4);assert(!ancestors('ELC141').includes('BAS022'))
`,browser)
console.log('Degree maps, credit thresholds, summer resets, locks, history, schedule changes and shared academic settings passed')
vm.runInContext(`
settings={};loadCurriculum()
const transcript24=courses.filter(first).map(c=>c[0])
const demo24=(d,g,f=[])=>({id:'sample',name:'Sample',level:2,g,d,hours:36,pass:transcript24.filter(k=>!f.includes(k)),f,plan:[],pins:{},home:'1 '+d+' B1'})
const early291=demo24('EEC',2.4),pair291=['HUM111','HUMx14'].map(k=>codes.indexOf(k))
asStudent(early291,()=>{
 assert.equal(termNow(s),3)
 for(const i of pair291){
  assert(earlyOption(i))
  assert.equal(reason(i,s.plan),'')
  s.plan.push(i)
 }
 assert.equal(sum(s.plan),2)
 assert.equal(validatePlan(s),'')
 const assignments=solve(s.plan)
 for(const i of pair291){
  assert(assignments[i].online)
  assert.equal(assignments[i].mask,0n)
  assert(!groupReport(s,assignments).rows.some(x=>x.i===i))
 }
 assert(!earlyOption(pair291[0],{...s,pass:[...s.pass,'HUM111']}))
 const advanced=settings.advanced
 settings.advanced={...advanced,HUM111:{co:['BAS011']},HUMx14:{level:3}}
 assert(pair291.every(i=>!earlyOption(i)))
 settings.advanced=advanced
 const options=choices.EEC[pair291[0]]
 choices.EEC[pair291[0]]=[]
 assert(!earlyOption(pair291[0]))
 assert.match(reason(pair291[0],[]),/No verified section/)
 choices.EEC[pair291[0]]=options
 const dependent=available().find(i=>termOf(i)>3&&courses[i][2]&&s.pass.includes(courses[i][2]))
 assert(dependent!==undefined)
 assert.match(academicIssue(dependent,[]),/Available from term/)
})
const a24=demo24('EEC',3),b24=demo24('EEC',2.39,['BAS011']),c24=demo24('CES',2.4)
for(const student of [a24,b24,c24]){
 assert.equal(stageOf(student),'Not planned')
 assert.equal(dashboardState(student,0,new Map()).flags.delay,false)
 student.plan=asStudent(student,best)
 assert.equal(validatePlan(student),'')
}
assert.equal(sum(b24.plan),14)
assert(!b24.plan.some(i=>earlyOption(i,b24)))
assert.match(asStudent(b24,()=>reason(pair291[0],s.plan)),/Credit limit exceeded/)
console.log('Early courses verified for 1 EEC, with LMS, availability, dependency and credit checks')
assert(b24.plan.includes(codes.indexOf('BAS011')))
assert.equal(sum(c24.plan),17)
assert(c24.plan.includes(codes.indexOf('ELC164')))
assert.equal(forecast(c24).delay,0)
assert.equal(requiredProjectHours('EEC'),116)
const project24=codes.indexOf('ELC491')
assert(academicIssue(project24,[],{...a24,level:5,hours:115}))
assert.equal(academicIssue(project24,[],{...a24,level:5,hours:116}),'')
assert(academicIssue(project24,[],{...a24,hours:120}))
assert(academicIssue(codes.indexOf('ELC141'),[],{...a24,pass:[]}).includes('BAS022'))
const before24=codes.slice()
settings={curriculum:{extra:[{code:'ELC987',title:'Sample course',hours:3,d:'EEC'}],maps:JSON.parse(JSON.stringify(maps))}}
settings.curriculum.maps.EEC[2].push('ELC987')
loadCurriculum()
const added24=codes.indexOf('ELC987')
assert.equal(termFor(added24,'EEC'),3)
assert.equal(degree(a24).total,168)
settings.curriculum.maps.EEC[2].pop()
loadCurriculum()
assert.equal(termFor(added24,'EEC'),0)
assert.equal(added24,codes.indexOf('ELC987'))
assert.deepEqual(before24,codes.slice(0,before24.length))
assert.equal(degree(a24).total,165)
`,browser)
console.log('Version 24 eligibility, retakes, electives, planning status, graduation risk and stable course IDs passed')
vm.runInContext(`
settings={}
loadCurriculum()
const a25={...demo24('EEC',3),mode:'maximum',request:2}
a25.plan=asStudent(a25,best)
const sol25=asStudent(a25,()=>solve(a25.plan))
const online25=a25.plan.filter(i=>sol25[i].online)
assert(online25.length)
assert.equal(sum(a25.plan),21)
for(const i of online25){
 assert.equal(sol25[i].times.length,0)
 assert.equal(sol25[i].mask,0n)
 assert(!groupReport(a25,sol25).rows.some(row=>row.i===i))
}
assert.equal(planApproval(a25),'Pending')
assert(finalProblem(a25))
assert.match(checks27(a25).block,/approval/)
assert.equal(dashboardState(a25,0,new Map()).queue,'decision')
a25.overload={key:approvalKey(a25),state:'Approved'}
assert.equal(finalProblem(a25),'')
assert.equal(checks27(a25).block,'')
assert.equal(dashboardState({...a25,stage:'Finalized'},0,new Map()).queue,'complete')
assert.equal(dashboardState({...a25,plan:[]},0,new Map()).queue,'attention')
assert.equal(queue27({...a25,stage:'Reviewed'},'',[]),'clearPlan')
const repeat27=demo24('EEC',2.39,['BAS011'])
repeat27.plan=asStudent(repeat27,best)
assert.equal(sum(repeat27.plan),14)
assert.equal(dashboardState(repeat27,0,new Map()).queue,'clearPlan')
assert.equal(decision27(repeat27),'')
const math27=codes.indexOf('BAS011')
const clash27={...repeat27,pins:{[math27]:['Freshmen A1|362L','']}}
assert.equal(asStudent(clash27,()=>solve(clash27.plan)),null)
const core27=conflictSet27(clash27)
assert(core27.includes(math27)&&core27.length>1)
for(const i of core27)assert(asStudent(clash27,()=>solve(core27.filter(j=>j!==i))))
console.log('Version 27 queues, credit checks, retake decisions and conflict identification passed')
const legacy28={...a25,overload:{state:'Approved',key:JSON.stringify([activeID,a25.g,a25.plan.map(i=>[codes[i],courses[i][7]]),settings.revision])}}
assert.equal(planApproval({...legacy28,plan:legacy28.plan.slice().reverse()}),'Approved')
assert(!approvalStillApplies28({...legacy28,plan:legacy28.plan.slice(1)}))
assert(!groupReport(repeat27).rows.some(r=>r.i===math27))
const omitted28={...repeat27,excluded:['BAS011']}
omitted28.plan=asStudent(omitted28,best)
assert(!omitted28.plan.includes(math27))
assert.match(retakeNote28(omitted28),/BAS011/)
const recovery28={...repeat27,mode:'recovery',recoveryLoad:12}
assert.equal(cap28(recovery28),12)
const drafts28=options28(recovery28)
assert.equal(drafts28.length,3)
for(const d of drafts28){assert(d&&sum(d.plan)<=12);assert.equal(validatePlan(d),'')}
const pair29=demo24('EEC',2.39,['BAS011','BAS021'])
pair29.plan=asStudent(pair29,best)
const stable29=snapshot(pair29)
const retakes29=generate29(pair29,'balanced'),corePlan29=generate29(pair29,'core29')
assert.equal(retakes29.plan.filter(i=>isRetake(pair29,i)).length,2)
assert(corePlan29.plan.some(i=>isRetake(pair29,i)))
assert(corePlan29.plan.filter(i=>core29(pair29).includes(i)).length>=retakes29.plan.filter(i=>core29(pair29).includes(i)).length)
for(const option of [retakes29,corePlan29,...alternateWeeks29(pair29)]){
 assert.equal(validatePlan(option),'')
 assert(sum(option.plan)<=14)
}
assert.equal(snapshot(pair29),stable29)
const held29={...pair29,held29:[math27]}
assert(generate29(held29,'core29').plan.includes(math27))
assert.equal(removal29(held29,math27),null)
assert.equal(dashboardState(omitted28,0,new Map()).queue,'attention')
const changed29={groups:{'1 EEC B1':{ELC151:['002L']},'1 EEC B2':{ELC121:['011B']}},rooms:{'1 EEC B1|ELC151|002L':'H 1','1 EEC B2|ELC121|011B':'H 1'}}
assert.equal(roomConflicts29(changed29).size,2)
changed29.groups['1 EEC B2']={ELC151:['002L']}
changed29.rooms['1 EEC B2|ELC151|002L']='H 1'
assert.equal(roomConflicts29(changed29).size,0)
const example29=demo24('EEC',2.4)
example29.plan=asStudent(example29,best)
const movement29=structuredClone(currentCalendar)
movement29.rooms['1 EEC B1|ELC151|022B']='Other room'
const roomStudent29={meetings:[['1 EEC B1','ELC151','022B']]}
assert(roomChanges29(roomStudent29,movement29).includes('ELC151'))
const before29=structuredClone(settings)
const walk29=asStudent(example29,()=>solve(s.plan))
assert(walk29)
for(const i of example29.plan)for(const t of walk29[i].times)assert(!walk29[i].online)
assert.equal(JSON.stringify(before29),JSON.stringify(settings))
assert.equal((levels28(2).match(/<option/g)||[]).length,6)
assert(finalProblem({...a25,rollover:true}))
assert.equal(planApproval({...a25,g:3.1}),'Pending')
const key25=codes[online25[0]]
assert(impact({lms:[key25]},{groups:{}}).includes(key25))
assert(!impact({lms:[key25]},currentCalendar).length)
const locked25=a25.plan.find(i=>!sol25[i].online&&courses[i][7]>1)
const pinned25={...a25,mode:'recovery',recoveryLoad:1,pins:{[locked25]:[partKey(sol25[locked25],true),partKey(sol25[locked25],false)]}}
assert.equal(asStudent(pinned25,best).length,0)
pinned25.recoveryLoad=courses[locked25][7]
assert.deepEqual(asStudent(pinned25,best),[locked25])
settings.advanced={ELC141:{any:['BAS011','ELC151'],co:['ELC151'],hours:36}}
assert.equal(ruleProblem('ELC141',a25),'')
assert(ruleProblem('ELC141',{...a25,hours:35}))
assert(ruleProblem('ELC141',{...a25,pass:['BAS022']}))
assert(asStudent(a25,()=>bundled(codes.indexOf('ELC141'),[])).includes(codes.indexOf('ELC151')))
`,browser)
console.log('Version 29 retake tradeoffs, course holds, alternative weeks and room conflict checks passed')
console.log('Version 25 LMS exclusions, recovery workload locks, approvals, schedule impact, alternative prerequisites and corequisites passed')

// Exercise the local assistant through its form, without remote services.
const elements=new Map()
function element(key){
 if(!elements.has(key))elements.set(key,{
  children:[],value:'',querySelector:element,append(node){this.children.push(node)},
  replaceChildren(...nodes){this.children=nodes},add(node){this.append(node)},
  showModal(){},focus(){},setAttribute(k,v){this[k]=v}
 })
 return elements.get(key)
}
browser.document={
 getElementById:element,createElement:()=>element(Symbol()),documentElement:{lang:'en'},
 body:{classList:{contains(){return false},toggle(){}}}
}
browser.Option=class{constructor(text,value){Object.assign(this,{text,value})}}
vm.runInContext(fs.readFileSync('web/assistant.js','utf8'),browser)
vm.runInContext(`
 settings={};loadCurriculum()
 data=[{...a25,name:'Test Alpha',id:'QA-01'},{...b24,name:'Test Beta',id:'QA-02'}]
 s=data[0]
`,browser)
const beforeChat=vm.runInContext('JSON.stringify(data)',browser)
element('askPlanner').onclick()
function ask(q){
 element('input').value=q
 element('form').onsubmit({preventDefault(){}})
 return element('.chatLog').children.at(-1).textContent
}
assert.match(ask('Who is eligible for 21 CH?'),/Test Alpha/)
assert.match(ask('ELC 141 prerequisites'),/BAS022/)
assert.match(ask('Who failed BAS011?'),/Test Beta/)
assert.match(ask('Who has CGPA below 2.4?'),/Test Beta/)
assert.match(ask('QA-02'),/2.39/)
assert.match(ask('Failed courses'),/BAS011/)
assert.match(ask('QA-01'),/21 CH/)
assert.match(ask('My timetable'),/LMS/)
assert.match(ask('DEMO-09'),/No matching student/)
assert.equal(element('select').value,'')
assert.equal(vm.runInContext('JSON.stringify(data)',browser),beforeChat)
element('plannerChat').onclose()
assert.equal(element('.chatLog').children.length,0)
element('navSwitch').onclick()
assert.equal(element('navSwitch')['aria-expanded'],'false')
element('navSwitch').onclick()
assert.equal(element('navSwitch')['aria-expanded'],'true')
console.log('Assistant lookups, read-only behavior, chat clearing and navigation passed')

element('askPlanner').onclick()
vm.runInContext("data[1].history=[{year:2025,term:0,g:2.1},{year:2025,term:1,g:2.3}]",browser)
assert.match(ask('Who has CGPA >= 3?'),/^1 \/ 2/)
assert.match(ask('Who has CGPA > 3?'),/^0 \/ 2/)
assert.match(ask('Who has more than 2 warnings?'),/^0 \/ 2/)
assert.match(ask('Students with at least 2 warnings'),/Test Beta/)
assert.match(ask('مين عنده معدل >= ٣؟'),/^1 \/ 2/)
assert.match(ask('مين عنده اكتر من ٢ انذارات؟'),/^0 \/ 2/)
assert.match(ask('What is the GPA of an unknown student named Sarah?'),/could not identify/)
assert.equal(element('select').value,'')
assert.doesNotMatch(ask('Sarah GPA'),/Test Alpha|Test Beta/)
element('plannerChat').onclose()
vm.runInContext(`
 const prior26=activeID
 data=[s={...a25,scheduleID:activeID,stage:'Finalized',affected:[],ruleVersion:settings.revision||''}]
 s.overload={state:'Approved',key:approvalKey(s)}
 activeID='next-test';loadTermPlans()
 assert.equal(s.termPlans[prior26].stage,'Finalized')
 activeID=prior26;loadTermPlans()
 assert.equal(planLabel(s),'Finalized · Overload Approved')
 s.stage='Draft';s.affected=['Meeting changed']
 changeStage('Finalized')
 assert.notEqual(stageOf(s),'Finalized')
 assert.match(finalProblem(s),/reviewed/)
 changeStage('Reviewed');changeStage('Finalized')
 assert.equal(stageOf(s),'Finalized')
 const ex26={code:'HUM801',title:'Test elective',hours:2,d:'EEC',pool:'U',terms:[3],requires:'BAS011',offer:'lms'}
 const draft26=electiveDraft(),oldIDs26=codes.slice()
 editElective(draft26,'',ex26)
 assert.throws(()=>editElective(electiveDraft(),'',{...ex26,code:'ELC141'}))
 assert.throws(()=>editElective(electiveDraft(),'',{...ex26,terms:[]}))
 settings=draft26;loadCurriculum()
 const idx26=codes.indexOf(ex26.code),stu26=demo24('EEC',3)
 assert.deepEqual(codes.slice(0,oldIDs26.length),oldIDs26)
 assert.equal(academicIssue(idx26,[],stu26),'')
 assert.match(academicIssue(idx26,[],{...stu26,level:3}),/Eligible terms/)
 assert.match(academicIssue(idx26,[],{...stu26,d:'CES'}),/department/)
 assert.match(academicIssue(idx26,[],{...stu26,pass:[]}),/BAS011/)
 assert.equal(choices.EEC[idx26][0].mask,0n)
 assert.equal(choices.CES[idx26].length,0)
 assert.equal(impact({lms:['HUM801']},currentCalendar).length,0)
 assert(!Object.hasOwn(currentCalendar.groups['Online Courses'],'HUM801'))
 assert.equal(degree({...stu26,plan:[idx26]}).slots.find(x=>x.k==='HUM801').status,'Planned')
 activeID='other';loadCurriculum();assert.equal(choices.EEC[idx26].length,0)
 activeID=prior26
 editElective(settings,'HUM801',{...ex26,offer:'campus',d:'',title:'Updated'})
 loadCurriculum()
 assert.equal(courseAt('HUM801')[1],'Updated')
 assert.equal(choices.EEC[idx26].length,0)
 editElective(settings,'HUM801',{...ex26,offer:'off'})
 loadCurriculum()
 assert.match(academicIssue(idx26,[],stu26),/Unavailable/)
 settings.electives.HUM801.retired=true;loadCurriculum()
 assert.match(academicIssue(idx26,[],stu26),/Removed/)
 assert.equal(degree({...stu26,pass:[...stu26.pass,'HUM801']}).slots.find(x=>x.k==='HUM801').status,'Passed')
 const beforeSlots26=degree(stu26).total
 updateElectiveSlots(settings,'EEC','U',[1,3,5,7,9,10])
 updateElectiveSlots(settings,'EEC','P3',[7,7,8,8])
 loadCurriculum()
 assert.equal(degree(stu26).total,beforeSlots26+5)
 assert.equal(maps.EEC.flat().filter(k=>slotPool('EEC',k)==='P3').length,4)
 assert.equal(maps.EEC.flat().filter(k=>slotPool('EEC',k)==='P4').length,2)
 assert.equal(degree(demo24('CES',3)).total,165)
 updateElectiveSlots(settings,'EEC','U',[]);loadCurriculum()
 assert.match(academicIssue(codes.indexOf('HUMx13'),[],stu26),/filled/)
`,browser)
console.log('Version 26 numeric chat, student matching, rollover, finalization, elective rules, availability and retirement passed')

vm.runInContext(`
const mapBefore261=JSON.stringify([maps,data])
assert.match(electiveMapCatalog('EEC'),/RF Circuit Design/)
assert.doesNotMatch(electiveMapCatalog('EEC'),/Big Data Analytics/)
assert.match(electiveMapCatalog('CES'),/Big Data Analytics/)
assert.match(electiveMapCatalog('CES'),/Communication and Presentation Skills/)
assert.doesNotMatch(electiveMapCatalog('CES'),/RF Circuit Design/)
assert.match(electiveMapList('CES','U'),/Online LMS/)
assert.doesNotMatch(electiveMapList('EEC','U'),/HUM801/)
assert.match(electiveMapList('EEC','U',{...stu26,pass:['HUM801']}),/HUM801/)
assert.match(electiveMapCatalog('CES',null,'P1'),/data-pool="P3" open/)
assert.equal(JSON.stringify([maps,data]),mapBefore261)
`,browser)
console.log('Elective catalog, department filtering, slot links and historical results passed')

for(const filename of ['advising.js','advisor25.js','engine25.js','tour.js','index.html']){
 assert.doesNotMatch(fs.readFileSync('web/'+filename,'utf8'),/gpaProjection|gpaDialog|GPA simulator|futureG\b|future CGPA|GPA-bearing hours|Projected CGPA|Recovery simulator/i)
}
