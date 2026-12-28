function recycle25(){
 modal('Recycle bin','<div class=batch><p>Removed students and their attachments remain in this profile until you permanently delete them. The bin is excluded from exported backups.</p>'+(trash25.map(({record:a,at},i)=>'<div class=item><span>'+esc(a.name+' · '+a.id)+'<small>'+new Date(at).toLocaleDateString()+'</small></span><button onclick="recoverRecord('+i+',false)">Restore</button><button class=danger onclick="recoverRecord('+i+',true)">Delete permanently</button></div>').join('')||'<p>Recycle bin empty</p>')+'<output class=danger></output></div>')
}
async function recoverRecord(i,purge){
 const item=trash25[i],a=item.record
 if(!purge&&data.some(x=>x.id===a.id))return alert('This student ID already exists. The removed copy will stay in the bin.')
 if(purge&&!confirm('Permanently erase '+a.name+' and all attached statements from this profile? This cannot be undone.'))return
 dlg.querySelectorAll('button').forEach(b=>b.disabled=true)
 trash25.splice(i,1)
 const next=purge?data:[...data,a]
 lastSaved=null
 if(!await saveRecords(next)){trash25.splice(i,0,item);recycle25();return alert('Could not save. Review browser storage.')}
 if(purge)await erasePDFs(attachmentRows([a])).catch(()=>alert('Some files could not be removed from browser storage.'))
 else{data=next;s??=a;loadTermPlans()}
 dlg.close();openDashboard()
}
function saveFile25(blob,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob);link.download=name;link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function calendar25(start,end,a=s,solution=assigned){
 if(!start||!end||start>end)throw Error('Choose a valid first and last class date.')
 const begin=Date.parse(start+'T00:00:00Z'),finish=Date.parse(end+'T00:00:00Z'),day=86400000
 if(!Number.isFinite(begin+finish)||finish-begin>366*day)throw Error('Choose dates within one year.')
 const clean=v=>String(v).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1')
 const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BUC Planner//Advising//EN','CALSCALE:GREGORIAN','X-WR-TIMEZONE:Africa/Cairo']
 let events=0
 for(const i of a.plan)for(const t of solution[i].times){
  const m=decode(t),date=begin+((m.day+6-new Date(begin).getUTCDay()+7)%7)*day
  if(date>finish)continue
  const prefix=new Date(date).toISOString().slice(0,10).replaceAll('-','')+'T'
  const time=h=>prefix+String(h+8).padStart(2,'0')+'3000'
  const count=1+Math.floor((finish-date)/(7*day)),group=origin(solution[i],t).page
  lines.push('BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@buc-planner','DTSTAMP:'+stamp,'DTSTART;TZID=Africa/Cairo:'+time(m.start),'DTEND;TZID=Africa/Cairo:'+time(m.start+m.len),'RRULE:FREQ=WEEKLY;COUNT='+count,'SUMMARY:'+clean(courses[i][1]+' · '+calTypes[t[3]]+' · '+group),'LOCATION:'+clean(roomLabel(roomOf(group,codes[i],t))),'DESCRIPTION:'+clean(codes[i]+' · '+planLabel(a)),'END:VEVENT')
  events++
 }
 if(!events)throw Error('No campus meetings within those dates. LMS courses have no calendar events.')
 lines.push('END:VCALENDAR')
 return lines.map(line=>{
  let result='',length=0
  for(const ch of line){const size=new TextEncoder().encode(ch).length;if(length+size>75){result+='\r\n ';length=1}result+=ch;length+=size}
  return result
 }).join('\r\n')+'\r\n'
}
function share25(){
 if(validatePlan(s))return alert('Review the plan first.')
 modal('Student package & calendar','<form class=batch id=shareForm25><p>'+esc(s.name)+' · '+planLabel(s)+'. Select what to include. Academic forms include grades information and warnings. Private notes and original statements are excluded. Nothing is sent automatically.</p><div class=fields><label><input type=checkbox name=week checked> Weekly timetable</label><label><input type=checkbox name=advice> Advising form</label><label><input type=checkbox name=remaining> Remaining requirements</label><label><input type=checkbox name=warnings> Academic warnings</label><label><input type=checkbox name=ics> Calendar (.ics)</label><label>Instructions<select name=lang><option value=en>English</option><option value=ar>العربية</option></select></label><label>First class date<input name=start type=date></label><label>Last class date<input name=end type=date></label></div><p>Calendar repeats weekly in Cairo time. Check holidays after importing. LMS courses have no reserved time. Downloaded files are unencrypted.</p><output class=danger></output><div class=row><button class=primary>Download student ZIP</button><button type=button id=calendarOnly>Calendar only</button></div></form>')
 const form=shareForm25,out=form.querySelector('output')
 calendarOnly.onclick=()=>{try{saveFile25(new Blob([calendar25(form.elements.start.value,form.elements.end.value)],{type:'text/calendar'}),'Semester.ics')}catch(e){out.textContent=e.message}}
 form.onsubmit=async e=>{
  e.preventDefault()
  const f=new FormData(form),files={},button=form.querySelector('button'),a=s
  button.disabled=true;out.textContent=''
  try{
   if(f.has('ics'))files['Semester.ics']=calendar25(f.get('start'),f.get('end'))
   const arabic=f.get('lang')==='ar'
   const lines=[a.name,termName(currentCalendar),planLabel(a),arabic?'راجع الخطة مع المرشد. التسجيل الرسمي على نظام الجامعة. المقررات الإلكترونية عبر منصة التعلم خارج مواعيد الجامعة.':'Review with your advisor. Register through the university system. Take LMS courses outside campus hours.',...a.plan.map(i=>courses[i][1]+' · '+(assigned[i].online?'LMS':assigned[i].page))]
   if(f.has('remaining'))lines.push('',arabic?'المقررات المتبقية بعد اجتياز الخطة':'Remaining if this plan is passed',...degree(a).slots.filter(x=>!['Passed','Planned'].includes(x.status)).map(x=>x.title+' · '+x.hours+' CH'))
   if(f.has('warnings'))lines.push(warningLabel(a))
   files['Read-me.txt']='\uFEFF'+lines.join('\r\n')
   if(f.has('week'))files['Timetable.pdf']=await packBytes(a,false)
   if(f.has('advice')){
    await blankForm.decode()
    files['Advising.pdf']=await makeDocument([a],{date:new Date().toLocaleDateString('en-GB')},()=>{},document.createElement('canvas'),blankForm)
   }
   if(dlg.open&&form.isConnected)saveFile25(workbookZip(files,'application/zip'),'Student-'+String(a.id).replace(/[^a-zA-Z0-9_-]/g,'_')+'.zip')
  }catch(err){out.textContent=err.message}finally{button.disabled=false}
 }
}
