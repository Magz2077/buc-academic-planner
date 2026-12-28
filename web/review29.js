// Group review shares the single-student planner's validation and approval rules.
function groupWizard29(){
 modal('Group planning','<div class=batch id=wizard29><p>Choose your advising group. Existing drafts stay intact until you generate plans. Finalized plans are skipped. Upload uses the selected group for matching statements only.</p><div class=fields><label>Department<select name=department><option>EEC</option><option>CES</option></select></label><label>Level<select name=level>'+levels28(s?.level||2)+'</select></label><label>Assigned group<select name=group></select></label></div><p id=summary29></p><button id=upload29>Upload statements</button><div class="row bottom"><button id=reviewGroup29>Review existing plans</button><button class=primary id=generateGroup29>Generate drafts</button></div></div>')
 const box=dlg.querySelector('#wizard29'),[dep,level,group]=box.querySelectorAll('select')
 dep.value=s?.d||'EEC'
 let list=[]
 function refresh(){
  list=data.filter(a=>a.d===dep.value&&(!level.value||+a.level===+level.value)&&(!group.value||a.home===group.value))
  const count=list.filter(a=>a.stage!=='Finalized').length
  box.querySelector('#summary29').textContent=list.length+' students · '+count+' editable · '+(list.length-count)+' finalized'
  box.querySelector('#generateGroup29').disabled=!count
  box.querySelector('#reviewGroup29').disabled=!list.length
 }
 function groups(){
  const a={d:dep.value,level:+level.value,home:s?.home||uploadPrefs.home}
  group.innerHTML=level.value?semesterSelect(a).replace('No preference','All assigned groups'):'<option value="">All groups</option>'
  refresh()
 }
 dep.onchange=level.onchange=groups;group.onchange=refresh;groups()
 box.querySelector('#upload29').onclick=()=>{
  const criteria={d:dep.value,level:level.value,group:group.value}
  showGuide(false);batchHome()
  const input=dlg.querySelector('input[type=file]')
  input.onchange=()=>importBatch(input.files,criteria)
  input.click()
 }
 box.querySelector('#reviewGroup29').onclick=()=>quickReview29(list)
 box.querySelector('#generateGroup29').onclick=async()=>{
  if(!confirm('Rebuild the editable drafts for this group? Locked meetings, exclusions and workload limits will be kept.'))return
  const changes=[],kept=[]
  if(!await progress28(list.filter(a=>a.stage!=='Finalized'),a=>{
   const draft=generate29(a,a.mode||'balanced')
   if(draft)changes.push([a,draft]);else kept.push(a.id)
  }))return
  for(const [a,d] of changes)Object.assign(a,d)
  render();if(!document.getElementById('overview').hidden)openDashboard();quickReview29(list,kept)
 }
}
function quickReview29(list,kept=[]){
 if(!list)list=reviewIDs25.map(id=>data.find(a=>a.id===id)).filter(Boolean)
 if(!list.length)return alert('No students selected. Check your filters.')
 reviewIDs25=list.map(a=>a.id)
 selectedIDs=new Set(reviewIDs25)
 const cache=new Map(),rows=list.map((a,n)=>{
  const r=dashboardState(a,n,cache)
  const group=[a.home,a.retake].filter(Boolean).join(' / ')||'Automatic'
  return '<details class=person29 data-row="'+n+'"><summary><b>'+esc(a.name)+'<small>'+esc(a.id+' · '+group)+'</small></b><span>'+a.g.toFixed(2)+' CGPA</span><span>'+r.hours+' / '+cap28(a)+' CH</span><span>'+a.f.length+' retakes</span><span>'+esc(kept.includes(a.id)?'Generation failed':queues27[r.queue])+'</span></summary><section></section></details>'
 })
 modal('Quick review','<div id=quick29 class=batch><p>Expand a student to review their courses and timetable. Check each decision individually before marking it reviewed.</p>'+rows.join('')+'<div class="row bottom"><button id=mark29 disabled>Mark checked reviewed</button><button id=lock29>Final checks</button><button class=primary id=packet29>Combined packet</button></div></div>')
 dlg.scrollTop=0
 const root=dlg.querySelector('#quick29'),checked=new Set(),mark=root.querySelector('#mark29')
 root.querySelector('#lock29').disabled=!!kept.length
 root.querySelector('#packet29').disabled=!!kept.length
 for(const item of root.querySelectorAll('.person29'))item.ontoggle=()=>{
  const panel=item.querySelector('section'),a=list[+item.dataset.row]
  if(!item.open||panel.children.length)return
  const c=checks27(a),reason=kept.includes(a.id)?'Generation failed · Previous plan kept':c.block
  const current=asStudent(a,()=>solve(a.plan))
  const detail=c.exceptions.map(r=>'<div>'+esc(name29(r.i))+reasonsHTML(r)+'</div>').join('')
  const choices=a.plan.map(i=>'<p>'+esc(name29(i)+' · '+(current?.[i]?.page||'Check groups')+(isRetake(a,i)?' · Retake':''))+'</p>').join('')
  panel.innerHTML='<div><b>'+esc(planLabel(a))+'</b>'+choices+(reason?'<p class=danger>'+esc(reason)+'</p>':'')+'<p>'+esc(c.notes.join(' · '))+'</p>'+detail+warnings29(a)+'<button data-open>Open appointment</button>'+
   (a.stage!=='Finalized'&&!reason?'<label><input type=checkbox> I reviewed this plan and its exceptions</label>':'')+'</div>'+week29(a)
  panel.querySelector('[data-open]').onclick=()=>{showGuide(false);choose(data.indexOf(a));if(a.stage!=='Finalized')appointment29()}
  const check=panel.querySelector('input')
  if(check)check.onchange=()=>{
   if(check.checked)checked.add(a);else checked.delete(a)
   mark.disabled=!checked.size;mark.textContent='Mark checked reviewed · '+checked.size
  }
 }
 mark.onclick=async()=>{
  if(!checked.size||[...checked].some(a=>a.stage==='Finalized'||checks27(a).block))return
  const patch={stage:'Reviewed',modified:Date.now()}
  root.inert=true
  if(!await saveRecords(data.map(a=>checked.has(a)?{...a,...patch}:a))){root.inert=false;return alert('Save failed. Review status was kept.')}
  for(const a of checked)Object.assign(a,patch)
  render();if(!document.getElementById('overview').hidden)openDashboard();quickReview29(list,kept)
 }
 root.querySelector('#lock29').onclick=()=>bulkReview()
 root.querySelector('#packet29').onclick=e=>packet29(list,e.currentTarget)
}
async function combined29(list,onProgress){
 await blankForm.decode()
 const result=await PDFLib.PDFDocument.create()
 for(const [n,a] of list.entries()){
  if(checks27(a).block)throw Error('Check plan for '+a.id)
  onProgress(n+1)
  const pair=await PDFLib.PDFDocument.load(await packBytes(a,true))
  for(const page of await result.copyPages(pair,pair.getPageIndices()))result.addPage(page)
 }
 return result.save()
}
async function packet29(list,button){
 if(!list.length)return alert('Select students first.')
 const label=button.textContent
 button.disabled=true
 try{
  const bytes=await combined29(list,n=>{if(!button.isConnected||!dlg.open)throw Error('Cancelled');button.textContent=n+' / '+list.length})
  if(button.isConnected&&dlg.open)saveFile25(new Blob([bytes],{type:'application/pdf'}),'BUC-Advising-and-Timetables-'+currentCalendar.year+'-S'+currentCalendar.semester+'.pdf')
 }catch(err){if(err.message!=='Cancelled')alert(err.message)}
 finally{button.disabled=false;button.textContent=label}
}
