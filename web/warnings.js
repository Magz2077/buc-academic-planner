const seasons=['Fall','Spring','Summer']
function semesterCGPAs(pages){
 const found=new Map()
 for(const rows of pages){
  const heads=rows.flatMap(([x,y,t])=>{
   const m=t.match(/\b(Fall|Spring|Summer)\b[^0-9]*(20\d\d)\s*[-/]\s*20\d\d/i)
   return m?[{x,y,year:+m[2],term:seasons.findIndex(s=>s.toLowerCase()===m[1].toLowerCase())}]:[]
  })
  for(const [x,y,t] of rows){
   if(!/^CGPA$/i.test(t))continue
   const h=heads.filter(o=>o.y>y&&o.x<x&&x-o.x<240).sort((a,b)=>a.y-b.y||b.x-a.x)[0]
   if(!h)continue
   const cell=rows.filter(([u,v])=>Math.abs(v-y)<3&&u>x&&u-x<65).sort((a,b)=>a[0]-b[0])[0]
   const g=cell?.[2]
   if(!/^\d(?:\.\d+)?$/.test(g)||+g>4)continue
   found.set(h.year*3+h.term,{year:h.year,term:h.term,g:+g})
  }
 }
 return [...found.values()].sort((a,b)=>a.year-b.year||a.term-b.term)
}
function warningCount(a){
 if(!a.history?.length)return ''
 let n=0
 for(const h of [...a.history].sort((a,b)=>a.year-b.year||a.term-b.term)){
  if(h.g>=policy.warning&&(h.term!==2||policy.summerReset))n=0
  else if(h.term!==2)n++
 }
 return n
}
function warningLabel(a){const n=warningCount(a);return n===''?'Review CGPAs':n+' warning'+(n===1?'':'s')}
function historyRow(h){
 return '<div class="row period"><label>Starting year<input required min=2000 max=2100 type=number name=yr value="'+h.year+'"></label><label>Semester<select name=season>'+seasons.map((v,i)=>'<option value="'+i+'" '+(i===h.term?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label>End CGPA<input name=avg required type=number min=0 max=4 step=any value="'+h.g+'"></label><button type=button onclick="const f=this.form;this.parentElement.remove();f.dispatchEvent(new Event(\'input\'))">Remove</button></div>'
}
function warningEditor(){
 const student=s
 modal('Academic warnings','<div class=batch><b>'+esc(student.name)+' · '+esc(student.id)+'</b><p>Enter the cumulative GPA at the end of each semester, starting with the earliest. Each Fall or Spring below '+policy.warning.toFixed(2)+' adds one warning. A low Summer CGPA leaves the count unchanged. A CGPA of '+policy.warning.toFixed(2)+' or higher '+(policy.summerReset?'in any semester':'in Fall or Spring')+' clears all warnings.</p><p class=entrynote>Check all terms before printing. These entries only affect warnings. Use Edit record to change the CGPA for course planning.</p><form id=warnForm><div id=periodRows>'+(student.history||[]).map(historyRow).join('')+'</div><div class=row><button type=button id=moreTerm>Add semester</button>'+(student.pdfKey?'<button type=button id=readHistory>Read saved PDF</button>':'')+'</div><output role=status id=warnMsg></output><button class=primary>Save warning history</button></form></div>')
 const form=dlg.querySelector('form'),rows=dlg.querySelector('#periodRows'),msg=dlg.querySelector('output')
 const recap=()=>{
 const values=Array.from(rows.children,row=>({year:+row.querySelector('[name=yr]').value,term:+row.querySelector('select').value,g:row.querySelector('[name=avg]').value})).sort((a,b)=>a.year-b.year||a.term-b.term)
 if(!values.length||values.some(h=>h.g==='')){msg.textContent='Complete the semester history to calculate warnings.';return}
 msg.innerHTML=values.map((h,i)=>'<small>'+seasons[h.term]+' '+h.year+'/'+(h.year+1)+' · '+Number(h.g).toFixed(2)+' · '+(h.g>=policy.warning&&(h.term!==2||policy.summerReset)?'Reset':h.term===2?'No change':'+1')+' → '+warningLabel({history:values.slice(0,i+1)})+'</small>').join('')+(Number(values.at(-1).g)!==student.g?'<p class=danger>Latest history differs from the planning CGPA. Verify both values.</p>':'')
 }
 form.oninput=recap;recap()
 dlg.querySelector('#moreTerm').onclick=()=>{rows.insertAdjacentHTML('beforeend',historyRow({year:currentCalendar.year,term:currentCalendar.semester-1,g:''}));recap()}
 if(student.pdfKey)dlg.querySelector('#readHistory').onclick=async()=>{
  try{
   const file=await pdfTransaction('readonly',store=>store.get(student.pdfKey))
   const [record]=await extractStatement(file)
   if(record.id!==student.id||!record.history.length)throw Error()
   if(!rows.children.length||confirm('Replace the displayed terms with values from the statement?'))rows.innerHTML=record.history.map(historyRow).join('');recap()
  }catch{msg.textContent='Cannot read semester CGPAs here. Enter them manually.'}
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const history=Array.from(rows.children,row=>({year:+row.querySelector('[name=yr]').value,term:+row.querySelector('select').value,g:+row.querySelector('[name=avg]').value})).sort((a,b)=>a.year-b.year||a.term-b.term)
  if(new Set(history.map(h=>h.year*3+h.term)).size!==history.length)return msg.textContent='Enter each semester once.'
  student.history=history;dlg.close();render()
 }
}
