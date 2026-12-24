const server=require('./server')
const assert=require('node:assert/strict')
require('node:test')('Stremio directory and all five links',async t=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const base='http://127.0.0.1:'+server.address().port
 async function read(path){const r=await fetch(base+path); assert.equal(r.status,200); assert.equal(r.headers.get('access-control-allow-origin'),'*');return r.json()}
 assert.match(await (await fetch(base)).text(),/manifest.json/)
 const [c]=(await read('/manifest.json')).catalogs
 const {metas}=await read('/catalog/'+c.type+'/'+c.id+'.json')
 assert.equal(metas.length,5)
 for(const m of metas){
 const suffix='/channel/'+encodeURIComponent(m.id)+'.json'
 assert.equal((await read('/meta'+suffix)).meta.name,m.name)
 assert.match((await read('/stream'+suffix)).streams[0].externalUrl,/^https:/)
 assert.equal((await fetch(m.poster)).status,200)
 }
})
