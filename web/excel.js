// Store workbook parts uncompressed so exports stay entirely in the browser.
function workbookZip(files,mime='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'){
 const enc=new TextEncoder(),body=[],central=[]
 const write=(...fields)=>new Uint8Array(fields.flatMap(([n,size=2])=>Array.from({length:size},(_,i)=>(n>>>(8*i))&255)))
 const table=Array.from({length:256},(_,c)=>{
  for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1
  return c
 })
 let offset=0
 for(const [path,xml] of Object.entries(files)){
  const name=enc.encode(path),bytes=typeof xml==='string'?enc.encode(xml):xml,n=bytes.length
  let crc=-1
  for(const x of bytes)crc=table[(crc^x)&255]^(crc>>>8)
  const info=write([20],[0],[0],[0],[33],[~crc,4],[n,4],[n,4],[name.length],[0])
  const header=write([0x04034b50,4])
  body.push(header,info,name,bytes)
  central.push(write([0x02014b50,4],[20]),info,write([0],[0],[0],[0,4],[offset,4]),name)
  offset+=30+name.length+n
 }
 const count=Object.keys(files).length,size=central.reduce((n,b)=>n+b.length,0)
 return new Blob([...body,...central,write([0x06054b50,4],[0],[0],[count],[count],[size,4],[offset,4],[0])],{type:mime})
}
function summaryWorkbook(){
 const students=[['Student ID','Student','Advisor','Department','Year','CGPA','Warnings','Status','Risk','Preferred group','Retake group','Planned CH','Limit','Completed mapped CH','Remaining CH','Remaining courses','Schedule changes','Semester']]
 const meetings=[['Student ID','Student','Course','Course name','CH','Meeting','Group','Day','Start','End','Locked']]
 const selections=[['Student ID','Student','Course','Course name','CH','Lecture','Section','Lab','Retake']]
 for(const a of data)asStudent(a,()=>{
  const m=degree(a),p=a.plan||[],sol=solve(p),id=String(a.id)
  students.push([id,a.name,a.ta||account.name,a.d,a.level,a.g,warningCount(a),stageOf(a),riskTags(a).join(', '),a.home,a.retake,sum(p),limit(),m.earned,m.total-m.earned,m.left,a.affected?.join(', '),termName(currentCalendar)])
  for(const i of p){
   const o=sol?.[i],c=[id,a.name,codes[i],courses[i][1],courses[i][7]],groups={L:[],T:[],B:[]}
   if(o?.online)groups.L.push('LMS')
   for(const t of o?.times||[]){
    const {day,start,len}=decode(t),group=origin(o,t).page
    groups[t[3]].push(group)
    meetings.push([...c,calTypes[t[3]],group,calDays[day],periods[start],periods[start+len],a.pins?.[i]?'Yes':'No'])
   }
   selections.push([...c,...Object.values(groups).map(g=>[...new Set(g)].join(', ')),isRetake(a,i)?'Yes':'No'])
  }
 })
 const sheets={Students:students,Courses:selections,Meetings:meetings}
 const ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships',main=ns+'spreadsheetml/2006/main',type='application/vnd.openxmlformats-officedocument.spreadsheetml.'
 const parts=(fn)=>Object.keys(sheets).map((name,i)=>fn(i+1,name)).join('')
 const relationships=xml=>'<Relationships xmlns="'+ns+'package/2006/relationships">'+xml+'</Relationships>'
 const files={
  '[Content_Types].xml':'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="'+type+'sheet.main+xml"/>'+parts(i=>'<Override PartName="/xl/worksheets/sheet'+i+'.xml" ContentType="'+type+'worksheet+xml"/>')+'</Types>',
  '_rels/.rels':relationships('<Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/>'),
  'xl/workbook.xml':'<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets>'+parts((i,n)=>'<sheet name="'+n+'" sheetId="'+i+'" r:id="rId'+i+'"/>')+'</sheets></workbook>',
  'xl/_rels/workbook.xml.rels':relationships(parts(i=>'<Relationship Id="rId'+i+'" Type="'+rel+'/worksheet" Target="worksheets/sheet'+i+'.xml"/>'))
 }
 const column=i=>String.fromCharCode(i+65)
 const cell=v=>typeof v==='number'?'<v>'+v+'</v>':'<is><t xml:space="preserve">'+esc(String(v??'').replace(/[\x00-\x08\x0b-\x1f]/g,''))+'</t></is>'
 parts((i,n)=>{
  const rows=sheets[n],end=column(rows[0].length-1)+rows.length
  files['xl/worksheets/sheet'+i+'.xml']='<worksheet xmlns="'+main+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>'+rows[0].map((k,j)=>'<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+(k==='Course name'||k==='Risk'?42:k==='Student'?32:21)+'" customWidth="1"/>').join('')+'</cols><sheetData>'+rows.map((r,y)=>'<row r="'+(y+1)+'">'+r.map((v,x)=>'<c r="'+column(x)+(y+1)+'" t="'+(typeof v==='number'?'n':'inlineStr')+'">'+cell(v)+'</c>').join('')+'</row>').join('')+'</sheetData><autoFilter ref="A1:'+end+'"/></worksheet>'
 })
 return workbookZip(files)
}
function exportSummary(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(summaryWorkbook());a.download='BUC-Plans-'+currentCalendar.year+'-S'+currentCalendar.semester+'.xlsx'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
