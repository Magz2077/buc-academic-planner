const paths=['M2 9l10-5 10 5-10 5z M6 11v6q6 5 12 0v-6M22 9v7','M3 5h18v16H3zM7 3v4m10-4v4M3 10h18','M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z','M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M8 4v4h4V4zM14 10v4h4v-4zM6 16v4h4v-4z','M6 9l6 6 6-6','M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4','M5 12l4 4L19 6','M6 6l12 12M18 6L6 18']
const icon=(i,n=18)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[i]+'"/></svg>'
logo.innerHTML=icon(0,26);term.innerHTML=icon(1)+' '+termName(currentCalendar);printBtn.innerHTML=icon(2)+'Print plan';gen.innerHTML=icon(3)+'Auto plan'
const courses=[
['BAS113','Mathematics III','BAS012','202L 262T','', '245ca9','e5efff'],
['BAS114','Differential Equations','BAS012','222L 342T','002T 022L','7143b4','f0e8ff'],
['ELC141','Electrical Circuits','BAS022','102L 242B 421T','062L 271T 322B','00776b','daf5ee'],
['ELC121','Electronics I','','121T 142B 362L','','a44923','ffeadb'],
['ELC151','Logic Design','','022B 061T 322L','042L 202B 241T','a53365','fce5f0'],
['ELC161','Computer Programming II','BAS023','002L 432B 451T','162L 222B 371T','126986','dff3fc'],
['ELC164','Linear Algebra','','','104T 142L','265da9','e3edff']]
const course=(code,title,ch,term,slot='',req='',dept='',kind='')=>courses.push([code,title,req,slot,slot,['8a5224','3548a6','17704a','953668'][courses.length%4],['fff1d9','e7ecff','dff7eb','ffe8f4'][courses.length%4],ch,term,dept,kind])
courses.forEach((c,i)=>c.push(3,3,i===0||i===3?'EEC':i===6?'CES':'',''))
course('BAS011','Mathematics I',3,1,'362L 422T')
course('BAS021','Physics I',3,1,'142L 222B 261T')
course('BAS031','Mechanics I',3,1,'002T 442L')
course('BAS041','Chemistry',3,1,'071T 122B 402L')
course('BAS061','Engineering Drawing and Projection',4,1,'021L 034T 102B')
course('HUMx22','Information Technology',2,1,'','','','Elective')
course('BAS012','Mathematics II',3,2,'','BAS011')
course('BAS022','Physics II',3,2,'','BAS021')
course('BAS032','Mechanics II',3,2)
course('BAS023','Computer Programming I',2,2)
course('BAS033','Engineering Production',3,2)
course('HUMx25','Engineering History',2,2)
course('HUM012','English Language',2,2,'161L 171T')
course('BAS115','Complex Functions',3,4,'','BAS114')
course('ELC152','Computer Organization and Architecture',3,4,'','ELC151')
course('ELC162','Data Structures and Algorithms',3,4,'','ELC161','CES')
course('ELC124','Basic Electronics',3,4,'','','CES')
course('ELC132','Electromagnetics I',3,4,'','BAS022','EEC')
course('BASx51','Statistics',2,4,'','','EEC')
course('ELC123','Electronics II',3,4,'','ELC121','EEC')
course('HUM111','Human Rights',1,4,'551L','','','Online')
course('HUMx13','Communication and Presentation Skills',2,0,'562L','','','Elective')
course('HUMx15','Management of Human Resources',2,0,'002L','','','Elective')
course('HUMx16','Decision Making and Problem Solving',2,0,'032L','','','Elective')
course('HUMx14','Scientific Thinking and Technical Report Writing',1,0,'551L','','','Online')
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';')
const more=[
['ELC215','Signal Analysis and Systems',5,'BAS115'],['ELC252','Microprocessors and Microcontrollers',5,'ELC152'],
['ELC261','Algorithms Analysis and Design',5,'ELC161','CES'],['ELC265','Database Systems',5,'ELC161','CES'],
['ELC222','Electronic Circuits I',5,'ELC123','EEC'],['ELC231','Electromagnetics II',5,'ELC132','EEC'],
['BASx61','Engineering Economics',5,'','',2],['HUMx17','Industrial and Environmental Safety',0,'','',2,'Elective'],['HUMx24','Entrepreneurship',0,'','',2,'Elective'],
['ELC211','Analog Communications',6,'ELC215','EEC'],['ELC262','Theory of Computing',6,'ELC261','CES'],['ELC280','Control Systems',6,'ELC215'],
['ELC314','Data Communication and Networks',7],['ELC316','Digital Signal Processing',7,'ELC215'],['ELC361','Embedded Systems',7,'ELC252'],
['ELC364','Software Engineering',7,'ELC161','CES'],['ELC371','Artificial Intelligence',7,'ELC262','CES'],['ELC351','Parallel and Distributed Systems',7,'ELC152','CES'],
['ELC313','Digital Communications',7,'ELC211','EEC'],['ELC331','Microwave Circuits',7,'ELC231','EEC'],
['ELC369','Fundamentals of Image Processing',7,'','',3,'Specialization'],
['ELC376','Data Science and Machine Learning',8,'ELC371','CES'],
['ELC431','Antenna Engineering',9,'ELC331','EEC'],['ELC461','Computer Networks',9,'ELC314'],['ELC462','Compiler',9,'ELC152','CES'],['ELC493','Graduation Project I',9,'','CES',3,'Project'],['ELC491','Graduation Project I',9,'','EEC',3,'Project'],['HUMx71','Legislation and Professional Ethics',9,'','',2],
['ELC368','Introduction to Malware Analysis',9,'','CES',3,'Specialization'],['ELC451','Sensor Networks and IoT',9,'','CES',3,'Specialization'],['ELC476','Big Data Analytics',9,'','CES',3,'Specialization'],['ELC432','RF Circuit Design',9,'','EEC',3,'Specialization']]
for(let [k,n,t,r='',d='',ch=3,kind=''] of more)course(k,n,ch,t,'',r,d,kind)
courses.find(c=>c[0]==='BASx51')[9]=''
const review={'Review-PM':'Projects Management • course code missing','Review-SI':'Societal Issues • HUM111 also used for Human Rights','COM446':'Program Project Management • check bylaw','COM456':'Mobile Computing • check bylaw'}
const notes={ELC461:'Bylaw ELC461 • timetable says ELC462',ELC491:'Bylaw ELC491 • timetable says ELC492',ELC493:'Project I • confirm eligibility',HUM111:'Human Rights only • verify title',ELC432:'Confirm lab requirements',HUMx24:'Listed as Enterp.',BASx61:'Verify tutorial requirement'}
for(const [code,title,t,req,dept='',ch=3] of [
 ['BAS116','Numerical Techniques',6,'BAS114'],['ELC263','Operating Systems',6,'ELC152','CES'],['ELC226','Electronic Circuits II',6,'ELC222','EEC'],['ELC352','Real-Time Systems',8,'ELC363','CES'],['ELC363','Image Processing',8,'ELC316','CES'],['ELC343','Electrical Machines and Drives',8,'ELC141'],['ELC325','Integrated Circuits Design',8,'ELC226','EEC'],['ELC469','Network Security',10,'ELC461','CES'],['ELC450','Quality Engineering',10,''],['ELC494','Graduation Project II',10,'ELC493','CES',5],['ELC492','Graduation Project II',10,'ELC491','EEC',5],['ELC411','Optical Communication Systems',10,'ELC313','EEC'],['ELC413','Wireless and Mobile Communications',10,'ELC313','EEC']
])course(code,title,ch,t,'',req,dept)
const common=['BAS011 BAS021 BAS031 BAS041 BAS061 U1','BAS012 BAS022 BAS032 BAS033 BAS023 HUM012 HUMx25']
const maps={
 CES:[...common,'BAS114 ELC164 ELC151 ELC161 ELC141 U2','BAS115 ELC162 U3 ELC152 HUM111 ELC124','BASx51 ELC215 ELC265 ELC261 ELC252 HUMx14','BAS116 ELC280 ELC262 ELC263 BASx61 U4','ELC314 ELC316 ELC361 ELC364 ELC371 ELC351','ELC376 ELC352 ELC363 ELC343 P1 U5','ELC461 ELC462 P2 P3 ELC493','ELC469 ELC450 ELC494 HUMx71 P4'],
 EEC:[...common,'BAS113 BAS114 ELC141 ELC121 ELC151 ELC161','HUM111 ELC132 BASx51 BAS115 ELC123 ELC152','ELC252 ELC222 ELC215 ELC231 BASx61 U2','ELC211 ELC280 BAS116 ELC226 U3 HUMx14','ELC316 ELC331 P1 ELC361 ELC313','P2 ELC343 P3 ELC314 U4 ELC325','ELC491 P4 ELC431 ELC461 HUMx71 U5','ELC492 ELC411 P5 ELC450 ELC413']
}
for(let d in maps)maps[d]=maps[d].map(row=>row.split(' '))
const termFor=(i,d)=>maps[d].findIndex(row=>row.includes(codes[i]))+1
const season=t=>t%2?'Fall':'Spring'
function mapRow(k,d){
 if(k.length===2)return [k[0]==='U'?'HUMxxx':'ELC'+(slotCategory(d,k)==='P3'?'3xx':'4xx'),(k[0]==='U'?'University':'Program')+' elective '+k[1],k[0]==='U'?2:3,'']
 let c=courses[codes.indexOf(k)];return [k,c[1],c[7],c[2]]
}
function courseMap(d=s?.d||'EEC'){
 let total=0
 let body=maps[d].map((row,j)=>{
 let rows=row.map(k=>mapRow(k,d)),ch=rows.reduce((n,r)=>n+r[2],0);total+=ch
 return '<details open><summary>Term '+(j+1)+' · '+season(j+1)+' · '+ch+' CH</summary>'+rows.map(([k,title,h,req],index)=>row[index].length===2?
  '<details class="electiveTerm"><summary>'+esc(title)+' · '+k+' · '+h+' CH<small>'+electiveSlotPreview(d,row[index])+'</small></summary>'+electiveMapList(d,slotPool(d,row[index]))+'</details>':
  '<div class=maprow><b>'+k+'</b><div>'+title+(req?'<small>Requires '+req+'</small>':'')+'</div><b>'+h+' CH</b></div>').join('')+'</details>'
 }).join('')
 modal('Course map · 2022','<div class="row foot">'+['EEC','CES'].map(k=>'<button class="'+(k===d?'primary':'')+'" onclick="courseMap(\''+k+'\')">'+k+'</button>').join('')+'<b class=end>'+total+' CH</b></div><p class=entrynote>BUC Engineering · May 2022 · PDF pages '+(d==='EEC'?'108–111':'94–97')+'. Term 10 uses the semester table because the diagram shows 15 CH. Elective slots indicate when to take an elective. ‘Requires’ follows the semester tables, with Project I required before Project II per the course map. Actual offerings depend on the timetable.</p>'+electiveMapCatalog(d)+body)
 dlg.scrollTop=0
}
function courseHistory(d,a){
 return [...maps[d].map((row,j)=>[j+1,row.filter(k=>k.length>2)]),[0,codes.filter((k,i)=>!termFor(i,d)&&(!courses[i][9]||courses[i][9]===d||a.pass.includes(k)||a.f.includes(k)))]].map(([t,keys])=>'<details '+(t===1?'open':'')+'><summary>'+(t?'Term '+t+' · '+season(t):'Electives and other results')+'</summary>'+keys.map(k=>{let n=courses[codes.indexOf(k)][1];return '<div class=result><div>'+n+'<small>'+k+(a.grades?.[k]?' · '+esc(a.grades[k]):'')+'</small></div><select aria-label="'+k+'" name="'+k+'"><option>Unrecorded</option><option '+(a.pass.includes(k)?'selected':'')+'>Passed</option><option '+(a.f.includes(k)?'selected':'')+'>Failed</option></select></div>'}).join('')+'</details>').join('')
}
const first=c=>[1,2].includes(c[8]),codes=courses.map(c=>c[0])
const homePages=[]
let data=account.records
for(let a of data){a.level??=2;a.pass??=courses.filter(c=>first(c)&&!a.f.includes(c[0])).map(c=>c[0]);a.hours??=a.pass.reduce((v,k)=>v+courses[codes.indexOf(k)][7],0)}
let s=data[0],selected=()=>s.plan,limit=()=>s.g<policy.threshold?policy.low:s.g>=policy.qualify&&s.request===2?policy.extra:policy.normal
const sum=p=>p.reduce((n,i)=>n+courses[i][7],0)
const termOf=i=>termFor(i,s.d)
const available=()=>courses.map((_,i)=>i).filter(i=>!courses[i][9]||courses[i][9]===s.d||s.f.includes(codes[i]))
function decode([d,h,l,t]){return {day:+d,start:+h,len:+l,type:{L:'Lecture',T:'Tutorial',B:'Lab'}[t]}}
function mask(times){
 let m=0n
 for(let t of times){let {day,start,len}=decode(t),bits=((1n<<BigInt(len))-1n)<<BigInt(day*8+start);if(bits&m)throw Error('Overlapping bundle '+times);m|=bits}return m
}
const choices={EEC:[],CES:[]}
function refreshChoices(){
 homePages.splice(0,homePages.length,...Object.keys(timetable).filter(k=>/^Freshmen |^\d /.test(k)))
for(let dep in choices)for(let [i,c] of courses.entries()){
 let opts=choices[dep][i]=[]
 if(c[9]&&c[9]!==dep)continue
 for(let [page,v] of Object.entries(timetable)){
  let times=v[c[0]]
  if(!times||(/^\d/.test(page)&&!page.includes(dep)))continue
  if(page!=='Online Courses'&&c[0]==='ELC369'&&page==='3 CES B'&&times.length===1)continue
  if(c[0]==='BASx61'&&times.length===1)continue
  let label=page.replace(/^\d (CES|EEC) |^Freshmen | Courses$/g,'')
  if(page==='Online Courses')opts.push({page,label:'LMS',online:true,times:[],mask:0n})
  else opts.push({page,label,times,mask:mask(times)})
 }
}
for(let dep in choices)for(let list of choices[dep]){
 const originals=list.slice(),seen=new Set(originals.map(o=>String(o.mask)))
 for(let lec of originals)for(let practical of originals){
  if(lec===practical||lec.page.split(' ')[0]!==practical.page.split(' ')[0])continue
  const l=lec.times.filter(t=>t.endsWith('L')),p=practical.times.filter(t=>!t.endsWith('L'))
  if(!l.length||!p.length)continue
  let m=mask(l),n=mask(p)
  if(m&n)continue
  seen.add(String(m|n))
  list.push({split:true,label:lec.label+' / '+practical.label,page:lec.page+' + '+practical.page,lec,practical,times:[...l,...p],mask:m|n})
 }
}
}
refreshChoices()
let assigned={}
const partKey=(o,lecture)=>{const t=o.times.find(t=>t.endsWith('L')===lecture);return t?origin(o,t).page+'|'+o.times.filter(t=>t.endsWith('L')===lecture).join(','):''}
const opts=i=>{
 let lock=s.pins?.[i],list=choices[s.d][i]
 if(lock?.some(x=>x.startsWith('Online Courses|')))lock=null
 if(s.avoidGroups?.length&&!lock)list=list.filter(o=>!o.times.some(t=>s.avoidGroups.includes(origin(o,t).page)))
 return lock?list.filter(o=>(!lock[0]||partKey(o,true)===lock[0])&&(!lock[1]||partKey(o,false)===lock[1])):list
},group=i=>assigned[i]?.label||''
const origin=(o,t)=>o.split?(t.endsWith('L')?o.lec:o.practical):o
const meetings=i=>assigned[i].times.map(t=>({...decode(t),room:roomOf(origin(assigned[i],t).page,codes[i],t),source:origin(assigned[i],t)}))
function isRetake(a,i){return a.f?.includes(codes[i])}
function preferredFor(a,i){return isRetake(a,i)&&a.retake?a.retake:allowedHome(a,a.home)?a.home:""}
function retakeSelect(value,d){return homeSelect(value,d).replace('No preference','Use semester preference')}
function groupNames(a){return [a.home&&!allowedHome(a,a.home)?'Choose a new semester group':a.home,a.retake?'Retakes · '+a.retake:''].filter(Boolean).join(' · ')}
function solve(plan,prefer={}){
 const chosenVariant=savedVariant(plan)
 if(chosenVariant)return chosenVariant
 const result={},dead=new Map(),domains={},weight=plan.length+1
 let max=0
 for(let i of plan){
  let base=choices[s.d][i],pref=preferredFor(s,i),target=pref&&base.some(o=>!o.split&&o.page===pref)?pref:null
  const sorted=opts(i).map(o=>{
   let changes=0
   if(target)for(let lec of [true,false]){
    let t=o.times.find(t=>t.endsWith('L')===lec)
    if(t&&origin(o,t).page!==target)changes++
   }
   return {o,cost:changes*weight+Number(!!o.split)}
  }).sort((a,b)=>a.cost-b.cost)
  if(!sorted.length)return null
  const seen=new Set()
  domains[i]=sorted.filter(({o})=>{if(seen.has(o.mask))return false;seen.add(o.mask);return true})
  max+=domains[i].at(-1).cost
 }
 function visit(left,busy,budget){
  if(!left.length)return true
  const key=left.join(',')+'|'+busy
  if(dead.has(key)&&dead.get(key)>=budget)return false
  let index,domain,min=0
  for(let i of left){
   const possible=domains[i].filter(({o,cost})=>cost<=budget&&!(o.mask&busy))
   if(!possible.length)return false
   min+=possible[0].cost
   if(min>budget)return false
   if(!domain||possible.length<domain.length){index=i;domain=possible}
  }
  let rest=left.filter(i=>i!==index)
  for(let {o,cost} of domain){
   result[index]=o
   if(visit(rest,busy|o.mask,budget-cost))return true
  }
  dead.set(key,budget);return false
 }
 let low=0,high=max,answer=null
 while(low<=high){
  let mid=Math.floor((low+high)/2)
  if(visit(plan,0n,mid)){answer={...result};high=mid-1}else low=mid+1
 }
 return answer
}
function singleReason(i,p){
 let [k,,req,,,,,ch]=courses[i]
 const blocked=academicIssue(i,p);if(blocked)return blocked
 if(!opts(i).length)return k==='ELC369'&&s.d==='CES'?'Tutorial unconfirmed':k==='BASx61'?'Tutorial unconfirmed':'No verified section this semester'

 if(sum(p)+ch>limit())return 'Credit limit exceeded'
 return solve([...p,i])?'':'No conflict-free group'
}
function best(){return search25()}
function timesText(arr){return arr.map(t=>{let a=decode(t);return ['Sat','Sun','Mon','Tue','Wed','Thu'][a.day]+' '+(8+a.start)+':30–'+(8+a.start+a.len)+':30 '+a.type}).join(' · ')}
function directory(page=''){
 semesterView.open(currentCalendar,page||s?.home)
}
function allocation(){
 const report=groupReport(s,assigned)
 modal('Planned groups','<p>'+esc(groupNames(s)||'No preferred group')+'</p>'+s.plan.map(i=>{
  const row=report.rows.find(r=>r.i===i)
  return '<div class=foot><b>'+codes[i]+' · '+courses[i][1]+'</b>'+(row?' <span class="tag warn">Outside preferred group</span>':'')+(assigned[i].online?' · LMS, no campus meeting':'')+(assigned[i].split?' <span class=tag>Split groups</span>':'')+assigned[i].times.map(t=>'<small><b>'+origin(assigned[i],t).page+'</b> · '+timesText([t])+' · '+esc(roomLabel(roomOf(origin(assigned[i],t).page,codes[i],t)))+'</small>').join('')+(row?reasonsHTML(row):'')+'</div>'
 }).join('')+'<button onclick="batchHome()">Batch plans</button>')
}
function generate(){autoPlan27()}
function person(a,action){return '<button class="plain person" onclick="'+action+'"><span class="avatar big">'+esc(a.name.trim().split(/ +/).slice(0,2).map(n=>n[0]).join(''))+'</span><div><strong>'+esc(a.name)+'</strong><small>'+esc(a.id)+' · '+a.d+' · Level '+a.level+' · '+cohort(a)+'</small>'+(a.ta||a.home||a.retake?'<small>'+esc([a.ta,groupNames(a)].filter(Boolean).join(' · '))+'</small>':'')+'</div><span class=end>'+icon(4)+'</span></button>'}
function render(){
if(s?.variant&&s.variant.key!==planSignature(s))delete s.variant;printBtn.disabled=!s||!s.plan?.length;if(!s){gen.disabled=false;saveRecords([]);app.innerHTML='<article class=foot><h2>Start your student list</h2><p>Set your advisor name and group in Upload defaults. Then enter one record or upload multiple statements in Batch plans.</p><button class=primary onclick="entry()">Add your first student</button></article>';return}
s.plan??=[];let accepted=[];for(let i of s.plan)if(courses[i]&&!singleReason(i,accepted))accepted.push(i)
while(missingCoreq(s,accepted))accepted=accepted.filter(i=>!(extended(codes[i]).co||[]).some(k=>!passedSet(s).has(k)&&!accepted.includes(codes.indexOf(k))))
if(accepted.length!==s.plan.length){
 if(!priorPlans.has(JSON.stringify([activeID,s.id]))&&JSON.stringify(s.versions?.[0]?.state)!==snapshot(s)){
  s.versions=[{when:Date.now(),state:JSON.parse(snapshot(s))},...(s.versions||[])].slice(0,15)
 }
 s.affected=[...new Set([...(s.affected||[]),...s.plan.filter(i=>!accepted.includes(i)).map(i=>codes[i])])]
 s.stage=''
}
s.plan=accepted;s.pins=Object.fromEntries(Object.entries(s.pins||{}).filter(([k])=>accepted.includes(+k)));assigned=solve(accepted);printBtn.disabled=!accepted.length
trackPlans();saveRecords(data)
let p=selected(),used=sum(p),stat=(a,b)=>'<div class=stat><small>'+a+'</small><b>'+b+'</b></div>'
let agenda=Array.from({length:6},()=>[]),grid='',days=['Day','Sat','Sun','Mon','Tue','Wed','Thu']
for(let r=0;r<7;r++)for(let k=0;k<9;k++){
 let label=!k?days[r]:r?'':'<b>'+(7+k)+':30</b><span>to '+(8+k)+':30</span>'
 grid+='<div class="cell '+(!r||!k?'day ':'')+(!k?'dayCol':'')+'" style="grid-area:'+(r+1)+'/'+(k+1)+'">'+label+'</div>'
}
let buckets=Array.from({length:15},()=>[])
for(let i of available()){
if(settings.electives?.[codes[i]]?.retired&&!s.pass.includes(codes[i])&&!s.f.includes(codes[i]))continue
let [code,name,req,,,ink,bg,ch,t,,kind]=courses[i],on=p.includes(i),why=on?'':reason(i,p),color='--ink:#'+ink+';--bg:#'+bg,repeat=s.f.includes(code)
t=termOf(i)
if(on)for(const a of meetings(i)){
 const kind=a.type==='Tutorial'?'Section':a.type
 agenda[a.day].push({start:a.start,html:'<div role=button tabindex=0 data-meeting="'+i+'" style="'+color+'"><time>'+periods[a.start]+' – '+periods[a.start+a.len]+'</time><div><b>'+esc(name)+'</b><small>'+kind+' · '+esc(a.source.page)+' · '+esc(roomLabel(a.room))+'</small></div></div>'})
 grid+='<div class="event studentMeeting" data-time="'+a.day+a.start+a.len+(a.type==='Lecture'?'L':a.type==='Tutorial'?'T':'B')+'" role="button" tabindex="0" data-meeting="'+i+'" title="'+esc(name+' · '+kind+' · '+a.source.page+' · '+roomLabel(a.room))+'" style="'+color+';grid-row:'+(a.day+2)+';grid-column:'+(a.start+2)+' / span '+a.len+'"><b>'+esc(name)+'</b><span>'+kind+'</span><strong>'+esc(a.source.page)+'</strong><span class="roomLabel">'+esc(roomLabel(a.room))+'</span></div>'
}
buckets[repeat?0:why==='Passed'?14:kind==='Elective'?11:kind==='Specialization'?12:t||13].push('<label class=course data-course="'+i+'" data-reason="'+esc(why)+'" style="'+color+'"><input type=checkbox '+(on?'checked':'')+(why||s.stage==='Finalized'||s.pins?.[i]?' disabled':'')+' onchange="toggle('+i+')"><span class=stripe></span><div><b>'+name+'</b><small>'+code+' · '+ch+' CH'+(t?' · Term '+t:'')+(earlyOption(i)?' · Available early'+(kind==='Online'?' · LMS':''):'')+'</small>'+(notes[code]&&why!=='Passed'?'<small style="color:#975011">'+notes[code]+'</small>':'')+(why&&why!=='Passed'?'<small style="color:#975011">'+why+'</small>':'')+'</div><span class="end muted">'+(on?(assigned[i].split?'Lec '+assigned[i].lec.label+'<br>'+assigned[i].practical.times.filter(t=>!t.endsWith('L')).map(t=>t.endsWith('T')?'Sec':'Lab').filter((x,j,v)=>v.indexOf(x)===j).join('/')+' '+assigned[i].practical.label:group(i)):opts(i).length&&why!=='Passed'?opts(i).length+(opts(i).length===1?' option':' options'):'')+'</span></label>')
}
for(let k of s.f)if(!codes.includes(k))buckets[0].push('<div class=notice>'+esc(k)+' · No verified section this semester</div>')
let titles=['Retakes',...Array.from({length:10},(_,i)=>'Term '+(i+1)+' · '+(i%2?'Spring':'Fall')),'University electives','Specialization electives','Other online courses','Passed courses']
let list=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14].map(i=>buckets[i].length?'<details '+(i===0||i===11||i===s.level*2-2+currentCalendar.semester||buckets[i].some(x=>x.includes(' checked'))?'open':'')+'><summary>'+titles[i]+' ('+buckets[i].length+')</summary>'+buckets[i].join('')+'</details>':'').join('')
app.innerHTML=workflowBar()+'<div class=print>BUC Engineering · '+termName(currentCalendar)+' · '+planLabel(s)+'</div><article class="profile row">'+person(s,'students()')+stat('CGPA',s.g.toFixed(2))+stat('Passed hours',s.hours+' CH')+'<div class="row stat" style="flex:1.6"><div class=ring style="background:conic-gradient(#008679 '+used/limit()*100+'%,#e7eeef 0)"></div><div><small>Credit hours</small><b>'+used+' / '+limit()+'</b></div></div><button class="'+(warningCount(s)>0?'hasWarning':'')+'" onclick="warningEditor()">Warnings · '+(warningCount(s)===''?'Review':warningCount(s))+'</button>'+statementButton(s,data.indexOf(s))+'<button onclick="edit()">'+icon(5)+'Edit record</button>'+creditPicker()+'</article><div class=layout><article><div class="row between panel"><h2>Course selection</h2><span class=muted>'+p.length+' selected</span></div>'+list+'<div class="row between foot"><b>'+ (limit()-used)+' CH remaining</b><button onclick="if(editable()){delete s.variant;s.plan=[...new Set(s.plan.filter(i=>s.pins[i]).flatMap(i=>bundled(i,[])))];render()}" class=plain>Clear plan</button></div></article><article><div class="row between panel planTools"><h2>Weekly timetable</h2><div class=row><button class=smallbtn onclick="semesterView.studentPreview()" '+(p.length?'':'disabled')+'>Preview</button><button class="primary smallbtn" onclick="semesterView.studentPDF(this)" '+(p.length?'':'disabled')+'>Download PDF</button></div></div><div class="row studentOptions"><button class=smallbtn onclick="pickGroups()">Choose groups</button><button class="primary smallbtn" onclick="comparePlans()">Compare plans</button></div><div class="scroll studentGrid"><div class="week studentWeek">'+grid+'</div></div><div class=studentAgenda>'+(p.length?agenda.map((day,d)=>day.length?'<h3>'+calDays[d]+'</h3>'+day.sort((a,b)=>a.start-b.start).map(r=>r.html).join(''):'').join(''):'Select courses to see your weekly timetable.')+'</div><div class="foot row">'+s.d+(s.variant?' · Chosen alternative':'')+(Object.keys(s.pins).length?' · Manual groups': ' · Automatic groups')+(Object.values(assigned).some(o=>o.split)?' · Split':'')+' <button class="plain end" onclick="allocation()">Group details</button></div></article></div>'
mountStudent()
}
function toggle(i){
 if(!editable())return
 if(s.pins?.[i])return alert("Unlock this course in Preferences & locks first.")
 const next=s.plan.includes(i)?s.plan.filter(j=>j!==i):addBundle(i,s.plan).next
 if(next&&next.length>s.plan.length&&sum(next)>cap28(s)){render();return alert('Above recovery ceiling. Review Planning modes first.')}
 if(!next||missingCoreq(s,next)){render();return alert('Keep required corequisites together.')}
 s.excluded=[...new Set([...(s.excluded||[]),codes[i]])].filter(k=>!next.includes(codes.indexOf(k)))
 const old=app.querySelector?.('.list27')
 const state=old&&[old.scrollTop,app.querySelector('.filters27 input').value,app.querySelector('.filters27 select').value,[...old.querySelectorAll('details')].map(el=>el.open)]
 delete s.variant;s.plan=next;render()
 if(state){
  const list=app.querySelector('.list27'),input=app.querySelector('.filters27 input')
  input.value=state[1];app.querySelector('.filters27 select').value=state[2]
  if(state[1]||state[2])input.oninput()
  else list.querySelectorAll('details').forEach((el,n)=>el.open=state[3][n])
  list.scrollTop=state[0]
 }
}
function modal(title,body){dlg.innerHTML='<div class="row between"><h2>'+title+'</h2><button class=plain aria-label=Close onclick="dlg.close()">'+icon(7)+'</button></div>'+body;if(!dlg.open)dlg.showModal()}
function students(){
 modal('Students · '+data.length,'<div class=batch><div class=row><button class=primary onclick="entry()">＋ Add student</button><button onclick="entry();pdfInput.click()">Upload PDF</button><button onclick="batchHome()">Batch plans</button></div><div class=fields><label>Find student<input id=studentQuery type=search placeholder="Name, ID or group"></label><label>Level<select id=rosterLevel>'+levels28(rosterLevel28)+'</select></label><label>Warnings<select id=warningFilter><option value="">All students</option><option value="warn">One or more warnings</option><option value="clear">Zero warnings</option><option value="missing">Review CGPAs</option></select></label></div><small id=rosterTotal role=status></small><div id=roster></div></div>')
 function refreshRoster(){
  const q=studentQuery.value.trim().toLowerCase(),f=warningFilter.value
  rosterLevel28=rosterLevel.value;const ids=[]
  roster.innerHTML=data.map((a,i)=>{
   const n=warningCount(a)
   if(rosterLevel28&&+a.level!==+rosterLevel28)return ''
   if(![a.name,a.id,a.d,a.home,a.retake].join(' ').toLowerCase().includes(q)||f&&f!==(n===''?'missing':n?'warn':'clear'))return ''
   ids.push(a.id)
   return person(a,'openRoster28('+i+')').replace(icon(4),'<span class="tag '+(n>0?'warn':'')+'">'+warningLabel(a)+'</span>')
  }).join('')||'<p>No matching students</p>'
  rosterTotal.textContent=ids.length+' of '+data.length+' students'
  rosterIDs28=ids
 }
 studentQuery.oninput=rosterLevel.onchange=warningFilter.onchange=refreshRoster;refreshRoster();dlg.scrollTop=0
}
function choose(i){studentPage='courses';s=data[i];remember28();dlg.close();render()}
function edit(){if(!editable())return;entry(s,true)}

function homeSelect(value='',d=''){return '<option value="">No preference</option>'+homePages.filter(k=>!d||k.startsWith('Freshmen')||k.includes(d)).map(k=>'<option '+(k===value?'selected':'')+'>'+esc(k)+'</option>').join('')}
function entry(a={pass:[],f:[]},editing=false,msg='',reviewIndex=null,old=null,batchIndex=null){
let draft={...a};let extra=a.f.filter(k=>!codes.includes(k))
modal(reviewIndex!==null?'Review statement':editing?'Edit student':'Add student',(editing||reviewIndex!==null?'':'<label>Upload one or more BUC transcripts or enter details below<input id=pdfInput type=file multiple accept=".pdf,application/pdf" onchange="this.files.length>1?importBatch(this.files):readPDF(this)"></label>')+'<div class=entrynote id=note>'+esc(msg||'Original PDFs are saved in this browser. Use a private device.')+'</div><form id=record><div class=fields>'+[['name','Student name'],['id','Student ID'],['g','Cumulative GPA','type=number step=.01 min=0 max=4'],['hours','Passed hours','type=number min=0 max=300'],['level','Level (1 Freshmen, 2–5 years 1–4)','type=number min=1 max=5']].map(([k,title,attrs])=>'<label>'+title+'<input name="'+k+'" '+(attrs||'maxlength=90')+' required value="'+esc(a[k])+'"></label>').join('')+'<label>Department<select required name=d><option value="">Choose…</option>'+['EEC','CES'].map(d=>'<option '+(a.d===d?'selected':'')+'>'+d+'</option>').join('')+'</select></label><label>Advisor name for form (optional)<input name=ta maxlength=80 value="'+esc(a.ta??account.name)+'"></label><label>Semester courses<select name=home>'+semesterSelect(a)+'</select></label><label>Failed courses (retakes)<select name=retake>'+retakeSelect(a.retake,a.d)+'</select></label></div><p><b>Course history</b></p><div class=entrynote>Check results before saving. Unrecorded prerequisites remain blocked.</div>'+'<div id="historyRows">'+(a.d?courseHistory(a.d,a):'Choose a department to load its course map.')+'</div>' +'<label>Other failed codes, separated by commas<input name=extra value="'+esc(extra.join(', '))+'"></label><p class=entrynote>Saving checks your current courses again. Changing department rebuilds the plan.</p><div id=err class=danger role=alert></div><div class=row><button class=primary>Save and plan</button><button type=button onclick="dlg.close()">Cancel</button>'+(editing?'<button class="end danger" type=button onclick="removeStudent()">Delete record</button>':'')+'</div></form>')
if(reviewIndex!==null){record.querySelector('button.primary').textContent='Update review';record.querySelector('button[type=button]').onclick=reviewBatch}
dlg.scrollTop=0
const original=pendingPDF.get(a)
if(original||editing&&a.pdfKey)splitReview(a,original,old)
if(original){
 const view=document.createElement('button');view.textContent='View PDF';view.onclick=()=>showPDF(original);note.after(view)
}
function refreshHome(){
 const el=record.elements
 el.home.innerHTML=semesterSelect({d:el.d.value,level:el.level.value,home:el.home.value})
}
record.elements.level.oninput=refreshHome
record.elements.d.onchange=e=>{
 record.elements.retake.innerHTML=retakeSelect(record.elements.retake.value,e.target.value)
 refreshHome();let f=new FormData(record)
 for(let key of ['pass','f'])draft[key]=codes.filter(k=>f.has(k)?f.get(k)===(key==='pass'?'Passed':'Failed'):draft[key].includes(k))
 historyRows.innerHTML=e.target.value?courseHistory(e.target.value,draft):'Choose a department to load its course map.'
}
record.onsubmit=async e=>{e.preventDefault();let f=new FormData(e.target),v=k=>(f.get(k)||'').trim(),id=v('id'),name=v('name')
if(!id||!name||data.some(b=>b!==old&&(!editing||b!==s)&&b.id===id)){err.textContent='Enter a name and unique student ID.';return}
let other=v('extra').split(/[,\s]+/).filter(Boolean).map(k=>k.toUpperCase())
if(other.some(k=>!/^\w{3,12}$/.test(k)||codes.some(c=>c.toUpperCase()===k))){err.textContent='Use the term lists for known courses. Enter other codes without spaces.';return}
let b={...(editing?a:{}),modified:Date.now(),stage:"",advisorNote:a.advisorNote,ruleVersion:settings.revision||"",versions:a.versions,preferences:a.preferences,attempts:a.attempts||{},history:a.history||[],scheduleID:activeID,termPlans:editing?s.termPlans:undefined,id,name,ta:v('ta'),home:v('home'),retake:v('retake'),d:v('d'),hours:+v('hours'),level:+v('level'),g:+v('g'),f:[...codes.filter(k=>v(k)==='Failed'),...new Set(other)],pass:codes.filter(k=>v(k)==='Passed'),request:0}
if(!editing)b.preferences??=defaultPrefs29()
if(editing){
 b.request=a.request
 if(a.d!==b.d){b.excluded=[];b.pins={};b.variant=null;b.plan=[];b.permissions=[];b.overload=null}
 if(a.d===b.d)Object.assign(b,{plan:a.plan,pins:a.pins,variant:a.variant})
 if(a.id!==id)priorPlans.set(JSON.stringify([activeID,id]),snapshot(a))
}
if(old)return replaceRecord(old,b,original,batchIndex)
if((!editing&&reviewIndex===null)||(editing&&a.d!==b.d))b.plan=asStudent(b,best)
if(!editing&&reviewIndex===null&&b.preferences)asStudent(b,optimize)
if(original)pendingPDF.set(b,original)
if(editing&&a.pdfKey)b.pdfKey=a.pdfKey
if(reviewIndex!==null){queue[reviewIndex]={...queue[reviewIndex],a:b,checked:true,warning:'Reviewed'};reviewBatch();return}
if(original){
 const btn=e.target.querySelector('button.primary')
 btn.disabled=true
 try{
  await storePDFs([[b,original]])
  if(!btn.isConnected||!dlg.open){await erasePDFs([b]);return}
  if(!await saveRecords([b,...data]))throw Error('Save failed')
 }catch{if(b.pdfKey)await erasePDFs([b]).catch(()=>{});err.textContent='Could not save this PDF. Check browser storage.';btn.disabled=false;return}
 pendingPDF.delete(b)
}
if(editing)data[data.indexOf(s)]=b;else data.unshift(b)
s=b;remember28();dlg.close();render()}
}
function removeStudent(){confirmRemoval([s],false)}
function creditPicker(){
 if(s.g<policy.qualify)return ''
 const high=limit()===policy.extra
 return '<div class="creditPicker row"><b>Planning limit</b><div class=row><button aria-pressed="'+!high+'" onclick="setDraftLimit('+policy.normal+')">'+policy.normal+' CH</button><button aria-pressed="'+high+'" onclick="setDraftLimit('+policy.extra+')">'+policy.extra+' CH</button></div><span>'+(high?'Add eligible courses below. University approval is required above '+policy.normal+' CH.':'CGPA '+policy.qualify.toFixed(2)+' or higher qualifies for a '+policy.extra+' CH request.')+'</span></div>'
}
function setDraftLimit(n){
 if(!editable()||!s||s.g<policy.qualify||![policy.normal,policy.extra].includes(n))return
 if(sum(s.plan)>n)return modal('Keep your courses','<p>Remove '+(sum(s.plan)-n)+' CH before returning to '+policy.normal+' CH. No courses were removed.</p><button onclick="dlg.close()">Review courses</button>')
 s.request=n===policy.extra?2:0
 render()
}
function rules(){modal('Advising rules','<p>Below '+policy.threshold+' CGPA · '+policy.low+' CH<br>'+policy.threshold+' and above · '+policy.normal+' CH<br>'+policy.qualify+' and above · '+policy.extra+' CH with approval</p><p>'+termName(currentCalendar)+' · All '+Object.keys(timetable).length+' schedule pages are listed under Groups. The planner uses the 2022 bylaw and honors manual choices first, then minimizes departures from the preferred group and then split courses. Lectures may move to another group of the same year and department. Tutorials and labs stay together. Different courses can use different groups. The course map shows recommended terms separately from current availability. LMS courses have no meeting times and split cells reserve the full period.</p><p>Generate plan replaces selections, prioritizing available retakes and then courses that unlock more requirements. Eligible electives are included. Projects require '+policy.projectPct+'% of program credits. Required courses open in their mapped term or later. University electives may fill remaining slots early. Changing a selection can change the suggested groups. Seat counts and registration permissions are not available.</p><p>Unverified codes and incomplete groups are for reference only. Confirm flagged course codes, project requirements and elective eligibility before registration.</p><p>PDF import supports text-based BUC statements. Review all results before use. This is a planning draft and does not register courses.</p>')}
function parse(pages){
let a={pass:[],f:[],attempts:{},grades:{}},unmatched=[]
for(let rows of pages){
for(let [x,y,t] of rows){
let right=rows.filter(([u,v])=>Math.abs(v-y)<3&&u>x).sort((a,b)=>a[0]-b[0]).map(r=>r[2]),next=right[0]
if(/^Student Name$/i.test(t))a.name=next
if(/^ID Number$/i.test(t)){if(a.id&&a.id!==next)throw Error('Multiple IDs');a.id=next}
if(/^Passed Hours$/i.test(t))a.hours=next
if(/^CGPA$/i.test(t)&&next&&Number.isFinite(+next))a.g=+next
if(/Section Name/i.test(t))a.d=/electronics|electrical/i.test(t)?'EEC':/computer/i.test(t)?'CES':''
if(/Level Name/i.test(t))a.level=['','first','second','third','fourth','fifth'].findIndex(k=>k&&t.toLowerCase().includes(k))>0?['','first','second','third','fourth','fifth'].findIndex(k=>k&&t.toLowerCase().includes(k)):''
if(!/^[a-z]{3}[x0-9]\d\d$/i.test(t)&&!codes.some(c=>c.toUpperCase()===t.toUpperCase()))continue
let k=codes.find(c=>c.toLowerCase()===t.toLowerCase())||t
let grade=rows.find(([u,v,z])=>Math.abs(v-y)<3&&u-x>125&&u-x<175&&/^(?:[ABCDF][+-]?|P|W|I|FA)$/i.test(z))?.[2]?.toUpperCase()
if(/^F/.test(grade))a.attempts[k]=(a.attempts[k]||0)+1
if(!grade||!codes.includes(k)||['W','I'].includes(grade))unmatched.push(k)
if(grade&&!['W','I'].includes(grade))a.grades[k]=grade
}}
for(let [k,g] of Object.entries(a.grades))(/^F/.test(g)?a.f:a.pass).push(k)
if(!a.id||!Object.keys(a.grades).length)throw Error()
a.uncertain=[...new Set(unmatched)]
a.history=semesterCGPAs(pages)
if(a.history.length)a.g=a.history.at(-1).g
return [a,warningLabel(a)+' · '+a.history.length+' recorded terms. Review the extracted details and '+Object.keys(a.grades).length+' results. '+(unmatched.length?'Check unmatched courses manually: '+unmatched.join(', '):'')]
}
async function extractStatement(file){
 let pdf=await import('./pdf.min.mjs');pdf.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
 let doc=await pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise,pages=[]
 try{
 for(let n=1;n<=doc.numPages;n++){let page=await doc.getPage(n);pages.push((await page.getTextContent()).items.filter(i=>i.str?.trim()).map(i=>[i.transform[4],i.transform[5],i.str.trim()]))}
 return parse(pages)
 }finally{await doc.destroy()}
}
async function readPDF(input){
let file=input.files[0];if(!file)return
note.textContent='Reading transcript…'
try{let [a,m]=await extractStatement(file);if(input.isConnected&&dlg.open){const old=data.find(x=>x.id===a.id);if(old)return startUpdate(a,file,old);pendingPDF.set(a,file);let skipped=applyDefaults(a);entry(a,false,m+(skipped?" Preferred group unavailable for this year or department. Choose another group.":""))}}
catch{if(input.isConnected)note.textContent='Could not read this PDF. Use one text-based BUC statement per file or enter the details manually.'}
}
