const plannerURL='./'
function loginUI(){return '<a href="'+plannerURL+'">Open local planner</a>'}
function signOut(){location.replace('./')}
async function gateway(action,payload,rev,user){
 if(action==='records'&&account?.local&&user===vaultID)return saveLocal(account.name,payload,rev)
 if(!new URLSearchParams(location.search).has('demo'))return null
 if(action==='session'){
  const records=[3,2.39,2.4].map((g,i)=>({name:['Demo Student A','Demo Student B','Demo Student C'][i],id:'DEMO-0'+(i+1),level:2,g,d:i===2?'CES':'EEC',home:i===2?'1 CES B1':'1 EEC B1',f:i===1?['BAS011']:[],demoSeed:true,history:[{year:2025,term:0,g:i===1?2.16:2.33},{year:2025,term:1,g}]}))
  return {user:'sample',name:'Sample advisor',admin:false,records,rev:0,calendarRev:0}
 }
 return {rev:0}
}
function demoOnly(){modal('Sample planner','<p>Open a local profile to work with your own students. This preview uses fictional records only.</p>'+loginUI())}
function setDemo(){
 const banner=document.createElement('div')
 banner.style.cssText='padding:10px;background:#d9f1ea;text-align:center;font-size:14px'
 banner.innerHTML='Sample plans · Changes last only in this tab · '+loginUI()
 document.body.prepend(banner)
 const rules=document.createElement('style');rules.textContent='@media print{body>div:first-child{display:none}}#syncState{display:none}';document.head.append(rules)
 entry=edit=studentPDF=importBatch=uploadSettings=profilePanel=demoOnly
 accountName.onclick=demoOnly
 accountName.textContent='Open planner'
 document.addEventListener('click',e=>{if(e.target.closest('input[type=file],button[onclick*="pdfInput"]')){e.preventDefault();e.stopImmediatePropagation();demoOnly()}},true)
}
