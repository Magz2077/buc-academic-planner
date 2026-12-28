const blankForm=new Image()
blankForm.src='form.png'
const formFields={advisor:'',date:'',warnings:'',status:''}
function drawSheet(canvas,template,page,fields){
 const ctx=canvas.getContext('2d')
 canvas.width=3300;canvas.height=2550
 ctx.scale(3,3);ctx.drawImage(template,0,0,1100,850)
 ctx.fillStyle='#081a2c';ctx.textAlign='center';ctx.textBaseline='middle'
 function put(value,x,y,w,size=15){
  if(value==null||value==='')return
  ctx.font='600 '+size+'px Arial, sans-serif'
  ctx.fillText(String(value),x,y,w)
 }
 function tick(x,y){
  ctx.beginPath();ctx.strokeStyle='#092b45';ctx.lineWidth=2.5
  ctx.moveTo(x-6,y);ctx.lineTo(x-2,y+5);ctx.lineTo(x+7,y-6);ctx.stroke()
 }
 tick(currentCalendar.semester===1?461:551,148);tick(291,178)
 put(currentCalendar.year+' / '+(+currentCalendar.year+1),888,148,170)
 put(s.name,838,178,275);put(s.id,495,178,182)
 put(s.hours,812,208,109);put(s.g.toFixed(2),192,208,165)
 put(warningCount(s),475,208,145)
 if(fields.status)tick(Number(fields.status),236)
 put(fields.advisor||s.ta,146,551,149,13);put(fields.date,224,580,162,14)
 put(sum(s.plan),99,516,51)
 const pages=Math.ceil(s.plan.length/7)
 if(pages>1)put((page+1)+' / '+pages,1030,793,80,14)
 const notations={Lecture:'LR',Tutorial:'TL',Lab:'LB'}
 s.plan.forEach((i,index)=>{
  const classes=meetings(i)
  for(let a of classes){
   for(let h=a.start;h<a.start+a.len;h++){
    ctx.save();ctx.translate(40+(8*a.day+h+.5)*1040/48,386);ctx.rotate(-Math.PI/2)
    put(notations[a.type]+' – '+codes[i]+' – '+a.source.label,0,0,139,13)
    ctx.restore()
   }
  }
  if(Math.floor(index/7)!==page)return
  let y=551.5+29.5*(index%7)
  const labels=practical=>[...new Set(classes.filter(a=>(a.type!=='Lecture')===practical).map(a=>a.source.label))].join('/')||'—'
  put(courses[i][1],883,y,349,14);put(codes[i],624,y,148,14)
  put(assigned[i].online?"LMS":labels(false),457,y,52,14);put(labels(true),516,y,52,14)
  put(courses[i][7],397,y,49,14)
 })
}
function sheets(parent,fields){
 parent.replaceChildren()
 for(let p=0;p*7<s.plan.length;p++){
  let canvas=document.createElement('canvas')
  canvas.setAttribute('aria-label','Academic advising form, page '+(p+1))
  parent.append(canvas);drawSheet(canvas,blankForm,p,fields)
 }
}
async function previewPlan(advance=false){
 if(!s?.plan.length)return
 const checked=checks27(s)
 if(checked.block)return alert(checked.block)
 try{await blankForm.decode()}catch{modal('Print plan','The advising form could not load. Refresh and try again.');return}
 modal('Academic advising form','<div class=toolbar><span class=muted>Landscape · Letter · '+s.plan.length+' courses · '+sum(s.plan)+' CH</span><button class=primary id=sendPrint>'+icon(2)+'Print / Save PDF</button></div><form class=advice id=advice><label>Advisor<input maxlength=70 name=advisor placeholder="Optional"></label><label>Date<input type=date name=date></label><label>Warnings<input type=number min=0 max=99 name=warnings readonly placeholder="Review"></label><label>Student status<select name=status><option value="">Leave blank</option><option value="887">منتظم</option><option value="807">متأخر</option><option value="734">منذر</option><option value="650">مراقب</option><option value="572">متعثر</option></select></label></form><div class=preview></div>')
 const form=dlg.querySelector('form'),preview=dlg.querySelector('.preview')
 const fields={...formFields,warnings:warningCount(s),advisor:s.ta||account.name,date:formFields.date}
 for(let k in fields)form.elements[k].value=fields[k]
 function refresh(){Object.assign(fields,Object.fromEntries(new FormData(form)));sheets(preview,fields)}
 form.onsubmit=e=>e.preventDefault()
 form.oninput=refresh
 dlg.querySelector('#sendPrint').onclick=()=>{
  if(!form.reportValidity())return
  if(checks27(s).block)return alert('Review plan before printing.')
  refresh();formFields.advisor=fields.advisor;formFields.date=fields.date
  paper.replaceChildren(...preview.children);dlg.close();window.print();if(advance===true)advance27()
 }
 refresh();dlg.scrollTop=0
}
window.addEventListener('beforeprint',()=>{
 if(!s?.plan.length||checks27(s).block){paper.replaceChildren();return}
 const form=dlg.open&&dlg.querySelector('#advice')
 if(form||!paper.children.length)sheets(paper,form?Object.fromEntries(new FormData(form)):formFields)
})
window.addEventListener('afterprint',()=>paper.replaceChildren())
