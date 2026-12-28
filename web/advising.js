let studentPage='courses'
function turnStudent(step){
 const list=roster27(),a=list[list.indexOf(s)+step]
 if(a){s=a;remember28();render();window.scrollTo(0,0)}
}
function changePage(key){
 studentPage=key
 for(const el of app.querySelectorAll('[data-page]'))el.hidden=el.dataset.page!==key&&!(key==='courses'&&el.dataset.page==='week')
 app.querySelector('.tabLayout')?.classList.toggle('desk27',key==='courses')
 for(const el of app.querySelectorAll('[data-target]'))el.setAttribute('aria-pressed',el.dataset.target===key)
}
function mountStudent(){
 if(!app.querySelector)return
 const profile=app.querySelector('.profile'),bar=app.querySelector('.workflow'),layout=app.querySelector('.layout')
 const i=data.indexOf(s),m=degree(s),room=cap28(s)-sum(s.plan),tags=riskTags(s)
 const labels={overview:'Overview',courses:'Course planning',week:'Timetable',progress:'Academic progress',docs:'Documents'}
 const tab=(k,n)=>'<button data-target="'+k+'" onclick="changePage(this.dataset.target)">'+n+'</button>'
 const roster=roster27(),position=roster.indexOf(s)
 const switcher='<div class="row switcher"><button onclick="turnStudent(-1)" '+(!position?'disabled':'')+'>Previous</button><small>'+(position+1)+' / '+roster.length+'</small><button onclick="turnStudent(1)" '+(position===roster.length-1?'disabled':'')+'>Next</button></div>'
 bar.insertAdjacentHTML('beforeend',switcher)
 profile.querySelector('[onclick^=studentPDF]')?.remove()
 bar.before(profile)
 layout.classList.add('tabLayout')
 const [coursesPanel,weekPanel]=layout.children
 coursesPanel.dataset.page='courses';weekPanel.dataset.page='week'
 coursesPanel.querySelector('.panel').insertAdjacentHTML('beforeend','<button onclick="shortfall()">Course options</button>')
 weekPanel.querySelector('.studentOptions').insertAdjacentHTML('afterbegin','<button onclick="preferencesView()">Preferences & locks</button>')
 const meetingsCount=fitScore(assigned)
 const issues=validatePlan(s)
 const fits=room>0&&s.plan.length&&available().some(i=>!s.plan.includes(i)&&!reason(i,s.plan))
 const explain=room>0&&s.plan.length&&!fits?'<p class=entrynote>No additional eligible course fits the remaining '+room+' CH and current meeting times.</p>':''
 const summary='<article data-page="overview" class="vPanel"><div class="row between"><h2>Semester overview</h2>'+tab('courses',s.plan.length?'Adjust courses':'Select courses')+'</div><div class="row flags">'+tags.map(t=>'<b class="tag warn">'+t+'</b>').join('')+'</div>'+
 '<div class=metrics><div><b>'+s.plan.length+'</b>Selected courses</div><div><b>'+room+'</b>CH remaining</div><div><b>'+meetingsCount.campus+'</b>Campus days</div><div><b>'+m.earned+' / '+m.total+'</b>Mapped credits</div></div>'+
 explain+(issues?'<p class=danger>'+esc(issues)+'</p>':'')+(room>0&&s.plan.length?'<button onclick="shortfall()">Review unused credits</button>':'')+
 (sum(s.plan)>policy.normal?'<p class=notice>Overload · '+planApproval(s)+' · University approval required before registration.</p>':'')+
 s.plan.map(j=>'<div class="summaryCourse"><span><strong>'+esc(courses[j][1])+'</strong><small>'+codes[j]+(isRetake(s,j)?' · Retake':'')+'</small></span><span>'+esc(assigned[j].online?'LMS · No campus time':assigned[j].page)+'</span><b>'+courses[j][7]+' CH</b></div>').join('')+
 '<div class="row foot">'+tab('week','View timetable')+'<button onclick="allocation()">Group details</button></div><label>Private advisor notes<textarea maxlength=3000 rows=3 oninput="s.advisorNote=this.value" onchange="saveRecords(data)">'+esc(s.advisorNote||'')+'</textarea></label></article>'
 const electives=m.slots.filter(x=>x.key.length===2)
 const progress='<article class=vPanel data-page=progress><h2>Academic progress</h2><progress max="'+m.total+'" value="'+m.earned+'"></progress><p>'+m.earned+' / '+m.total+' CH · '+m.left+' remaining courses</p>'+['U','P'].map((k,n)=>{
  const slots=electives.filter(x=>x.key[0]===k)
  return '<p>'+(n?'Program':'University')+' electives · '+slots.filter(x=>x.status==='Passed').length+' of '+slots.length+' passed · '+slots.filter(x=>x.status==='Planned').length+' planned</p>'
 }).join('')+'<div class=row><button onclick="progressView()">Graduation progress</button><button onclick="degreeMap()">Course map</button><button onclick="futureView()">Future terms</button></div></article>'
 const docs='<article class=vPanel data-page=docs><h2>Documents</h2><div class=row>'+statementButton(s,i)+'<button onclick="edit()" '+(!account.local?'disabled':'')+'>Verify record</button><button onclick="newStatement()" '+(!account.local?'disabled':'')+'>Update from PDF</button><button onclick="historyView()">Plan history</button></div><h3>Downloads</h3><div class=row><button onclick="previewPlan()" '+(issues?'disabled':'')+'>Advising form</button><button onclick="semesterView.studentPDF(this)" '+(issues?'disabled':'')+'>Weekly timetable</button><button class=primary onclick="exportPacks([s],true,this)" '+(issues?'disabled':'')+'>Advising package</button></div>'+backupInfo()+'</article>'
 layout.insertAdjacentHTML('beforebegin','<div class=studentTabs>'+Object.entries(labels).map(([k,n])=>tab(k,n)).join('')+'</div>'+summary+progress+docs)
 enhanceStudent()
 mountDesk27(coursesPanel,weekPanel)
 mount28(coursesPanel,weekPanel,bar)
 changePage(studentPage)
}
function bulkReview(){
 const list=chosen().filter(a=>stageOf(a)!=='Finalized')
 if(!list.length)return alert('Select unfinished plans first.')
 const results=list.map(a=>[a,decision27(a)])
 const ok=results.filter(x=>!x[1]).map(x=>x[0])
 modal('Finalize selected plans','<div class=batch><p>Check the plans below. Only valid plans will be locked. University registration is separate.</p>'+results.map(([a,why])=>'<div class=item><span>'+esc(a.name+' · '+a.id)+'<small>'+esc(a.plan?.map(i=>codes[i]).join(', '))+'</small></span><b>'+esc(why||sum(a.plan)+' CH · Ready')+'</b></div>').join('')+'<div class=row><button onclick="batchHome()">Back</button><button id=doFinalize class=primary '+(!ok.length?'disabled':'')+'>Finalize '+ok.length+' plans</button></div></div>')
 doFinalize.onclick=async e=>{
  e.target.disabled=true
  const modified=Date.now()
  if(!await saveRecords(data.map(a=>ok.includes(a)?{...a,stage:'Finalized',modified}:a)))return alert('Save failed. Plans remain unlocked.')
  for(const a of ok)Object.assign(a,{stage:'Finalized',modified})
  render();if(!document.getElementById('overview').hidden)openDashboard();batchHome()
 }
}
function backupInfo(){
 if(!account.local)return ''
 const last=Number(localStorage.getItem('lastBackup:'+account.user)),due=!last||Date.now()-last>7*86400000
 return '<div class="backupLine row '+(due?'due':'')+'"><small>'+(last?'Last backup download requested · '+new Date(last).toLocaleDateString():'No backup requested on this browser')+(due?' · Weekly backup recommended':'')+' · Optional PDF attachments</small><button onclick="'+(account.publisher?'ownerTransfer(false)':'backupLocal()')+'">Encrypted backup</button><button onclick="verifyBackup()">Check backup</button></div>'
}
function verifyBackup(){
 modal('Check encrypted backup','<form class=batch id=verifyForm><p>Check a backup without replacing current records. Restore from the sign-in page using an unused profile name. Administrators can import from their account panel.</p><input name=file type=file required accept=".buc"><label>Backup password<input type=password name=pw required></label><button>Verify</button><output></output></form>')
 const form=verifyForm
 form.onsubmit=async e=>{
  e.preventDefault()
  const file=form.elements.file.files[0],out=form.querySelector('output')
  try{
   if(await file.slice(0,4).text()!=='BUC1')throw Error()
   const key=await deriveVault(form.elements.pw.value,new Uint8Array(await file.slice(4,20).arrayBuffer()))
   const {records,files}=JSON.parse(decoder.decode(await openBytes(file.slice(20),'BUC profile v1',key)))
   if(!Array.isArray(records))throw Error()
   out.textContent='Backup readable · '+records.length+' students · '+records.filter(a=>a.plan?.length).length+' plans · '+Object.keys(files||{}).length+' PDFs'
  }catch{out.textContent='Could not open backup. Check the file and password.'}
  form.elements.pw.value=''
 }
}
function mountBackupLine(){
 const line=app.querySelector('.backupLine')
 if(line)line.outerHTML=backupInfo()
}
