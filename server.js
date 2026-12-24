const http = require('node:http')
const type = 'channel'
const entries = [
  ['sky','Sky Sports Premier League','Highlights and interviews','https://www.youtube.com/channel/UCNAf1k0yIjyGu3k9BwAg3lg/videos','#004b98'],
  ['tnt','TNT Sports Football','Football clips and previews','https://www.youtube.com/channel/UC4i_9WvfPRTuRWEaWyfKuFw/videos','#6633ad'],
  ['bbc','BBC Radio 5 Live','Live radio • selected matches','https://www.bbc.co.uk/sounds/play/live/bbc_radio_five_live','#006658'],
  ['talk','talkSPORT','Live radio • selected matches','https://talksport.com/radioplayer/live/','#813235'],
  ['fixtures','Premier League','Fixtures and kick-off times','https://www.premierleague.com/en/fixtures','#362350']
].map(([key,name,description,externalUrl,color])=>({id:'ukfoot:'+key,name,description,externalUrl,color}))
const manifest = {id:'uk.football.officiallinks.guide',version:'1.0.0',name:'UK Football Guide',
 description:'Official highlights, radio and fixtures. Opens in a browser. No live match video. Independent directory.',
 resources:['catalog','meta','stream'],types:[type],idPrefixes:['ukfoot:'],catalogs:[{type,id:'ukfootball',name:'UK Football Guide'}]}
function handler(req,res){
  const path = decodeURI(req.url.split('?')[0].replace(/%3A/ig,':'))
  const base = process.env.RENDER_EXTERNAL_URL || 'http://127.0.0.1:' + req.socket.localPort
  const meta = e => ({id:e.id,type,name:e.name,description:e.description+'. Opens the official website in your browser.',poster:base+'/art/'+e.id+'.svg',posterShape:'landscape'})
  function send(body,mime='application/json',status=200){
    res.writeHead(status,{'Content-Type':mime+'; charset=utf-8','Access-Control-Allow-Origin':'*'})
    res.end(typeof body==='string'?body:JSON.stringify(body))
  }
  if(path==='/manifest.json') return send(manifest)
  if(path==='/catalog/channel/ukfootball.json') return send({metas:entries.map(meta)})
  if(path==='/') return send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>UK Football Guide</title>
<style>body{background:#101629;color:white;font:17px/1.6 system-ui;margin:7vh auto;padding:20px;max-width:680px}a{color:#72f8ca}code{overflow-wrap:anywhere}li{margin:14px 0}</style>
<h1>UK Football Guide</h1><p>Highlights, radio and fixtures. These links open official websites. Live match video is not included.</p>
<a href="stremio://${base.split('://')[1]}/manifest.json">Install in Stremio</a><p>Or paste this address into Stremio’s Add-ons search box</p><code>${base}/manifest.json</code><ul>${entries.map(e=>`<li><a href="${e.externalUrl}">${e.name}</a> · ${e.description}</li>`).join('')}</ul>`,'text/html')
  for(const e of entries){
    if(path==='/meta/channel/'+e.id+'.json') return send({meta:meta(e)})
    if(path==='/stream/channel/'+e.id+'.json') return send({streams:[{name:e.name,title:'Open official website',externalUrl:e.externalUrl}]})
    if(path==='/art/'+e.id+'.svg') return send(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="${e.color}"/><circle cx="590" cy="30" r="154" stroke="#ffffff35" stroke-width="6" fill="none"/><g fill="white" font-family="Arial,sans-serif"><text x="34" y="62" font-size="22" letter-spacing="4">UK FOOTBALL</text><text x="34" y="205" font-size="39" font-weight="bold">${e.name}</text><text x="34" y="262" font-size="25">${e.description}</text></g></svg>`,'image/svg+xml')
  }
  send({error:'Unknown route'},'application/json',404)
}
const server=http.createServer((req,res)=>{try{handler(req,res)}catch{res.writeHead(400);res.end()}})
if(require.main===module)server.listen(Number(process.env.PORT||7000),'0.0.0.0')
module.exports=server
