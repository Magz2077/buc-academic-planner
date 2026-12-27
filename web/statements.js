const pendingPDF=new WeakMap()
function cohort(a){
 return +a.level===1?'Freshmen':a.d&&+a.level>=2&&+a.level<=5?(a.level-1)+' '+a.d:''
}
function allowedHome(a,k){return !!cohort(a)&&homePages.includes(k)&&k.startsWith(cohort(a)+' ')}
function semesterSelect(a){
 return '<option value="">'+(cohort(a)?'No preference':'Choose level and department')+'</option>'+homePages.filter(k=>allowedHome(a,k)).map(k=>'<option '+(a.home===k?'selected':'')+'>'+esc(k)+'</option>').join('')
}
function pdfTransaction(mode,action){
 return new Promise((ok,fail)=>{
  const req=indexedDB.open(account.admin&&!account.publisher?'bucPlannerPDF':'bucPlannerPDF:'+account.user,1)
  req.onupgradeneeded=()=>req.result.createObjectStore('files')
  req.onerror=()=>fail(req.error)
  req.onsuccess=()=>{
   const db=req.result
   try{
    const tx=db.transaction('files',mode)
    let out
    tx.oncomplete=()=>ok(out?.result)
    tx.onabort=()=>fail(tx.error)
    out=action(tx.objectStore('files'))
   }catch(e){fail(e)}finally{db.close()}
  }
 })
}
async function storePDFs(pairs){
 const entries=pairs.filter(([,file])=>file).map(([a,file])=>[a,file,crypto.randomUUID()])
 if(!entries.length)return
 if(account.local)for(const row of entries)row[1]=await sealBytes(await row[1].arrayBuffer(),'PDF '+row[2])
 await pdfTransaction('readwrite',store=>{for(const [,file,key] of entries)store.put(file,key)})
 for(const [a,,key] of entries){a.pdfKey=key;a.statementAt=Date.now();a.statementTerm=termName(currentCalendar)}
}
async function erasePDFs(records){
 const keys=records.map(a=>a.pdfKey).filter(Boolean)
 if(keys.length)await pdfTransaction('readwrite',store=>{for(const key of keys)store.delete(key)})
}
function statementButton(a,i){
 return '<button class=smallbtn onclick="studentPDF('+i+')">'+(a.pdfKey?'View PDF':'Attach PDF')+'</button>'
}
function pdfPanel(title){
 const panel=document.createElement('dialog')
 panel.className='pdfPanel'
 panel.innerHTML='<div class="row between"><h2>'+esc(title)+'</h2><button onclick="this.closest(\'dialog\').close()">Close</button></div><p role=status>Opening statement…</p><div class=viewer></div>'
 document.body.append(panel)
 panel.onclose=()=>panel.remove()
 panel.showModal()
 return panel
}
async function showPDF(file,panel=pdfPanel('Student statement')){
 const msg=panel.querySelector('p'),box=panel.querySelector('.viewer')
 try{
  if(!file||!(await file.slice(0,1024).text()).includes('%PDF-'))throw Error()
  const pdf=await import('./pdf.min.mjs')
  pdf.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
  const doc=await pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise
  if(!panel.open){doc.destroy();return}
  panel.addEventListener('close',()=>doc.destroy(),{once:true})
  msg.textContent=file.name
  box.innerHTML='<div class="row between"><button>Previous</button><span></span><button>Next</button></div><div style="overflow:auto;max-height:65vh"><canvas style="width:100%;min-width:660px"></canvas></div>'
  const [prev,next]=box.querySelectorAll('button'),canvas=box.querySelector('canvas')
  let page=1
  async function draw(n){
   prev.disabled=next.disabled=true
   try{
    const sheet=await doc.getPage(n),viewport=sheet.getViewport({scale:1500/sheet.getViewport({scale:1}).width})
    canvas.width=viewport.width;canvas.height=viewport.height
    await sheet.render({canvasContext:canvas.getContext('2d'),viewport}).promise
    canvas.parentElement.scrollTop=0;page=n
    box.querySelector('span').textContent='Page '+page+' of '+doc.numPages
    prev.disabled=n===1;next.disabled=n===doc.numPages
   }catch{msg.textContent='Cannot display this page.'}
  }
  prev.onclick=()=>draw(page-1);next.onclick=()=>draw(page+1)
  await draw(1)
 }catch{msg.textContent='Cannot display this PDF. Check the original file.'}
}
async function studentPDF(i){
 const a=data[i],panel=pdfPanel(a.name+' · '+a.id),msg=panel.querySelector('p')
 if(a.pdfKey){
  try{
   const file=await pdfTransaction('readonly',store=>store.get(a.pdfKey))
   if(file)return showPDF(account.local?new File([await openBytes(file,'PDF '+a.pdfKey)],'Statement.pdf',{type:'application/pdf'}):file,panel)
  }catch{msg.textContent='Browser storage is unavailable. Try again in this profile.';return}
 }
 msg.textContent='Attach the original BUC statement for this student. The PDF stays in this browser. Courses and grades remain unchanged.'
 const input=document.createElement('input')
 input.type='file';input.accept='application/pdf,.pdf'
 panel.querySelector('.viewer').append(input)
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return
  input.disabled=true;msg.textContent='Checking student ID…'
  try{
   const [record]=await extractStatement(file)
   if(!panel.open)return
   if(String(record.id).trim()!==String(a.id).trim()){msg.textContent='The PDF student ID does not match this record.';return}
   const copy={...a}
   await storePDFs([[copy,file]])
   try{if(!await saveRecords(data.map(v=>v===a?copy:v)))throw Error()}catch(e){await erasePDFs([copy]);throw e}
   a.pdfKey=copy.pdfKey
   render();if(dlg.open)batchHome()
   if(panel.open)showPDF(file,panel)
  }catch{msg.textContent='Could not attach the statement. Check the BUC PDF and available browser storage.'}
  finally{input.disabled=false;input.value=''}
 }
}
