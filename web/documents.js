async function storedStatement(a){
 const file=await pdfTransaction('readonly',store=>store.get(a.pdfKey))
 if(!file)throw Error('Missing PDF')
 return account.local?new File([await openBytes(file,'PDF '+a.pdfKey)],'Statement.pdf',{type:'application/pdf'}):file
}
async function splitReview(a,original,old){
 const form=record
 const viewer=document.createElement('aside')
 viewer.className='splitPDF'
 viewer.innerHTML='<p role=status>Opening statement…</p><div class=viewer></div>'
 const wrap=document.createElement('div')
 wrap.className='sideReview'
 form.before(wrap);wrap.append(viewer,form)
 Object.defineProperty(viewer,'open',{get:()=>viewer.isConnected&&dlg.open})
 const close=()=>viewer.dispatchEvent(new Event('close'))
 dlg.addEventListener('close',close,{once:true})
 const observer=new MutationObserver(()=>{if(!viewer.isConnected){observer.disconnect();close()}})
 observer.observe(dlg,{childList:true})
 const flagged=a.uncertain||[]
 for(const k of flagged){
  const input=form.elements.namedItem(k)
  if(input?.closest?.('.result')){
   input.closest('.result').classList.add('checkGrade')
   input.closest('details').open=true
  }
 }
 if(flagged.length)form.insertAdjacentHTML('afterbegin','<p class=checkGrade>Verify unclear, missing or unmatched results · '+esc(flagged.join(', '))+'</p>')
 if(old){
  form.elements.id.readOnly=true
  form.querySelector('button.primary').textContent='Review and replace'
  form.insertAdjacentHTML('afterbegin','<div class=notice>Existing student · '+esc(old.name)+' · CGPA '+old.g+' → '+esc(a.g)+' · Passed hours '+old.hours+' → '+esc(a.hours)+'<br>Previously passed, now missing · '+esc(old.pass.filter(k=>!a.pass.includes(k)).join(', ')||'None')+'</div>')
 }
 try{const source=original||await storedStatement(a);if(viewer.open)await showPDF(source,viewer)}
 catch{viewer.textContent='Original PDF unavailable on this device. Reattach it from Documents.'}
}
function startUpdate(a,file,old,index=null){
 if(!old||String(a.id).trim()!==String(old.id).trim())return alert('Student ID mismatch. The current record was kept.')
 if(!editable(old))return
 const periods=new Map([...(old.history||[]),...(a.history||[])].map(h=>[h.year*3+h.term,h]))
 const draft={...a,history:[...periods.values()],home:old.home,retake:old.retake,ta:old.ta}
 pendingPDF.set(draft,file)
 entry(draft,false,'Verify every change against the PDF. Reopen a finalized plan before replacing a statement.',null,old,index)
}
function newStatement(){
 if(!editable())return
 const old=s
 modal('Update from PDF','<label>New statement for '+esc(old.name)+' · '+esc(old.id)+'<input type=file accept=".pdf,application/pdf"></label><output role=alert></output>')
 const input=dlg.querySelector('input'),out=dlg.querySelector('output')
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return
  try{
   input.disabled=true;out.textContent='Reading statement…'
   const [a]=await extractStatement(file)
   if(input.isConnected&&dlg.open){out.textContent='';startUpdate(a,file,old)}
  }catch{out.textContent='Unreadable statement. Choose a text-based PDF.'}
  finally{input.disabled=false}
 }
}
async function replaceRecord(old,b,file,index){
 if(!file||!editable(old)||b.id!==old.id||!data.includes(old))return
 const gone=old.pass.filter(k=>!b.pass.includes(k))
 if(!confirm('Replace the statement for '+b.id+'? CGPA '+old.g+' → '+b.g+' · Passed CH '+old.hours+' → '+b.hours+'. Previously passed results removed: '+(gone.join(', ')||'none')+'. The old PDF will be archived locally. The current plan will be archived and a new draft generated.'))return
 Object.assign(b,{statements:[...(old.statements||[]),...(old.pdfKey?[{pdfKey:old.pdfKey,at:old.statementAt||null,g:old.g,hours:old.hours,term:old.statementTerm||'Previous upload'}]:[])],statementAt:Date.now(),statementTerm:termName(currentCalendar),modified:Date.now(),advisorNote:old.advisorNote,termPlans:old.termPlans,preferences:old.preferences,ruleVersion:settings.revision||'',request:old.request||0,pins:{},stage:'',versions:[{when:Date.now(),state:JSON.parse(snapshot(old)),before:{g:old.g,hours:old.hours,pass:old.pass,f:old.f}},...(old.versions||[])].slice(0,15)})
 b.plan=asStudent(b,best);asStudent(b,optimize)
 const button=record.querySelector('button.primary'),output=err
 button.disabled=true
 try{
  await storePDFs([[b,file]])
  if(!button.isConnected||!dlg.open||!await saveRecords(data.map(x=>x===old?b:x)))throw Error()
 }catch{await erasePDFs([b]).catch(()=>{});output.textContent='Update failed. The previous student record was kept.';button.disabled=false;return}
 priorPlans.set(JSON.stringify([activeID,b.id]),snapshot(b))
 data[data.indexOf(old)]=b;s=b
 if(index!==null)queue.splice(index,1)
 dlg.close();studentPage='overview';render()
 if(index!==null&&queue.length)reviewBatch()

}
async function packBytes(a,includeForm){
 const plan=asStudent(a,()=>{assigned=solve(a.plan);return semesterView.studentPlan()})
 const weekly=await semesterView.makePDF(plan.calendar,[plan.name],'',()=>{},plan)
 const bytes=new Uint8Array(await weekly.arrayBuffer())
 if(!includeForm)return bytes
 const forms=await makeDocument([a],{date:new Date().toLocaleDateString('en-GB')},()=>{},document.createElement('canvas'),blankForm)
 const pdf=await PDFLib.PDFDocument.load(forms),week=await PDFLib.PDFDocument.load(bytes)
 for(const page of await pdf.copyPages(week,week.getPageIndices()))pdf.addPage(page)
 return pdf.save()
}
async function exportPacks(list,includeForm,button){
 if(!list.length)return alert('Select students first.')
 const invalid=list.filter(a=>validatePlan(a))
 if(invalid.length)return alert('Review incomplete plans first · '+invalid.map(a=>a.id).join(', '))
 const title=button.textContent,files={}
 button.disabled=true
 try{
  if(includeForm)await blankForm.decode()
  for(const [i,a] of list.entries()){
   if(!button.isConnected||button.closest('dialog')&&!dlg.open)return
   button.textContent='Preparing '+(i+1)+' / '+list.length
   const id=String(a.id).replace(/[^a-zA-Z0-9_-]/g,'_')
   files[(i+1)+'-'+id+(includeForm?'-Advising':'-Timetable')+'.pdf']=await packBytes(a,includeForm)
  }
  if(!button.isConnected||button.closest('dialog')&&!dlg.open)return
  const link=document.createElement('a'),single=list.length===1&&!button.closest('dialog')
  const blob=single?new Blob(Object.values(files),{type:'application/pdf'}):workbookZip(files,'application/zip')
  link.download=single?Object.keys(files)[0]:'BUC-'+(includeForm?'Packages':'Timetables')+'-S'+currentCalendar.semester+'.zip'
  link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }catch(e){alert('Export failed · '+e.message)}
 finally{button.textContent=title;button.disabled=false}
}
