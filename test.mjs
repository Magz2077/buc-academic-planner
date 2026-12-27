import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import worker from './dist/server/index.js'
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_accounts.sql','utf8'))
const env={PLANNER_OWNER:'owner@example.test',DB:{prepare(q){
 const st=db.prepare(q)
 let v=[]
 return {bind(...args){v=args;return this},first(){return st.get(...v)},run(){return {meta:st.run(...v)}}}
}}}
async function call(id,action='session',payload={},rev=0,user=id,status=200){
 const req=new Request('https://test.site/api',{method:'POST',headers:{origin:'https://test.site','content-type':'application/json','oai-authenticated-user-id':id,'oai-authenticated-user-email':id+'@example.test'},body:JSON.stringify({action,payload,rev,user})})
 const r=await worker.fetch(req,env);assert.equal(r.status,status);return r.json()
}
await call('','session',{},0,'',401)
for(let id of ['advisor','owner','second'])assert.equal((await call(id,'register',{name:id})).admin,id==='owner')
await call('advisor','records',[{id:'secret'}])
await call('advisor','records',[],0,'advisor',409)
assert.equal((await call('owner')).records.length,0)
assert.equal((await call('second')).records.length,0)
assert.equal((await call('advisor')).records[0].id,'secret')
await call('second','records',[],0,'advisor',403)
const c={active:'x',terms:{}}
await call('advisor','schedule',c,0,'advisor',403)
await call('owner','schedule',c)
assert.equal((await call('second')).calendar.active,'x')
await call('second','schedule',c,1,'second',403)
const res=await worker.fetch(new Request('https://test.site/'),env)
assert.match(await res.text(),/Advisor sign-in/)
console.log('Access, concurrency, student separation and shared schedules passed')
