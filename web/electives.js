// Elective courses keep their registry index across edits and retirement.
// The requirement count is the number of slots in the program map.
const electivePools={U:'University',P3:'Specialization 300',P4:'Specialization 400'}
function electivePool(k){
 const c=courseAt(k)
 return settings.electives?.[k]?.pool||(c?.[10]==='Elective'?'U':c?.[10]==='Specialization'?'P'+k[3]:'')
}
function slotCategory(d,key,config=settings){
 return config.slotCategory?.[d]?.[key]||(key[0]==='U'?'U':Number(key[1])<=(d==='CES'?1:3)?'P3':'P4')
}
function calendarKey(c){
 return c===currentCalendar?activeID:Object.keys(schoolTerms).find(id=>schoolTerms[id]===c)||(c===baseCalendar?fallID:'')
}
function effectiveGroups(c){
 if(!settings.electives)return c.groups
 const id=calendarKey(c),groups=Object.fromEntries(Object.entries(c.groups).map(([g,v])=>[g,{...v}]))
 for(const [k,item] of Object.entries(settings.electives)){
  const offer=item.offers?.[id]
  for(const [g,list] of Object.entries(groups)){
   if(item.retired||offer==='off'||offer==='lms'||offer==='campus'&&g==='Online Courses'||item.d&&/^\d /.test(g)&&!g.includes(item.d))delete list[k]
  }
  if(!item.retired&&offer==='lms')(groups['Online Courses']??={})[k]=[]
 }
 return Object.fromEntries(Object.entries(groups).filter(([,v])=>Object.keys(v).length))
}
function updateElectiveSlots(config,d,pool,terms){
 const rows=config.curriculum.maps[d],types=(config.slotCategory??={})[d]??={}
 const old=rows.flat().filter(k=>k.length===2&&slotCategory(d,k,config)===pool)
 const free=Array.from('123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',n=>pool[0]+n).filter(k=>!rows.flat().includes(k)&&!baseMaps[d].flat().includes(k))
 const keys=[...old,...baseMaps[d].flat().filter(k=>k.length===2&&slotCategory(d,k,config)===pool&&!old.includes(k)),...free]
 if(terms.length>keys.length)throw Error('Too many elective requirements.')
 config.curriculum.maps[d]=rows.map(row=>row.filter(k=>!old.includes(k)))
 terms.forEach((term,i)=>{
  if(!Number.isInteger(term)||term<1||term>10)throw Error('Choose a term from 1 to 10.')
  types[keys[i]]=pool
  config.curriculum.maps[d][term-1].push(keys[i])
 })
}
function electiveDraft(){
 return structuredClone({...settings,curriculum:{...settings.curriculum,maps,extra:settings.curriculum?.extra||[]},electives:settings.electives||{},catalog:settings.catalog||{}})
}
function editElective(config,original,item){
 const {code:k,title,hours,d,pool,terms,requires,offer}=item
 if(!original&&(!/^[A-Z]{3}[A-Z0-9]{2,9}$/.test(k)||codes.some(x=>x.toUpperCase()===k)||Object.hasOwn(review,k)))throw Error('Use a unique code starting with three letters.')
 if(original&&(!electivePool(original)||original!==k))throw Error('Keep the original course code.')
 if(!title||/[<>]/.test(title)||title.length>100)throw Error('Enter a title without angle brackets.')
 if(!Number.isInteger(hours)||hours<1||hours>12||!['','EEC','CES'].includes(d)||!Object.hasOwn(electivePools,pool))throw Error('Check credits, department and category.')
 if(!terms.length||terms.some(t=>!Number.isInteger(t)||t<1||t>10))throw Error('Select at least one eligible term.')
 if(requires&&(requires===k||!codes.includes(requires)))throw Error('Check the prerequisite.')
 if(!['schedule','campus','lms','off'].includes(offer))throw Error('Choose an offering.')
 const offers={...config.electives[k]?.offers,[activeID]:offer}
 config.electives[k]={title,d,pool,terms,offers,retired:false}
 config.catalog[k]={hours,requires}
 if(cycle25(config.advanced||{},config.catalog))throw Error('Circular prerequisite. Check the course requirements.')
 if(!original)config.curriculum.extra.push({code:k,title,hours,d,req:requires,elective:true})
}
async function publishElectives(config,message,button){
 if(!account.publisher)return
 const ar=document.documentElement.lang==='ar'
 const prompt=ar?message.replace('Publish elective','نشر المقرر').replace('Publish ','نشر ').replace(' for all advisors?',' لجميع المرشدين؟').replace(' Remove ',' إزالة ').replace('Remove ','إزالة ').replace(' from future selections in all schedules? Past results and course codes will be kept.',' من الاختيارات القادمة في كل الجداول؟ ستبقى النتائج السابقة وأكواد المقررات.').replace(' Add campus meetings before it can be selected.',' أضف مواعيد الحضور قبل اختيار المقرر.')+' ستحتاج الخطط الحالية إلى مراجعة.':message+' Existing plans will be flagged for review.'
 if(!confirm(prompt))return
 button.disabled=true
 try{
  await publisher.save(schoolTerms,activeID,{...config,revision:crypto.randomUUID()})
  dlg.close();electiveManager()
 }catch(e){dlg.querySelector('.electiveUI output').textContent=e.message;button.disabled=false}
}
function electiveManager(){
 if(!account.publisher)return
 const list=codes.filter(electivePool)
 modal('Electives manager','<div class="batch electiveUI"><div class=row><button class=primary id=addElective>Add elective</button><button id=editSlots>Requirements by department</button></div><p>'+termName(currentCalendar)+' · '+esc(currentCalendar.name||'Original schedule')+'</p><input type=search placeholder="Search electives" aria-label="Search electives"><output role=alert></output><section></section></div>')
 dlg.scrollTop=0
 const box=dlg.querySelector('.electiveUI'),search=box.querySelector('input')
 box.querySelector('#addElective').onclick=()=>electiveForm()
 box.querySelector('#editSlots').onclick=()=>slotEditor()
 function draw(){
  const shown=list.filter(k=>[k,courseAt(k)[1],courseAt(k)[9],electivePools[electivePool(k)]].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))
  box.querySelector('section').innerHTML=shown.map(k=>{
   const c=courseAt(k),e=settings.electives?.[k],opts=['CES','EEC'].flatMap(d=>choices[d][codes.indexOf(k)])
   const status=e?.retired?'Removed':e?.offers?.[activeID]==='off'?'Unavailable this semester':opts.some(o=>o.online)?'Online LMS':opts.length?'On campus':'No scheduled group'
   return '<div class=item><span><b>'+esc(k+' · '+c[1])+'</b><small>'+esc(c[9]||'EEC + CES')+' · '+electivePools[electivePool(k)]+' · '+c[7]+' CH</small><small>'+status+'</small></span><button data-edit="'+k+'">'+(e?.retired?'Restore':'Edit')+'</button>'+(e?.retired?'':'<button class=danger data-retire="'+k+'">Remove</button>')+'</div>'
  }).join('')||'<p>No matches.</p>'
 }
 search.oninput=draw
 box.querySelector('section').onclick=ev=>{
  const {edit,retire}=ev.target.dataset
  if(edit)electiveForm(edit)
  if(retire){
   const config=electiveDraft(),c=courseAt(retire)
   config.electives[retire]={title:c[1],d:c[9],pool:electivePool(retire),...config.electives[retire],retired:true}
   publishElectives(config,'Remove '+retire+' from future selections in all schedules? Past results and course codes will be kept.',ev.target)
  }
 }
 draw()
}
function electiveForm(k=''){
 const c=courseAt(k),e=settings.electives?.[k],terms=e?.terms||Array.from({length:10},(_,n)=>n+1)
 const options=(pairs,pick)=>Object.entries(pairs).map(([key,v])=>'<option value="'+esc(key)+'" '+(key===pick?'selected':'')+'>'+esc(v)+'</option>').join('')
 const prereqs=Object.fromEntries([['','None'],...codes.filter(x=>x!==k&&!settings.electives?.[x]?.retired).map(x=>[x,x+' · '+courseAt(x)[1]])])
 modal(!k?'Add elective':e?.retired?'Restore elective':'Edit elective',`<form class="batch electiveUI">
 <div class=fields><label>Course code<input name=code required maxlength=12 value="${esc(k)}" ${k?'readonly':''}></label>
 <label>Course title<input name=title required maxlength=100 value="${esc(c?.[1])}"></label>
 <label>Category<select name=pool>${options(electivePools,electivePool(k))}</select></label>
 <label>Department<select name=dep>${options({'':'EEC + CES',EEC:'EEC',CES:'CES'},c?.[9])}</select></label>
 <label>Credit hours<input type=number name=hours required min=1 max=12 value="${c?.[7]??2}"></label>
 <label>Prerequisite<select name=req>${options(prereqs,c?.[2])}</select></label></div>
 <fieldset><legend>Eligible terms</legend>${Array.from({length:10},(_,i)=>'<label><input name=term type=checkbox value="'+(i+1)+'" '+(terms.includes(i+1)?'checked':'')+'> '+(i+1)+'</label>').join('')}</fieldset>
 <small>Program requirements also follow the term of each elective slot. Use Advanced eligibility for additional prerequisites.</small>
 <label>${termName(currentCalendar)} · ${esc(currentCalendar.name||'Original schedule')}<select name=offer>${options({schedule:'Follow schedule',lms:'Online LMS',campus:'On campus',off:'Unavailable this semester'},e?.offers?.[activeID]||'schedule')}</select></label>
 <p>Campus courses need verified meetings in Schedules. LMS courses use no campus time. Offering changes apply to this schedule only. Other edits apply across schedules.</p>
 <output role=alert></output><div class=row><button type=button>Back</button><button class=primary>Publish elective</button></div></form>`)
 dlg.scrollTop=0
 const form=dlg.querySelector('.electiveUI')
 form.querySelector('[type=button]').onclick=electiveManager
 form.onsubmit=event=>{
  event.preventDefault()
  const f=new FormData(form),config=electiveDraft()
  const item={code:k||f.get('code').trim().toUpperCase(),title:f.get('title').trim(),hours:+f.get('hours'),requires:f.get('req'),terms:f.getAll('term').map(Number),d:f.get('dep'),pool:f.get('pool'),offer:f.get('offer')}
  try{editElective(config,k,item)}catch(error){form.querySelector('output').textContent=error.message;return}
  const campus=item.offer==='campus'&&!Object.entries(currentCalendar.groups).some(([g,v])=>g!=='Online Courses'&&v[item.code]?.length)
  publishElectives(config,'Publish '+item.code+' · '+item.title+' for all advisors?'+(campus?' Add campus meetings before it can be selected.':''),form.querySelector('.primary'))
 }
}
function slotEditor(d='EEC'){
 const rows=maps[d],pools=Object.keys(electivePools)
 const placement=pool=>rows.flatMap((row,t)=>row.filter(k=>slotPool(d,k)===pool).map(()=>t+1))
 modal('Requirements by department','<form class="batch electiveUI"><label>Department<select name=dep>'+['EEC','CES'].map(dep=>'<option '+(dep===d?'selected':'')+'>'+dep+'</option>').join('')+'</select></label><p>Each required slot allows one elective. Choose the maximum count per category and a term for each slot. Reducing the count removes the last slots first.</p>'+pools.map(pool=>'<section data-pool="'+pool+'"><label>'+electivePools[pool]+'<input name="'+pool+'" required type=number min=0 max=10 value="'+placement(pool).length+'"></label><div class=slots></div></section>').join('')+'<p id=totalSlots></p><output role=alert></output><div class=row><button type=button>Back</button><button class=primary>Publish requirements</button></div></form>')
 dlg.scrollTop=0
 const form=dlg.querySelector('.electiveUI')
 form.elements.dep.onchange=()=>slotEditor(form.elements.dep.value)
 form.querySelector('[type=button]').onclick=electiveManager
 const before=rows.flat().reduce((n,k)=>n+mapRow(k,d)[2],0)
 function redraw(){
  let total=before
  for(const key of pools){
   const group=form.querySelector('[data-pool='+key+'] .slots'),n=Math.min(10,Math.max(0,Math.floor(+form.elements[key].value))),initial=placement(key)
   total+=(n-initial.length)*(key==='U'?2:3)
   while(group.children.length>n)group.lastElementChild.remove()
   while(group.children.length<n){
    const i=group.children.length,t=initial[i]||(key==='U'?1:key==='P3'?7:9)
    group.insertAdjacentHTML('beforeend','<label>Slot '+(i+1)+'<select name="term'+key+'">'+rows.map((_,j)=>'<option value="'+(j+1)+'" '+(j+1===t?'selected':'')+'>Term '+(j+1)+'</option>').join('')+'</select></label>')
   }
  }
  form.querySelector('#totalSlots').textContent=d+' · '+before+' → '+total+' CH'
 }
 form.oninput=redraw;redraw()
 form.onsubmit=event=>{
  event.preventDefault()
  const config=electiveDraft(),f=new FormData(form)
  for(const key of pools)updateElectiveSlots(config,d,key,f.getAll('term'+key).map(Number))
  publishElectives(config,'Publish '+form.querySelector('#totalSlots').textContent+' for all advisors?',form.querySelector('.primary'))
 }
}

// Catalog entries are alternatives for a slot, never extra degree requirements.
function mapElectives(d,pool,student=null){
 return codes.filter(k=>{
  const c=courseAt(k)
  return poolFor(d,k)===pool&&(!settings.electives?.[k]?.retired||student?.pass.includes(k)||student?.plan?.includes(codes.indexOf(k)))
 })
}
function electiveMapList(d,pool,student=null){
 const ar=document.documentElement.lang==='ar',tr=(en,arabic)=>ar?arabic:en
 const keys=mapElectives(d,pool,student)
 if(!keys.length)return '<p>'+tr('No electives listed for this category.','لا توجد مقررات اختيارية في هذه الفئة.')+'</p>'
 const passed=student&&passedSet(student)
 return '<div class="electiveMapList">'+keys.map(k=>{
  const i=codes.indexOf(k),c=courses[i],item=settings.electives?.[k],options=choices[d][i]
  const delivery=item?.retired?tr('Removed','محذوف'):options.some(v=>v.online)?tr('Online LMS','عبر منصة التعلم'):options.length?tr('On campus','داخل الجامعة'):tr('Unavailable this semester','غير متاح هذا الفصل')
  const status=!student?'':passed.has(k)?'Passed':student.plan?.includes(i)?'Planned':student.f.includes(k)?'Failed':''
  const req=requiredCodes(k),r=extended(k)
  const details=[c[7]+' '+tr('CH','ساعة'),delivery]
  if(item?.terms?.length&&item.terms.length<10)details.push(tr('Terms ','الفصول ')+item.terms.join(', '))
  if(req.length)details.push(tr('Requires ','يتطلب ')+req.join(' + '))
  if(r.any?.length)details.push(tr('One of ','أحد المقررات ')+r.any.join(' / '))
  if(r.co?.length)details.push(tr('Corequisites ','متطلبات متزامنة ')+r.co.join(', '))
  return '<div class="electiveChoice"><div><b>'+esc(k)+'</b>'+(status?'<span class="node '+status+'">'+status+'</span>':'')+'</div><strong>'+esc(c[1])+'</strong><small>'+esc(details.join(' · '))+'</small></div>'
 }).join('')+'</div>'
}
function electiveMapCatalog(d,student=null,focus='',rows=maps[d]){
 const ar=document.documentElement.lang==='ar'
 const slot=focus&&focus.length===2?slotPool(d,focus):''
 const cards=Object.keys(electivePools).map(pool=>{
  const keys=mapElectives(d,pool,student),terms=rows.flatMap((row,t)=>row.filter(k=>slotPool(d,k)===pool).map(()=>t+1))
  if(!terms.length&&!keys.length)return ''
  const label=ar?{U:'اختياري الجامعة',P3:'اختياري التخصص ٣٠٠',P4:'اختياري التخصص ٤٠٠'}[pool]:electivePools[pool]
  return '<details class="electiveCategory" data-pool="'+pool+'" '+(slot===pool?'open':'')+'><summary>'+label+' · '+keys.length+(ar?' خيارات':keys.length===1?' option':' options')+'<small>'+terms.length+(ar?' خانات مطلوبة':terms.length===1?' required slot':' required slots')+(terms.length?' · '+terms.map(t=>'T'+t).join(', '):'')+'</small><span class="catalogPreview">'+keys.map(k=>esc(courseAt(k)[1])).join(' · ')+'</span></summary>'+electiveMapList(d,pool,student)+'</details>'
 }).join('')
 return '<section class="electiveCatalog"><b>'+(ar?'المقررات الاختيارية':'Elective courses')+'</b><small>'+esc(termName(currentCalendar))+' · '+(ar?'اختر فئة لعرض المقررات. كل خانة تتطلب مقررًا واحدًا.':'Open a category to see course names. Each slot requires one course.')+'</small>'+cards+'</section>'
}
function electiveSlotPreview(d,key,student=null){
 const keys=mapElectives(d,slotPool(d,key),student)
 const names=keys.map(k=>courseAt(k)[1])
 return esc(names.slice(0,2).join(' · ')+(names.length>2?' +'+(names.length-2):''))
}
