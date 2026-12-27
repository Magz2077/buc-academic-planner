const advisorTour=(()=>{
 const steps=[
  ['#plannerTab','Welcome to BUC Planner','This is where you plan a student’s semester. Follow the highlighted buttons to learn the steps. You can skip the tour and replay it from How to use.'],
  ['#defaultsBtn','Set your group once','Open Upload defaults and enter your name, preferred semester group and retake group. The planner uses these preferences for new uploads.'],
  ['#addBtn','Add your first student','Enter the student’s details or upload a statement PDF. Check the CGPA, level, passed courses and retakes before choosing Save and plan.'],
  ['#gen','Build a timetable','Generate a plan, then review the selected courses and credit limit. Open Timetable and use Choose groups to set groups manually or Compare plans to see other conflict-free options.'],
  ['#dashboardTab','Find students who need help','Open Dashboard and select a count to see students with warnings, incomplete plans or group conflicts. Choose Open to review a student.'],
  ['#printBtn','Check the advising form','Once a student has courses, use Print plan to review the weekly timetable and group assignments. Save the form as a PDF or print it.'],
  ['#batchBtn','Plan for a whole group','Use Batch plans to upload several statements, apply your defaults to existing students and export timetable ZIPs or print selected forms together.'],
  ['#accountName','Protect your work','Your plans stay in this browser. Open Advisor to download an encrypted backup or lock your profile. Keep the original PDFs separately.']
 ]
 const panel=document.getElementById('advisorTour')
 const find=q=>panel.querySelector(q)
 const card=find('article'),frame=find('.tourFrame'),next=find('.tourNext'),back=find('.tourBack')
 let index=0,marker,target
 function place(){
  if(!panel.open)return
  const r=target.getBoundingClientRect(),width=panel.clientWidth,height=panel.clientHeight
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))
  Object.assign(frame.style,{left:r.left-4+'px',top:r.top-4+'px',width:r.width+8+'px',height:r.height+8+'px'})
  const below=height-r.bottom-26,above=r.top-26
  card.style.maxHeight=Math.max(100,Math.max(above,below))+'px'
  const h=card.offsetHeight,w=card.offsetWidth
  card.style.left=clamp(r.left+(r.width-w)/2,12,width-w-12)+'px'
  card.style.top=clamp(below>=h||below>=above?r.bottom+14:r.top-h-14,12,height-h-12)+'px'
 }
 function show(i){
  index=i
  const [selector,title,description]=steps[i]
  target=document.querySelector(selector)
  find('.tourNumber').textContent='Planner tour  ·  '+(i+1)+' of '+steps.length
  find('.tourBar').style.width=(i+1)*100/steps.length+'%'
  find('h2').textContent=title
  find('p').textContent=description
  back.disabled=i===0
  next.textContent=i===steps.length-1?'Finish':'Next'
  target.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'})
  card.scrollTop=0
  place()
  next.focus({preventScroll:true})
 }
 function end(){
  if(marker)try{localStorage.setItem(marker,'done')}catch{}
  panel.close()
  window.scrollTo(0,0)
  document.querySelector('#plannerTab').focus({preventScroll:true})
 }
 function start(auto=false){
  if(panel.open||!account?.local)return
  marker='bucTour1:'+account.user
  if(auto)try{if(localStorage.getItem(marker))return}catch{}
  showGuide(false)
  panel.showModal()
  show(0)
  document.fonts.ready.then(place)
 }
 next.onclick=()=>index===steps.length-1?end():show(index+1)
 back.onclick=()=>show(index-1)
 find('.tourSkip').onclick=end
 panel.oncancel=e=>{e.preventDefault();end()}
 panel.onkeydown=e=>{
  if(e.key==='ArrowRight')next.click()
  if(e.key==='ArrowLeft')back.click()
 }
 window.addEventListener('resize',place)
 document.addEventListener('scroll',place,true)
 return {start}
})()
