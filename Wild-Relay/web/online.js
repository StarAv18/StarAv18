let net=null
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const nonce=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>alphabet[b%32]).join('')
const delay=ms=>new Promise(r=>setTimeout(r,ms))
function lobby(){
 unlock();disconnect();mode='lobby'
 panel('Online co-op','Team up','<p>Two laptops, one AI teammate and five shared hearts. Explore independently with WASD. Drag to look. F strikes, R blasts, Space flips. Find all three shards and return to the temple.</p><button class=primary id=make>Create room</button><p>Or enter a friend’s room code</p><input id=pin aria-label="Room code" maxlength=7 autocomplete=off placeholder="7 letters or digits"><div id=status aria-live=polite></div>','Join room',()=>connect(false),'Back')
 $('#make').onclick=()=>connect(true)
 $('#pin').onkeydown=e=>{if(e.key==='Enter')connect(false)}
}
$('#online').onclick=lobby
async function api(n,op,data){
 const res=await fetch('/room',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op,code:n.code,key:n.key,data}),keepalive:op==='leave',signal:AbortSignal.timeout(6000)})
 if(!res.ok)throw new Error(res.status===409?'Room full or code unavailable. Check the code or create another room.':res.status===404?'This room closed or expired.':'Room service unavailable. Try again.')
 return res.json()
}
function disconnect(){
 const n=net;net=null;$('#connection').textContent=''
 if(!n)return
 clearInterval(n.tick);n.pc?.close()
 if(n.claimed)api(n,'leave').catch(()=>{})
}
addEventListener('pagehide',disconnect)
function failed(n,msg){
 if(net!==n)return
 home();mode='lobby';panel('Online co-op','Room closed','<p id=reason></p>','Try again',lobby,'Main menu');$('#reason').textContent=msg
}
function status(n,msg){if(net===n&&$('#status'))$('#status').textContent=msg}
async function connect(host){
 const code=host?nonce(7):$('#pin').value.trim().toUpperCase()
 if(!/^[A-Z2-9]{7}$/.test(code)){$('#status').textContent='Enter all seven characters.';return}
 const n=net={host,code,key:nonce(32),round:0,seq:0,seen:0,ack:0,queue:[],last:Date.now(),direct:false}
 panel('Online co-op',host?'Your room':'Joining room','<div id=code>'+code+'</div><p id=status>Connecting…</p>',host?'Copy code':'Waiting…',async()=>{try{await navigator.clipboard.writeText(code);$('#ok').textContent='Copied'}catch{$('#code').style.userSelect='text';status(n,'Select the code above to copy it.')}},'Leave',home)
 if(!host)$('#ok').disabled=true
 try{
  await api(n,host?'create':'join');n.claimed=true
  if(n!==net){api(n,'leave').catch(()=>{});return}
  status(n,host?'Share the code with one friend. Waiting for player 2…':'Connected. Waiting for the host to start.')
  negotiate(n).catch(()=>{})
  exchange(n)
  n.tick=setInterval(()=>{
   if(n!==net)return
   if(n.connected&&Date.now()-n.last>16000)return failed(n,'Your teammate disconnected. Create a new room to reunite.')
   if(n.direct&&Date.now()-n.last>2200)n.direct=false
   if(n.channel?.readyState==='open'&&n.channel.bufferedAmount<32000){
    try{n.channel.send(JSON.stringify(packet(n)))}catch{}
   }
  },50)
 }catch(e){failed(n,e.message)}
}
async function negotiate(n){
 const pc=n.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
 function setup(ch){
  n.channel=ch
  ch.onmessage=e=>{if(n===net&&typeof e.data==='string'&&e.data.length<14000){try{receive(n,JSON.parse(e.data),true)}catch{}}}
  ch.onclose=()=>n.direct=false
 }
 async function send(){
  await pc.setLocalDescription()
  if(pc.iceGatheringState!=='complete')await Promise.race([new Promise(r=>pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')r()}),delay(2900)])
  if(net===n)await api(n,n.host?'offer':'answer',pc.localDescription)
 }
 if(n.host){setup(pc.createDataChannel('run',{ordered:false,maxRetransmits:0}));await send()}
 else pc.ondatachannel=e=>setup(e.channel)
 for(let i=0;net===n&&i<600;i++){
  const row=await api(n,'signal')
  if(row.s){await pc.setRemoteDescription(JSON.parse(row.s));if(!n.host)await send();return}
  await delay(n.connected?500:1400)
 }
}
async function exchange(n){
 let errors=0
 while(net===n){
  if(!n.direct){
   try{
    const res=await api(n,n.host?'h':'g',packet(n))
    if(net!==n)return
    if(res.packet)receive(n,JSON.parse(res.packet),false)
    errors=0
   }catch(e){if(++errors>=4||e.message.includes('expired'))return failed(n,e.message)}
  }
  await delay(n.direct?450:n.connected&&mode==='run'?150:750)
 }
}
function command(k){if(!net||net.host)return;net.queue.push([++net.ack,k]);net.queue=net.queue.slice(-24)}
function packet(n){
 const p={seq:++n.seq,round:n.round,mode,ack:n.ack}
 if(!n.host)return {...p,keys:n.queue,move:mode==='run'?n.move:[0,0,0]}
 if(n.round)Object.assign(p,{life,total,team,foes,gems,skill,cool,heal,won,tip:$('#tip').textContent})
 return p
}
function receive(n,p,direct){
 if(!Number.isSafeInteger(p.seq)||p.seq<=n.seen)return
 n.seen=p.seq;n.last=Date.now();n.direct=direct
 $('#connection').textContent=(n.host?'P1':'P2')+' · '+(direct?'Direct':'Relay')
 if(!n.connected){
  n.connected=true
  if(n.host){status(n,'Player 2 connected. Ready to explore!');$('#ok').textContent='Explore together';$('#ok').onclick=()=>play(true)}
 }
 if(n.host){
  if(!Array.isArray(p.keys)||p.round!==n.round)return
  if(Array.isArray(p.move)&&p.move.length===3&&p.move.every(Number.isFinite))n.move=p.move.map((v,i)=>i===2?clamp(v,0,12):clamp(v,-2,2))
  for(const [id,k] of p.keys.slice(-24)){
   if(!Number.isSafeInteger(id)||id<=n.ack)continue
   n.ack=id
   if(k==='pause'&&(mode==='run'||mode==='pause'))pause()
   else if(mode==='run'&&['strike','jump','blast','guard','dodge'].includes(k))action(k,1)
  }
  return
 }
 if(!p.round||!['run','pause','end'].includes(p.mode))return
 if(![p.team,p.foes,p.gems].every(Array.isArray)||p.team.length!==3||p.foes.length!==9||p.gems.length!==3)return
 if(!['life','total','skill','cool','heal','ack'].every(k=>Number.isFinite(p[k]))||!Number.isInteger(p.life)||p.life<0||p.life>5)return
 if(![...p.team,...p.foes].every(o=>Object.values(hero(0)).length&&Object.keys(hero(0)).every(k=>Number.isFinite(o[k]))))return
 const fresh=n.round!==p.round,old=mode
 if(fresh){play(true);if(mode!=='run')return;n.round=p.round}
 n.queue=n.queue.filter(([id])=>id>p.ack)
 const me=team[1]
 if(!fresh&&p.mode==='run'&&distance(me,p.team[1])<5){
  for(let k of ['x','z'])p.team[1][k]=me[k]*.8+p.team[1][k]*.2
  if(n.queue.length)for(let k of ['hit','y','v','flip'])p.team[1][k]=me[k]
 }
 if(total<p.total)beep(550,.18,970)
 team=p.team;foes=p.foes;life=p.life;total=p.total;skill=p.skill;cool=p.cool;heal=p.heal;gems=p.gems.map(Boolean);won=!!p.won
 $('#tip').textContent=String(p.tip).slice(0,70);timer=.7
 mode=p.mode;sync()
 if(mode==='run'){overlay.hidden=true;return}
 if(mode===old&&!fresh)return
 if(mode==='pause')panel('Online co-op','Paused','<p>Either player can resume the adventure.</p>','Resume',()=>command('pause'),'Leave',home)
 if(mode==='end')finish()
}
