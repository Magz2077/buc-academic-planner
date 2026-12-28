// Display the administrator's schedule independently of any student's selections.
const semesterView=(()=>{
 const colors={L:['#e0f3ef','#00685e','#0f9985'],T:['#e7effe','#254d98','#4778d5'],B:['#f3eafd','#6b398f','#9956be']}
 const numeric=(a,b)=>a.localeCompare(b,'en',{numeric:true})
 const titleOf=k=>review[k]?.split(' • ')[0]||courses[codes.indexOf(k)]?.[1]||'Course pending review'
 function layout(c,g){
  if(g==="Online Courses")return {events:[],counts:calDays.map(()=>1),subjects:Object.keys(effectiveGroups(c)[g]),online:Object.keys(effectiveGroups(c)[g])}
  const events=timeRows({[g]:effectiveGroups(c)[g]}).sort((a,b)=>a.day-b.day||a.start-b.start||b.len-a.len||numeric(a.code,b.code))
  const days=calDays.map(()=>[])
  for(const e of events){
   e.room=rowRoom(e,c)
   const ends=days[e.day]
   let lane=ends.findIndex(t=>t<=e.start)
   if(lane===-1)lane=ends.length
   ends[lane]=e.start+e.len
   e.lane=lane
  }
  return {events,counts:days.map(d=>Math.max(1,d.length)),subjects:[...new Set(events.map(e=>e.code))].sort(numeric)}
 }
 function sheet(c,g,status,student){
  const {events,counts,subjects,online=[]}=student||layout(c,g)
  const total=counts.reduce((a,b)=>a+b,0),rh=Math.max(132,Math.floor(724/total))
  const height=Math.max(990,204+rh*total+62,student?0:280+online.length*34)+(student?online.length*25:0)
  const ink='#142f42',muted='#465e70',teal='#00786e'
  let out='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 '+height+'" role="img" aria-label="'+esc(g+' weekly schedule')+'" font-family="Arial, sans-serif">'
  const rect=(x,y,w,h,fill,r=0)=>out+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>'
  function txt(x,y,v,size=18,color=ink,weight=400,anchor='start',max=0){
   const width=measure.measureText(String(v)).width*size/20
   out+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'" text-anchor="'+anchor+'"'+(max&&width*1.1>max?' textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+esc(v)+'</text>'
  }
  const measure=document.createElement('canvas').getContext('2d')
  measure.font='bold 20px Arial'
  function eventTitle(e,x,cy,w,fg){
   const label=e.title||titleOf(e.code)+(review[e.code]?' *':'')
   const extra=student?38:19
   const max=w-23
   let size=e.len===1?17:20,rows
   for(;size>=13;size--){
    rows=[]
    for(const word of label.split(/\s+/)){
     const combined=rows.length?rows.at(-1)+' '+word:word
     if(!rows.length||measure.measureText(combined).width*size/20>max)rows.push(word)
     else rows[rows.length-1]=combined
    }
    if(rows.length*(size+2)+24+extra<=rh-16&&rows.every(line=>measure.measureText(line).width*size/20<=max*1.11))break
    if(size===13)break
   }
   const step=Math.min(size+2,(rh-36-extra)/rows.length)
   const top=cy+(rh-rows.length*step-23-extra)/2+size-2
   rows.forEach((line,i)=>txt(x+w/2,top+i*step,line,size,fg,700,'middle',max))
   txt(x+w/2,top+rows.length*step+4,calTypes[e.type],16,fg,400,'middle')
   if(student)txt(x+w/2,top+rows.length*step+23,e.group,16,fg,700,'middle',max)
   txt(x+w/2,top+rows.length*step+4+extra,roomLabel(e.room),16,fg,700,'middle',max)
  }
  rect(0,0,1400,height,'white')
  rect(42,32,7,82,teal,3)
  txt(68,53,'BUC   /   FACULTY OF ENGINEERING',17,teal,700)
  txt(68,101,g,student?33:40,ink,700,'start',student?770:580)
  txt(1358,55,termName(c),24,ink,700,'end')
  if(student)txt(1358,95,'ID '+student.id+'   /   '+student.department+'   /   '+student.credits+' CH',18,muted,600,'end',455)
  else txt(1358,95,status+'   /   '+(c.name||'Original BUC timetable'),18,muted,500,'end',650)
  txt(42,143,subjects.length+' courses    ·    '+events.length+' meetings    ·    '+new Set(events.map(e=>e.day)).size+' days',18,muted)
  if(!student&&g==='Online Courses'){
   txt(42,205,'LMS courses · Outside university hours',24,teal,700)
   online.forEach((k,i)=>txt(42,250+i*34,titleOf(k),21,ink,500,'start',1280))
   return {svg:out+'</svg>',height}
  }
  Object.keys(colors).forEach((t,i)=>{rect(957+i*144,129,15,15,colors[t][2],4);txt(982+i*144,143,calTypes[t],17,ink,600)})
  rect(42,163,1316,41,ink,7)
  txt(91,190,'DAY',15,'white',700,'middle')
  for(let i=0;i<8;i++)txt(218+i*152,190,periods[i]+' – '+periods[i+1],16,'white',600,'middle')
  let y=204
  counts.forEach((lanes,d)=>{
   const h=rh*lanes
   rect(42,y,1316,h,'#dbe5e9')
   rect(43,y,98,h-1,'#edf3f7')
   txt(92,y+h/2+6,calDays[d],19,ink,700,'middle')
   for(let i=0;i<8;i++)rect(142+i*152,y,151,h-1,d%2?'#f7fafb':'#ffffff')
   for(const e of events.filter(e=>e.day===d)){
    const x=142+e.start*152,w=e.len*152,cy=y+e.lane*rh
    const [bg,fg,edge]=colors[e.type]
    rect(x+4,cy+4,w-9,rh-9,bg,7);rect(x+4,cy+8,4,rh-17,edge,2)
    eventTitle(e,x,cy,w,fg)
   }
   y+=h
  })
  online.forEach((k,i)=>txt(42,height-65-25*(online.length-1-i),'LMS · '+titleOf(k)+' · Outside university hours',16,teal,600,'start',1280))
  rect(42,height-54,1316,1,'#cedde2')
  const note=student?'Student weekly timetable  ·  '+student.status+'  ·  Cairo local time':[g==='Online Courses'?'LMS courses take place outside university hours.':total>6?'Simultaneous meetings appear in separate rows.':'',subjects.some(k=>review[k])?'* Reference only. Verify with the department.':''].filter(Boolean).join(' ')
  txt(42,height-22,note||'Weekly group schedule  ·  Times shown in Cairo local time',16,muted)
  txt(1358,height-22,'BUC Academic Planner',16,teal,700,'end')
  return {svg:out+'</svg>',height}
 }
 async function makePDF(c,names,status,progress,student){
  const doc=await PDFLib.PDFDocument.create()
  for(let i=0;i<names.length;i++){
   progress(i+1,names.length)
   const {svg,height}=sheet(c,names[i],status,student)
   const img=new Image(),url=URL.createObjectURL(new Blob([svg.replace('<svg ','<svg width="2800" height="'+height*2+'" ')],{type:'image/svg+xml;charset=utf-8'}))
   try{
    img.src=url;await img.decode()
    const canvas=document.createElement('canvas')
    canvas.width=2800;canvas.height=2*height
    canvas.getContext('2d').drawImage(img,0,0)
    const blob=await new Promise(ok=>canvas.toBlob(ok,'image/jpeg',.92))
    canvas.width=canvas.height=1
    const picture=await doc.embedJpg(await blob.arrayBuffer())
    const page=doc.addPage([842,595]),fit=picture.scaleToFit(842,595)
    page.drawImage(picture,{x:(842-fit.width)/2,y:(595-fit.height)/2,...fit})
    await doc.flush()
   }finally{URL.revokeObjectURL(url)}
  }
  return new Blob([await doc.save()],{type:'application/pdf'})
 }
 const family=g=>g.startsWith('Freshmen')?'Freshmen':/^\d (CES|EEC) /.test(g)?g.slice(0,5):'Online & common'
 function viewer(host,c,initial,status='Active'){
  const all=Object.keys(effectiveGroups(c)).sort(numeric)
  if(!all.length){host.textContent='No groups available.';return}
  let group=all.includes(initial)?initial:all[0],choices=all
  const options=arr=>arr.map(x=>'<option>'+esc(x)+'</option>').join('')
  host.classList.add('semesterView')
  host.innerHTML='<div class=svControls><label>Year & program<select class=svYear><option value="">All groups</option>'+options([...new Set(all.map(family))])+'</select></label><label>Group<select class=svGroup></select></label><div class=svFlip><button aria-label="Previous group">‹</button><button aria-label="Next group">›</button></div><div class=svActions><button class=svMode>List view</button><button class=svPreview>PDF preview</button><button class="primary svDownload">Download PDF</button></div></div><div class=svBody></div><div class=svEnd><span class=svCount></span><button class="plain svAll"></button></div><div class=svMessage role=status></div>'
  const get=q=>host.querySelector(q),year=get('.svYear'),select=get('.svGroup'),body=get('.svBody'),mode=get('.svMode'),msg=get('.svMessage')
  let list=matchMedia('(max-width:680px)').matches
  function draw(){
   group=select.value
   const {events,subjects}=layout(c,group)
   get('.svCount').textContent='Group '+(choices.indexOf(group)+1)+' of '+choices.length
   get('.svAll').textContent='Download '+choices.length+' groups as one PDF'
   get('.svAll').hidden=choices.length<2
   mode.textContent=list?'Grid view':'List view'
   body.innerHTML=group==='Online Courses'?'<div class=svList><h3>LMS · Outside university hours</h3>'+subjects.map(k=>'<p>'+esc(titleOf(k))+'</p>').join('')+'</div>':list?'<div class=svList><h3>'+esc(group)+' · '+esc(termName(c))+'</h3>'+calDays.map((day,d)=>events.some(e=>e.day===d)?'<h4>'+day+'</h4>'+events.filter(e=>e.day===d).map(e=>'<div style="border-color:'+colors[e.type][2]+'"><b>'+periods[e.start]+' – '+periods[e.start+e.len]+'</b><span>'+esc(titleOf(e.code))+'</span><small>'+calTypes[e.type]+' · '+esc(roomLabel(e.room))+'</small></div>').join(''):'').join('')+'</div>':sheet(c,group,status).svg
   const flags=subjects.map(k=>[k,review[k]||notes[k]||(k==='ELC369'&&group==='3 CES B'?'Lecture only • tutorial unconfirmed':'')]).filter(([,n])=>n)
   const noteFor=(k,n)=>['ELC461','ELC491'].includes(k)?'Verify the course code against the bylaw.':k==='Review-SI'?'The source shares a code with Human Rights.':review[k]?n.split(' • ')[1]:n
   if(flags.length)body.insertAdjacentHTML('beforeend','<div class=notice>'+flags.map(([k,n])=>esc(titleOf(k)+' · '+noteFor(k,n))).join('<br>')+'</div>')
   msg.textContent=''
  }
  function filter(){
   choices=all.filter(g=>!year.value||family(g)===year.value)
   select.innerHTML=options(choices);select.value=choices.includes(group)?group:choices[0];draw()
  }
  year.onchange=filter;select.onchange=draw;mode.onclick=()=>{list=!list;draw()}
  get('.svFlip').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{select.selectedIndex=(select.selectedIndex+choices.length+(i?1:-1))%choices.length;draw()})
  async function exportPDF(names,preview){
   const win=preview?window.open('about:blank','_blank'):null
   if(win)win.opener=null
   const controls=host.querySelectorAll('button,select')
   controls.forEach(b=>b.disabled=true)
   try{
    const blob=await makePDF(c,names,status,(i,n)=>{msg.textContent='Preparing PDF · '+i+' of '+n})
    const link=document.createElement('a')
    link.href=URL.createObjectURL(blob)
    link.download='BUC-'+c.year+'-S'+c.semester+'-'+(names.length===1?names[0]:year.value||'All-groups')+'.pdf'
    if(win)win.location.replace(link.href);else link.click()
    msg.textContent=preview&&!win?'Popup blocked. PDF downloaded instead.':'PDF ready · '+names.length+' pages'
    setTimeout(()=>URL.revokeObjectURL(link.href),120000)
   }catch(e){if(win)win.close();msg.textContent='PDF creation failed. Try a single group or reload.'}
   finally{controls.forEach(b=>b.disabled=false)}
  }
  get('.svPreview').onclick=()=>exportPDF([group],true)
  get('.svDownload').onclick=()=>exportPDF([group],false)
  get('.svAll').onclick=()=>exportPDF(choices,false)
  filter()
 }
 function open(c=currentCalendar,group='',status='Active'){
  const d=document.createElement('dialog')
  d.className='semesterDialog'
  d.innerHTML='<div class="row between"><h2>'+esc(status)+' · Semester schedule</h2><button autofocus>Close</button></div><section></section>'
  document.body.append(d)
  d.querySelector('button').onclick=()=>d.close()
  d.onclose=()=>d.remove()
  viewer(d.querySelector('section'),c,group,status)
  d.showModal()
 }
 function draft(){
  if(calInput.disabled||!draftRows.length||draftRows.some(rowProblem)||!calYear.value||!calYear.checkValidity()){
   calError.textContent='Check the year and resolve any flagged meetings before previewing.';return
  }
  const groups={}
  for(const r of draftRows)((groups[r.group]??={})[r.code]??=[]).push(''+r.day+r.start+r.len+r.type)
  open({year:+calYear.value,semester:+calSemester.value,name:calName.value.trim()||'New timetable',groups,rooms:roomMap(draftRows)},scheduleGroup,'Draft')
 }
 function studentPlan(){
  if(!s?.plan?.length)return null
  const events=s.plan.flatMap(i=>assigned[i].times.map(t=>({
   code:codes[i],title:courses[i][1],day:+t[0],start:+t[1],len:+t[2],type:t[3],
   group:origin(assigned[i],t).page,room:roomOf(origin(assigned[i],t).page,codes[i],t),lane:0
  }))).sort((a,b)=>a.day-b.day||a.start-b.start)
  return {events,status:planLabel(s),online:s.plan.filter(i=>assigned[i].online).map(i=>codes[i]),counts:calDays.map(()=>1),subjects:s.plan.map(i=>codes[i]),name:s.name,id:s.id,department:s.d,credits:sum(s.plan),calendar:currentCalendar}
 }
 async function studentPDF(button,plan=studentPlan()){
  if(!plan||button.disabled)return
  const label=button.textContent
  button.disabled=true;button.textContent='Preparing…'
  try{
   const blob=await makePDF(plan.calendar,[plan.name],'',()=>{},plan)
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob)
   a.download='Weekly-Timetable-'+String(plan.id).replace(/[^a-zA-Z0-9_-]/g,'_')+'-'+plan.calendar.year+'-S'+plan.calendar.semester+'.pdf'
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }catch{alert('The timetable PDF could not be created. Reload and try again.')}
  finally{button.textContent=label;button.disabled=false}
 }
 function studentPreview(){
  const plan=studentPlan()
  if(!plan)return
  const d=document.createElement('dialog')
  d.className='semesterDialog'
  d.innerHTML='<div class="row between"><h2>Weekly timetable</h2><div class=row><button class=primary>Download PDF</button><button autofocus>Close</button></div></div><section class="semesterView svBody">'+sheet(plan.calendar,plan.name,'',plan).svg+'</section>'
  const [save,close]=d.querySelectorAll('button')
  save.onclick=()=>studentPDF(save,plan)
  close.onclick=()=>d.close()
  d.onclose=()=>d.remove()
  document.body.append(d);d.showModal()
 }
 return {open,viewer,draft,layout,sheet,makePDF,studentPlan,studentPreview,studentPDF}
})()
