// The assistant reads the active planner in memory. No message storage or network calls.
const plannerNavigationUI=(()=>{
 const button=document.getElementById('navSwitch'),key='bucNavClosed'
 let closed=false
 try{closed=localStorage.getItem(key)==='1'}catch{}
 function display(value){
  document.body.classList.toggle('navClosed',value)
  button.setAttribute('aria-expanded',String(!value))
  button.title=value?'Show navigation':'Hide navigation'
 }
 button.onclick=()=>{
  closed=!closed
  display(closed)
  try{localStorage.setItem(key,closed?'1':'0')}catch{}
 }
 display(closed)
 return {expandForTour:()=>display(false),restore:()=>display(closed)}
})()

;(()=>{
 const panel=document.getElementById('plannerChat'),find=q=>panel.querySelector(q)
 const field=find('input'),scope=find('select'),log=find('.chatLog'),chips=find('.chatChoices')
 const clean=t=>String(t).normalize('NFKC').toLowerCase().replace(/[أإآ]/g,'ا').replace(/[٠-٩]/g,n=>'٠١٢٣٤٥٦٧٨٩'.indexOf(n)).replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 const contains=(text,key)=>key&&(' '+text+' ').includes(' '+key+' ')
 const name=a=>a.name+' · '+a.id
 const title=k=>k+(courseAt(k)?' · '+courseAt(k)[1]:'')
 const active=()=>scope.value===''?null:data[Number(scope.value)]
 let useArabic=false
 const phrases={
 'Dashboard':'لوحة المتابعة','How to use':'دليل الاستخدام','Course map':'خريطة المقررات','Advising rules':'قواعد الإرشاد',
 'No matching student ID. Choose a student from this profile.':'رقم الطالب غير موجود. اختر الطالب من القائمة.',
 'No matching course code in the catalog.':'رمز المقرر غير موجود في الدليل.',
 'More than one student matches. Select one from the list or enter a unique ID.':'يوجد أكثر من طالب مطابق. اختر طالبًا من القائمة أو اكتب الرقم الجامعي.',
 'Choose a student above or enter a full student name or ID.':'اختر طالبًا أو اكتب اسمه بالكامل أو رقمه الجامعي.',
 'No planned courses.':'لا توجد مقررات في الخطة.','No campus meetings on this day.':'لا توجد محاضرات أو تمارين أو معامل في الجامعة في هذا اليوم.',
 'No direct time conflicts.':'لا يوجد تعارض مباشر في المواعيد.','No failed courses recorded.':'لا توجد مقررات رسب فيها الطالب.',
 'In the current plan':'ضمن الخطة الحالية','Already passed or equivalent':'اجتاز المقرر أو ما يعادله','Can be added to the current plan':'يمكن إضافته إلى الخطة الحالية',
 'Credit limit exceeded':'تجاوز الحد الأقصى للساعات','No conflict-free group':'لا توجد مجموعة دون تعارض','Review CGPAs':'راجع المعدلات التراكمية',
 'No additional courses fit this plan and selected limit.':'لا توجد مقررات إضافية تناسب الخطة والحد الحالي للساعات.',
 'eligible to request':'مؤهل لتقديم طلب','Eligible to request':'مؤهل لتقديم طلب','No overload in current plan':'لا يوجد حمل زائد في الخطة الحالية',
 'No verified offering for this selection.':'لا يوجد طرح مؤكد لهذا الاختيار.','LMS outside campus hours':'على منصة التعلم خارج ساعات الجامعة',
 'Passed':'ناجح','Failed':'راسب','Draft':'مسودة','Finalized':'نهائية','Reviewed':'تمت المراجعة','Not planned':'بلا خطة','Planned':'مخطط','Remaining':'متبقي','Blocked':'غير متاح',
 'Required passes':'متطلبات سابقة','Eligible terms':'الفصول المتاحة','Term':'الفصل','Semester':'الفصل الدراسي','Level':'المستوى','CGPA':'المعدل التراكمي','GPA':'المعدل','CH':'ساعة معتمدة',
 'warnings':'إنذارات','warning':'إنذار','Lecture':'محاضرة','Tutorial':'تمارين','Lab':'معمل','Sat':'السبت','Sun':'الأحد','Mon':'الاثنين','Tue':'الثلاثاء','Wed':'الأربعاء','Thu':'الخميس',
 'passed CH':'ساعة مجتازة','Preferred group':'المجموعة المفضلة','Retake group':'مجموعة الإعادة','Advisor':'المرشد','Estimated finish':'التخرج المتوقع','Spring':'الربيع','Fall':'الخريف','Summer':'الصيف',
 'Online LMS':'عبر منصة التعلم','On campus':'داخل الجامعة','Unavailable this semester':'غير متاح هذا الفصل','None listed':'لا يوجد','missing CGPA histories':'سجلات معدل غير مكتملة','selected limit':'حد الساعات المختار'
 }
 const arabicPattern=new RegExp('(?<![a-zA-Z])('+Object.keys(phrases).sort((a,b)=>b.length-a.length).map(x=>x.replaceAll('.', '\\.')).join('|')+')(?![a-zA-Z])','g')
 function localize(t){return useArabic?String(t).replace(arabicPattern,k=>phrases[k]):t}
 const say=(body,source='',question=false)=>{
  if(!question){body=localize(body);source=localize(source)}
  const bubble=document.createElement('div')
  bubble.dir='auto'
  bubble.textContent=body
  if(question)bubble.className='asked'
  if(source){
   const label=document.createElement('small')
   label.textContent=source
   bubble.append(label)
  }
  log.append(bubble)
  while(log.children.length>40)log.firstElementChild.remove()
  log.scrollTop=log.scrollHeight
  if(bubble.offsetHeight>log.clientHeight-24)log.scrollTop+=bubble.getBoundingClientRect().top-log.getBoundingClientRect().top-12
 }
 function suggest(items){
  chips.replaceChildren()
  for(const text of items){
   const b=document.createElement('button')
   b.textContent=text;b.onclick=()=>ask(text)
   chips.append(b)
  }
 }
 function welcome(){
  useArabic=document.documentElement.lang==="ar"
  log.replaceChildren()
  const a=active(),ar=document.documentElement.lang==='ar'
  say(ar?'اسأل عن الخطة أو الجدول أو اختر طالبًا من القائمة.':'Ask about a student, course, group or how to use the planner.',a?name(a):termName(currentCalendar))
  suggest(ar?['مين عنده إنذارات؟','شروط ELC141',a?'جدول الطالب':'عدد الطلاب','الساعات المسموحة']:['Who has warnings?','ELC141 prerequisites',a?'My timetable':'Student count','Credit limits'])
 }
 document.getElementById('askPlanner').onclick=()=>{
  if(!account||account.readOnly||document.body.classList.contains('waiting'))return
  scope.replaceChildren(new Option(document.documentElement.lang==='ar'?'كل الطلاب':'Whole profile',''))
  data.forEach((a,i)=>scope.add(new Option(name(a),String(i))))
  scope.value=s&&data.includes(s)&&!document.getElementById('plannerContent').hidden?String(data.indexOf(s)):''
  welcome();panel.showModal();field.focus()
 }
 panel.onclose=()=>{log.replaceChildren();scope.replaceChildren();chips.replaceChildren();field.value=''}
 find('[data-close]').onclick=()=>panel.close()
 find('[data-clear]').onclick=()=>{field.value='';welcome();field.focus()}
 scope.onchange=welcome
 find('form').onsubmit=e=>{e.preventDefault();ask(field.value)}
 function ask(query){
  if(!query.trim())return
  field.value='';say(query,'',true)
  useArabic=document.documentElement.lang==='ar'||/[\u0600-\u06ff]/.test(query)
  try{
   const raw=query.normalize('NFKC').replace(/[٠-٩]/g,n=>'٠١٢٣٤٥٦٧٨٩'.indexOf(n)).replace(/[٫,](?=\d)/g,'.')
    .replace(/>=|≥/g,' at least ').replace(/<=|≤/g,' at most ').replace(/>/g,' above ').replace(/</g,' below ').replace(/==?|≡/g,' exactly ')
   answer(clean(raw),raw)
  }catch(err){
   console.error('Planner lookup failed',err.name)
   say('Unable to verify this answer. Check the student record and the active schedule.')
  }
  field.focus()
 }
 function guide(q){
  const aliases={backup:'backup',backups:'backup',restore:'restore',recycle:'recycle',pdf:'pdf',export:'download',print:'print',calendar:'calendar',ics:'calendar',upload:'upload',overload:'approval',approve:'approval',approval:'approval',warnings:'warning',password:'password',sidebar:'sidebar',chatbot:'sidebar',نسخة:'backup',استعادة:'restore',طباعة:'print',رفع:'upload',الموافقة:'approval'}
  const keys=[...new Set(q.split(' ').filter(w=>w.length>2&&!/^(how|can|does|the|and|are|what|where|students?|for|from|you|get|use|please|this|about|with|why|ازاي|كيف)$/.test(w)).map(w=>aliases[w]||w))]
  const ranked=[...document.querySelectorAll('#guide details')].map(d=>{
   const h=clean(d.querySelector('summary').textContent),body=clean(d.textContent)
   return {d,score:keys.reduce((n,w)=>n+(h.includes(w)?4:body.includes(w)?1:0),0)}
  }).sort((a,b)=>b.score-a.score)
  if(!ranked[0]?.score)return false
  const topic=ranked[0].d
  say([...topic.querySelectorAll('p,li')].map(p=>p.textContent.trim()).join('\n\n'),'How to use · '+topic.querySelector('summary').textContent)
  return true
 }
 function timetableFor(a,i=-1,day=-1){
  const plan=a.plan||[]
  if(!plan.length)return 'No planned courses.'
  const sol=asStudent(a,()=>solve(plan))
  if(!sol)return 'No feasible timetable. Review group choices.'
  const rows=[],online=[]
  for(const j of plan){
   if(i!==-1&&j!==i)continue
   const o=sol[j]
   if(o.online)online.push(title(codes[j])+' · LMS outside campus hours')
   for(const t of o.times)if(day===-1||decode(t).day===day)rows.push([t,timesText([t])+' · '+title(codes[j])+' · '+origin(o,t).page+' · '+roomLabel(roomOf(origin(o,t).page,codes[j],t))])
  }
  return [...rows.sort((a,b)=>a[0].localeCompare(b[0])).map(r=>r[1]),...(day===-1?online:[])].join('\n')||'No campus meetings on this day.'
 }
 function exceptions(a,onlyConflicts=false){
  const r=groupReport(a)
  return r.rows.filter(x=>!onlyConflicts||x.conflict).map(x=>title(codes[x.i])+' · preferred '+x.target+'\n'+x.parts.map(p=>p.page+' · '+p.notes.join(' · ')).join('\n')).join('\n')||r.status||'No direct time conflicts.'
 }
 function answer(q,raw){
  const termLabel=termName(currentCalendar),arabic=useArabic
  const locale=(en,ar)=>arabic?ar:en
  const has=pattern=>pattern.test(q)
  const words=q.replace(/\b([a-z]{3}) (x?\d{2,3})\b/g,(raw,prefix,num)=>codes.some(k=>clean(k).startsWith(prefix))?prefix+num:raw)
  const course=codes.find(k=>contains(words,clean(k)))||codes.filter(k=>clean(courseAt(k)[1]).length>=5&&contains(q,clean(courseAt(k)[1]))).sort((a,b)=>courseAt(b)[1].length-courseAt(a)[1].length)[0]
  const group=Object.keys(timetable).sort((a,b)=>b.length-a.length).find(g=>contains(q,clean(g))||contains(q,clean(g).replace(/^(\d) /,'$1')))
  const ids=data.filter(a=>contains(q,clean(a.id))&&(clean(a.id).length>=3||q===clean(a.id)||contains(q,'id '+clean(a.id))))
  const matches=ids.length?ids:data.filter(a=>contains(q,clean(a.name)))
  if(matches.length>1){scope.value='';return say('More than one student matches. Select one from the list or enter a unique ID.')}
  if(matches.length)scope.value=String(data.indexOf(matches[0]))
  const a=active(),i=codes.indexOf(course)
  if(matches.length&&q===clean(a.id))q='summary'
  const everyone=!matches.length&&has(/\b(who|students|roster|everyone|whole profile|student count|how many students|dashboard|all plans)\b|مين|الطلاب|الطلبة|عدد الطلاب|طلاب|طلبة/)
  const warnings=has(/warn|انذار/),failed=has(/fail|retake|راسب|سقط|اعادة/),clashes=has(/conflict|overlap|تعارض/),outside=has(/outside|deviation|خارج/),overload=has(/overload|21 (ch|credits?|hours?)|approval|موافقة|21 ساعة/),progress=has(/graduat|progress|remaining|تخرج|متبقي/)
  const day=['saturday سبت السبت','sunday احد الاحد','monday اثنين الاثنين الاتنين','tuesday الثلاثاء التلات','wednesday الاربعاء الاربع','thursday الخميس','friday الجمعة'].findIndex(d=>d.split(' ').some(w=>contains(q,w)))
  const schedule=day!==-1||has(/room|where|location|مكان|فين|قاعة|time|schedule|when|lecture|section|lab\b|جدول|موعد|معاد|محاضر|سكشن|معمل|امتي/)
  const limitQuery=has(/credit limit|hours allowed|how many (credit hours|credits|ch|hours) can|maximum|limits|الساعات المسموحة|الحد الاقصي/)
  const missingID=has(/\b(?:student|id|demo|طالب) \d+\b/)||has(/\b\d{5,}\b/)
  if(!matches.length&&missingID){scope.value='';return say('No matching student ID. Choose a student from this profile.')}
  // Only known self-references and lookup words may use the selected student implicitly.
  if(!matches.length&&!everyone&&!missingID&&!group){
   const rest=q.replace(course?clean(courseAt(course)[1]):'','').replace(/\b[a-z]{3} *x?\d{2,3}\b/g,'')
   const personal=/gpa|grade|warn|schedule|timetable|student|plan|courses?|fail|credit|hours|group|retake|المعدل|معدل|جدول|طالب|انذار|مواد|خطة|درجات/.test(rest)
   const direct=/named |student name |اسم الطالب /.test(rest)
   const help=/^(how (do|to)|where|كيف|ازاي)|guide|backup|upload|export|rules|policy|limits|طباعة|استعادة/.test(rest)
   const known='ما هو هل للطالب طالب حالي حاليا جدولك اجتاز اشوف علي المسجلة المقررات المسموح بيها رسب فتح مادة what is s the show give tell me his her my current this that selected active a an for of i he she can has have does student course courses completed passed failed retakes plan summary gpa cgpa grade grades record credits credit hours limit ch status remaining unused advisor group groups preferred outside conflicts schedule timetable when how many warnings warning semester progress graduation days day on monday tuesday wednesday thursday friday saturday sunday eligible available additional subjects take add need request overload approval to please who are at dashboard program department and level class classes lecture lectures lab labs section sections time today university electives elective online specialization which why blocked can see list view in all help display details data about now get info information your tell where do you check academic warning count with total more than each show prerequisites شروط متطلبات مقرر مادة ما هو كم عدد الطالب الطالبات جدول يوم الاحد الاثنين الاتنين الثلاثاء التلات الاربعاء الاربع الخميس الجمعة السبت الجامعي المعدل معدل التراكمي انذارات انذار عنده هل لديه اعرض لي للطالب له درجات ساعات الساعات المسموحة خطة مواد الطالب المتبقية علي متي راسب جروب مسموح عندي ملخص بيانات مقررات متاحة مختار الحالي انا ممكن ايه محاضرات النهاردة'.split(' ')
   if(!help&&(direct||personal&&rest.split(' ').some(w=>w&&!known.includes(w)&&!/^\d+$/.test(w)))){
    scope.value=''
    return say(locale('I could not identify the student or question. Select a student or enter their full name or ID.','لم أتمكن من تحديد الطالب أو السؤال. اختر الطالب أو اكتب الاسم بالكامل أو الرقم الجامعي.'))
   }
  }
  if(!course&&!group&&!matches.length&&/\b[a-z]{3}x?\d{2,3}\b/.test(words))return say('No matching course code in the catalog.')
  if(!matches.length&&has(/\b(?:id|student number) [a-z0-9]+/)&&!has(/^(how|where)/)){scope.value='';return say('No matching student ID. Choose a student from this profile.')}
  if(!course&&!group&&!matches.length&&arabic&&has(/كيف|ازاي|اين/)){
   if(has(/اختياري/))return say('لاختيار مقرر افتح تخطيط المقررات ثم المقررات الاختيارية الجامعية أو التخصصية. لإضافة مقرر جديد افتح لوحة المسؤول ثم إدارة المقررات الاختيارية.')
   if(has(/نسخ|استعاد/))return say('من لوحة المرشد اختر نسخة احتياطية مشفرة. لاستعادة الملف اختر استعادة نسخة احتياطية وأدخل كلمة المرور الأصلية.')
   if(has(/21/))return say('اختر حد ٢١ ساعة إذا كان الطالب مؤهلًا. قدّم الطلب في نظام الجامعة وسجّل القرار والمرجع في الموافقات قبل الاعتماد.')
  }
  if(!course&&!group&&!matches.length&&has(/^(how (do|to|can i (upload|add|print|save|export|restore|request|change))|where (can|do|is)|ازاي|كيف)|backup|recycle|upload|download|export|print|sidebar|طباعة|استعادة/)&&guide(q))return
  if(!matches.length&&!course&&!group&&has(/^(hi|hello|help|مرحبا|اهلا|السلام عليكم)$/))return say(locale('Ask for a student summary, a group timetable, ELC141 prerequisites, or a guide topic. Use a full name or ID to select a student.','اسأل عن خطة طالب أو جدول مجموعة أو متطلبات مقرر. اكتب اسم الطالب بالكامل أو رقمه.'))
  if(group&&!course&&everyone){
   const list=data.filter(x=>x.home===group)
   return say([list.length+' students with preferred group '+group,...list.map(name)].join('\n'),'Dashboard')
  }
  if(group&&!course){
   const rows=Object.entries(timetable[group]).map(([k,t])=>title(k)+'\n'+(group==='Online Courses'?'LMS · outside campus hours':t.map(v=>timesText([v])+' · '+roomLabel(roomOf(group,k,v))).join(' · ')))
   return say(rows.join('\n\n')||'No scheduled courses.',termLabel+' · '+group)
  }
  if(course){
   const c=courses[i],r=extended(course),source=title(course)
   if(everyone&&(failed||has(/passed|completed|اجتاز/))){
    const roster=data.filter(x=>failed?x.f.includes(course):x.pass.includes(course))
    return say([roster.length+(failed?' with a failed course':' with a recorded pass'),...roster.map(name)].join('\n'),source)
   }
   if(everyone||has(/demand|capacity|seats|سعة/)){
    const roster=data.filter(x=>x.plan?.includes(i)),{seats}=demand25()
    const usage=[...seats].filter(([key])=>key.startsWith(course+'|')).map(([key,n])=>{const [,g,t]=key.split('|');return g+' · '+calTypes[t]+' · '+n+' / '+(settings.capacity?.[activeID]?.[key]??'unset')})
    return say([roster.length+' planned in this profile',...roster.map(name),...usage,'Seat availability must be confirmed with the university.'].join('\n'),source)
   }
   if(has(/unlocks?|depends on|يفتح/)){
    const next=codes.filter(k=>requiredCodes(k).includes(course)||extended(k).any?.includes(course))
    return say(next.length?next.map(title).join('\n')+'\nCheck other requirements before planning.':'No direct dependent courses listed.',source)
   }
   if(schedule||group||has(/groups|offered|available|جروب/)){
    if(!group&&a?.plan?.includes(i)&&!has(/all groups|offered|available|كل الجروبات/))return say(timetableFor(a,i,day),name(a)+' · '+termLabel)
    const rows=Object.entries(timetable).filter(([g,list])=>(!group||g===group)&&list[course]).map(([g,list])=>g==='Online Courses'?'LMS · outside campus hours':g+' · '+list[course].map(v=>timesText([v])+' · '+roomLabel(roomOf(g,course,v))).join(' · '))
    return say(rows.join('\n')||'No verified offering for this selection.',source+' · '+termLabel)
   }
   const details=[source+' · '+c[7]+' CH']
   if(electivePool(course)){
    const item=settings.electives?.[course]
    details.push(electivePools[electivePool(course)]+' · '+(c[9]||'EEC + CES'))
    if(item?.terms)details.push('Eligible terms · '+item.terms.join(', '))
    details.push(item?.retired?'Removed elective':timetable['Online Courses']?.[course]?'Online LMS':Object.values(timetable).some(v=>v[course]?.length)?'On campus':'Unavailable this semester')
   }
   for(const d of ['EEC','CES'])if(termFor(i,d))details.push(d+' · Term '+termFor(i,d))
   const req=requiredCodes(course)
   details.push((arabic?'المتطلبات السابقة':'Required passes')+' · '+(req.map(title).join(', ')||'None listed'))
   for(const [key,label] of [['any','Pass one of'],['co','Corequisites'],['equal','Accepted equivalents']])if(r[key]?.length)details.push(label+' · '+r[key].map(title).join(', '))
   if(r.gpa)details.push('Minimum CGPA '+r.gpa)
   if(r.level)details.push('Minimum level '+r.level)
   if(r.hours)details.push('Passed CH required '+r.hours)
   if(r.permission)details.push('Department approval required')
   if(isProject(course))details.push('Project minimum · '+['EEC','CES'].map(d=>d+' '+requiredProjectHours(d)+' CH').join(' · '))
   if(a){
    const why=passedSet(a).has(course)?'Already passed or equivalent':a.plan?.includes(i)?'In the current plan':asStudent(a,()=>reason(i,a.plan||[]))||'Can be added to the current plan'
    details.push(name(a)+' · '+why)
   }
   return say(details.join('\n'),'Course map · '+termLabel)
  }
  if(everyone){
   let rows=data,describe=x=>planLabel(x)
   const query=raw.toLowerCase().replace(/[أإآ]/g,'ا')
    .replace(/greater than or equal to|more than or equal to|اكبر من او يساوي|علي الاقل/g,'at least')
    .replace(/less than or equal to|اقل من او يساوي|علي الاكثر/g,'at most')
    .replace(/(\d+(?:\.\d+)?)\s*(?:or more|or higher|فاكثر|او اكثر)/g,'at least $1')
   const comparisons=[...query.matchAll(/(at least|at most|more than|greater than|above|higher than|over|below|under|less than|fewer than|equal to|exactly|اكبر من|اكتر من|اكثر من|اعلي من|اقل من|يساوي|بالضبط)\s*(?:c?gpa\s*)?(\d+(?:\.\d+)?)/g)]
   let gpaTest,warningTest
   for(const m of comparisons){
    const [full,op,num]=m,n=Number(num)
    const left=query.slice(0,m.index),right=query.slice(m.index+full.length)
    const isWarning=/^\s*(warnings?|انذار)/.test(right)||/(warnings?|انذار(?:ات)?)\s*$/.test(left)||warnings&&!/gpa|معدل/.test(query)
    const cmp=v=>op==='at least'?v>=n:op==='at most'?v<=n:/exactly|equal to|يساوي|بالضبط/.test(op)?v===n:/below|under|less|fewer|اقل/.test(op)?v<n:v>n
    if(isWarning){
     const prev=warningTest;warningTest=v=>v!==''&&(!prev||prev(v))&&cmp(v)
    }else{
     const prev=gpaTest;gpaTest=v=>(!prev||prev(v))&&cmp(v)
    }
   }
   if(warnings&&!warningTest){
    const count=query.match(/(?:^|\s)(\d+)\s*(?:warnings?|انذار)/)
    if(count)warningTest=v=>v===Number(count[1])
   }
   if(!gpaTest&&has(/low (c?gpa|grade)/))gpaTest=v=>v<policy.threshold
   const dep=q.match(/\b(eec|ces)\b/)?.[0]?.toUpperCase(),level=q.match(/(?:level|المستوي) ([1-5])\b/)?.[1]
   if(has(/who (is|are) (my |the )?advisor/))return say(a?.ta||uploadPrefs.ta||'No advisor assigned.')
   if(overload&&has(/eligible|qualif|can take|can request|مؤهل|يقدر/)){rows=data.filter(x=>x.g>=policy.qualify);describe=x=>'CGPA '+x.g+' · eligible to request'}
   else if(warnings){rows=data.filter(x=>warningTest?warningTest(warningCount(x)):warningCount(x)>0);describe=warningLabel}
   else if(failed){rows=data.filter(x=>x.f.length);describe=x=>x.f.join(', ')}
   else if(clashes||outside){rows=data.filter(x=>groupReport(x).rows.some(r=>outside||r.conflict));describe=x=>exceptions(x,!outside)}
   else if(overload){rows=data.filter(x=>has(/eligible|qualif/)?x.g>=policy.qualify:!!planApproval(x));describe=x=>planApproval(x)||'Eligible to request'}
   else if(gpaTest){describe=x=>'CGPA '+x.g}
   else if(has(/draft|reviewed|finalized|not planned/))rows=data.filter(x=>contains(q,clean(stageOf(x))))
   else if(has(/risk/)){rows=data.filter(x=>riskTags(x).length);describe=x=>riskTags(x).join(', ')}
   if(dep)rows=rows.filter(x=>x.d===dep)
   if(level)rows=rows.filter(x=>+x.level===+level)
   if(gpaTest)rows=rows.filter(x=>gpaTest(x.g))
   if(warningTest)rows=rows.filter(x=>warningTest(warningCount(x)))
   const missing=warnings?data.filter(x=>(!dep||x.d===dep)&&(!level||+x.level===+level)&&warningCount(x)==='').length:0
   return say([rows.length+' / '+data.length+locale(' students',' طلاب'),...rows.map(x=>name(x)+' · '+describe(x)),...(missing?[missing+' missing CGPA histories']:[])].join('\n'),'Dashboard · '+termLabel)
  }
  if(limitQuery||(!a&&overload)||has(/credit rules|gpa rules|credit hours limit/)){
   const p=policy
   return say(locale('Below '+p.threshold+' CGPA · '+p.low+' CH\nFrom '+p.threshold+' · '+p.normal+' CH\nFrom '+p.qualify+' · request up to '+p.extra+' CH with approval.','أقل من '+p.threshold+' · '+p.low+' ساعة\nمن '+p.threshold+' · '+p.normal+' ساعة\nمن '+p.qualify+' · حتى '+p.extra+' ساعة بعد الموافقة.')+(a?'\n'+name(a)+' · '+a.g+' CGPA · '+asStudent(a,limit)+' CH selected limit':''),'Advising rules')
  }
  if(has(/warning rules|how (are|many).*warnings calculated|warning policy/))return say('Fall and spring add a warning when cumulative GPA is below '+policy.warning+'. Summer adds none. A CGPA at or above the threshold clears warnings in fall and spring'+(policy.summerReset?' and summer.':'.'),'Advising rules')
  if(has(/^(announcement|announcements|اعلانات|الاعلانات)$/))return say(settings.announcement||'No current announcement.',termLabel)
  if(a){
   const respond=t=>say(t,name(a)+' · '+termLabel),plan=a.plan||[]
   if(has(/remaining (hours|credits|ch)|unused (hours|credits|ch)/)&&!has(/graduat|degree/))return respond(Math.max(0,asStudent(a,limit)-sum(plan))+' CH left under the selected limit. Courses must also meet prerequisites and fit the timetable.')
   if(has(/(eligible|available|can (i|he|she|they) (take|add)).*(courses|subjects)|what (courses|subjects) can|مقررات متاحة/)){
    const options=asStudent(a,()=>available().filter(j=>!plan.includes(j)&&!reason(j,plan)))
    return respond(options.length?['Each option fits separately',...options.map(j=>title(codes[j])+' · '+courses[j][7]+' CH')].join('\n'):'No additional courses fit this plan and selected limit.')
   }
   if(clashes||outside)return respond(exceptions(a,clashes&&!outside))
   if(warnings)return respond(warningLabel(a)+'\n'+(a.history||[]).map(h=>h.year+' · '+['Fall','Spring','Summer'][h.term]+' · CGPA '+h.g).join('\n'))
   if(failed)return respond(a.f.map(title).join('\n')||'No failed courses recorded.')
   if(has(/passed courses|completed courses|نجح/))return respond(a.pass.map(title).join('\n')||'No recorded passes.')
   if(schedule)return respond(timetableFor(a,-1,day))
   if(progress){
    const m=degree(a),f=forecast(a,m),last=f.future.at(-1)
    return respond([m.earned+' / '+m.total+' mapped CH · '+m.left+' courses left including current plans',f.pending.length?'Unresolved requirements · '+f.pending.length:last?'Estimated finish · '+season(last.term)+' '+last.year+'/'+(last.year+1):'No additional terms projected',...m.slots.filter(x=>x.status!=='Passed').map(x=>x.title+' · '+x.status)].join('\n'))
   }
   if(overload)return respond('CGPA '+a.g+' · '+(a.g>=policy.qualify?'Eligible to request '+policy.extra+' CH':'Standard limits apply')+'\n'+(planApproval(a)||'No overload in current plan'))
   if(matches.length||has(/summary|student|my plan|courses|credits|hours|status|gpa|group|advisor|plan$|ملخص|الطالب|المعدل|خطة|مواد|ساعات/))return respond([a.d+' · Level '+a.level+' · CGPA '+a.g+' · '+a.hours+' passed CH',planLabel(a)+' · '+sum(plan)+' / '+asStudent(a,limit)+' CH',warningLabel(a),a.ta&&'Advisor · '+a.ta,a.home&&'Preferred group · '+a.home,a.retake&&'Retake group · '+a.retake,...plan.map(j=>title(codes[j])+' · '+courses[j][7]+' CH')].filter(Boolean).join('\n'))
  }
  if(has(/current term|current semester|active semester|الفصل الحالي/))return say(termLabel,Object.keys(timetable).length+' schedule groups')
  if(!a&&(warnings||failed||schedule||progress||has(/my plan|my courses|student summary/)))return say('Choose a student above or enter a full student name or ID.')
  if(!(has(/guide|how|where|what|calendar|password|help|rules|restore|settings|طباعة|مساعدة/) &&guide(q)))say(locale('I could not verify an answer. Try a course code, a full student name, a group like 1 EEC B1, or a guide topic.','جرب كود المقرر أو اسم الطالب بالكامل أو اسم المجموعة أو موضوع من الدليل.'))
 }
})()
