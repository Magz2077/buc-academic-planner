const advisorTour=(()=>{
 const steps=[
  ['#plannerTab','Welcome to BUC Planner','This is where you plan a student’s semester. Follow the highlighted buttons to learn the steps. You can skip the tour and replay it from How to use.'],
  ['#askPlanner','Ask about your plans','Choose a student or the whole profile. Ask about warnings, a timetable, course eligibility or how to use a feature. The menu beside BUC Planner collapses the navigation.'],
  ['#defaultsBtn','Set your group once','Open Upload defaults and enter your name, preferred semester group and retake group. The planner uses these preferences for new uploads.'],
  ['#addBtn','Add your first student','Enter the student’s details or upload a statement PDF. Check the CGPA, level, passed courses and retakes before choosing Save and plan.'],
  ['#gen','Auto plan a student','Auto plan keeps your workload, exclusions and locks. Use Compare options to see tradeoffs before applying changes. Review the selected courses under Overview → Why this plan?'],
  ['#plannerTab','Plan with the student','Use Plan together for three trial schedules. Keep important courses, compare the weeks, then apply the option you agree on.'],
  ['#plannerTab','Review the timetable','Select a meeting in Course planning to adjust groups, lock or replace it. LMS electives count toward credits and stay outside the campus grid.'],
  ['#plannerTab','Record decisions','Eligible students can select 21 CH. Submit requests through the university. Record decisions and approval references in Overview → Approvals before finalizing an overload.'],
  ['#dashboardTab','Review your students','Filter Students by level, then review Needs attention or Needs decision on Dashboard. Review next student opens an unfinished plan. Course demand counts plans in this profile.'],
  ['#plannerTab','Review retakes and graduation','Review failed courses in Recovery planner. Under Academic progress, compare how a failed course or summer pass affects your estimated graduation date.'],
  ['#printBtn','Print or share','Print plan previews the advising form. Under Documents, Student package & calendar creates a ZIP or calendar. Verify the ID before sharing.'],
  ['#batchBtn','Work with a group','Select draft plans to generate together. Review individual approvals and conflicts before finalizing or exporting forms.'],
  ['#accountName','Protect your work','Back up the profile with PDFs before switching devices. Use Dashboard → Recycle bin to restore a deleted record. Sample plans last only in this tab.']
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
  plannerNavigationUI.restore()
  window.scrollTo(0,0)
  document.querySelector(document.body.classList.contains('navClosed')?'#navSwitch':'#plannerTab').focus({preventScroll:true})
 }
 function start(auto=false){
  if(panel.open||!account)return
  marker='bucTour1:'+account.user
  if(auto)try{if(localStorage.getItem(marker))return}catch{}
  plannerNavigationUI.expandForTour()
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
