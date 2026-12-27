import fs from 'node:fs'
const assets={}
for(const file of fs.readdirSync('web'))assets['/'+file]=fs.readFileSync(file==='gateway.js'?'gateway-hosted.js':'web/'+file).toString('base64')
fs.mkdirSync('dist/server',{recursive:true})
for(const dir of ['.openai','drizzle'].filter(d=>fs.existsSync(d)))fs.cpSync(dir,'dist/'+dir,{recursive:true})
fs.writeFileSync('dist/server/index.js',fs.readFileSync('worker.mjs','utf8')+'\nconst assets='+JSON.stringify(assets))
if(typeof (await import('./dist/server/index.js')).default.fetch!=='function')throw Error('Missing handler')
