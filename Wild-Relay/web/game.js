const $=s=>document.querySelector(s),can=$('canvas'),bg=new Image(),art=$('#art'),main=$('main'),hud=$('#hud'),overlay=$('#overlay'),best=$('#best'),sound=$('#sound'),power=$('#power')
let team=[],multi=false,W,H,U,F,topY,mode='home',stage=0,life,total,dist,items,x,lane,jump,duck,immune,skill,cool,t,timer,chain,count,record=0,volume=true,audio,particles=[],last=0
try{record=+localStorage.wildBest||0}catch{}best.textContent=record
function beep(f=500,d=.12,end=f*1.6,type='sine'){if(!volume||!audio)return;let o=audio.createOscillator(),g=audio.createGain(),a=audio.currentTime;o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,a+d);g.gain.setValueAtTime(.075,a);g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(a+d)}
function unlock(){try{audio??=new AudioContext();audio.resume()}catch{}}
function icon(){sound.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8'+(volume?'M19 5q7 7 0 14':'M3 3l18 18')+'"/></svg>'}
icon();sound.onclick=()=>{unlock();volume=!volume;icon();beep()}
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function panel(tag,title,html,action,fn,back='Main menu',backfn=home){
overlay.hidden=false;$('article').innerHTML='<div class=tag>'+tag+'</div><h2>'+title+'</h2>'+html+'<div class=row><button class=primary id=ok>'+action+'</button><button id=back>'+back+'</button></div>'
$('#ok').onclick=fn;$('#back').onclick=backfn;$('article').scrollTop=0}
const line=(a,b)=>'<div class=line><span>'+a+'</span><b>'+b+'</b></div>'
function home(){disconnect();mode='home';main.hidden=false;can.hidden=hud.hidden=overlay.hidden=true;$('#flash').style.opacity=0;best.textContent=record}
const sin=Math.sin,cos=Math.cos,pi=Math.PI,clamp=(a,b,c)=>Math.min(c,Math.max(b,a)),distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const shrines=[{x:-46,z:9,name:'Jade Falls'},{x:44,z:22,name:'Ember Camp'},{x:10,z:-52,name:'Moon Ruins'}],altar={x:0,z:-18,name:'Sun Temple'}
const floorAt=(x,z)=>Math.min(2.7+.85*sin(x*.13)*cos(z*.16)+.7*sin(z*.17+x*.07),(.6+Math.sin(Math.atan2(z,x)*6)*.06)* (74-Math.hypot(x,z)))-Math.max(0,1-Math.abs(x+25+6*sin(z*.1))/6)*4
function ground(x,z){
 let f=floorAt(x,z)
 if(Math.abs(x+25+6*sin(z*.1))<10&&(Math.abs(z-10)<2.6||Math.abs(z+28)<2.6))f=Math.max(f,3.6)
 const d=Math.max(Math.abs(x),Math.abs(z+18))
 if(d<13)f=Math.max(f,4+Math.floor((13-d)/2)*1.05)
 return Math.max(.08,f)
}
let yaw=0,pitch=.32,keys={},stick=[0,0],touchId,lookId,look,heroIndex=0,renderWorld,worldReady=false,foes=[],gems=[],won=false,heal=0,showMap=false,held={},joy=null
const guide='<p>Recover three shards in any order. Defeat the masked sentries near each beacon, then touch the crystal. Climb the central temple to restore the sun.</p>'+line('Move / sprint','WASD / Shift')+line('Look around','Drag or Q / E')+line('Flip / sword combo','Space / F × 3')+line('Guard / dodge','G / X')+line('Sun blast / map','R / M')+'<p>On touch screens, drag left to move and right to look. Tap the map to enlarge it.</p>'
$('#help').onclick=()=>{mode='help';panel('Field guide','Island controls',guide,'Explore',start,'Back')}
function start(){disconnect();unlock();mode='select';panel('The shattered sun','Choose a crew','<p>The Ash Guard shattered the Sunstone. Hunt down its three shards anywhere on the island, then return to the golden temple.</p><button class=primary id=solo>Solo + 2 AI</button> <button id=local>Local duo</button><p>Local duo shares a screen. P2 uses arrows, Enter to strike and / to flip. Stay close together.</p>','Online co-op',lobby,'Back');$('#solo').onclick=()=>play(false);$('#local').onclick=()=>play(true)}
$('#start').onclick=start
let arena=false,impact=0,combo=0,chainTime=0;function hero(i){return {guard:0,dodge:0,wind:0,combo:0,buffer:0,x:(i===0?0:i===1?-3:3),z:36+i,y:0,v:0,a:0,running:0,hit:0,hurt:0,flip:0,walk:0}}
function play(two,duel=false){
 arena=duel;
 unlock();multi=two;heroIndex=net&&!net.host?1:0
 if(!initWorld())return
 if(net?.host)net.round++
 team=[0,1,2].map(hero);foes=[];gems=[false,false,false];life=5;total=t=cool=skill=heal=0;won=false;yaw=0;pitch=.29;keys={};stick=[0,0];mode='run'
 shrines.forEach((p,i)=>{for(let j=0;j<3;j++)foes.push({...hero(0),x:p.x+5*cos(j*2.1),z:p.z+5*sin(j*2.1),hp:j===0?9:5,max:j===0?9:5,site:i,wait:0})})
 if(arena){foes=[{...hero(0),x:0,z:30,hp:22,max:22,site:-1,wait:0}];team=team.slice(0,1);yaw=.95;pitch=.13}
 combo=chainTime=impact=0;can.hidden=hud.hidden=false;main.hidden=overlay.hidden=true;$('#map').classList.remove('big');last=performance.now();notice(arena?'F combo • G guard • X dodge':'Find the three golden beacons',3);beep(220,.45,850);sync()
}
function notice(msg,d=1.6){$('#tip').textContent=msg;timer=d}
function sync(){
 const p=team[heroIndex],n=gems.filter(Boolean).length
 const dest=shrines.filter((s,i)=>!gems[i]).sort((a,b)=>distance(p,a)-distance(p,b))[0]||altar
 $('#lives').textContent='♥'.repeat(life)+'♡'.repeat(5-life);$('#score').textContent=total
 $('#area').textContent=arena?'Duel • Ash champion':n===3?'Return to the temple':'Sunstone shards • '+n+' / 3'
 $('#goal').textContent=dest.name+' · '+Math.round(distance(dest,p))+' m'
 const target=nearest(p,10)
 if(target){$('#goal').textContent=(target.wind?'⚠ Block now • G':target.max>5?'Ash champion':'Ash sentry')+' • '+target.hp+' / '+target.max;$('#bar').style.width=100*target.hp/target.max+'%';$('#bar').style.background=target.wind?'#ff5233':'#ffbc36'}
 else $('#bar').style.width=n*100/3+'%';power.textContent=cool>0?'Blast • '+Math.ceil(cool)+'s':'Sun blast · R'
 $('#flash').style.opacity=Math.min(.7,Math.max(0,heal-1.4))
}
function save(){if(total>record){record=total;try{localStorage.wildBest=total}catch{}}}
function finish(){mode='end';save();beep(won?250:150,.6,won?1250:50);panel('Team score • '+total,won?arena?'Champion beaten':'The sun returns':'Crew defeated',won?arena?'<p>You defeated the Ash champion. Try the island adventure next.</p>':'<p>Three shards reunited. The Ash Guard is gone and the Sunstone shines above the island again.</p>':'<p>Stay close and use the sun blast to break through the sentries.</p>',net&&!net.host?'Leave room':'Play again',net&&!net.host?home:()=>play(multi,arena),'Main menu')}
function resume(){keys={};mode='run';overlay.hidden=true;last=performance.now()}
function pause(){if(net&&!net.host){command('pause');return}if(mode==='pause')return resume();if(mode!=='run')return;mode='pause';panel('Sunstone Isles','Paused',guide,'Resume',resume)}
$('#pause').onclick=pause
function action(k,id=heroIndex){
 if(mode!=='run')return
 if(net&&!net.host)command(k)
 const p=team[id]
 if(k==='jump'&&p.y<=0){p.v=10;p.flip=.84;beep(180,.24,620)}
 if(k==='guard'&&!p.hit){p.guard=.74;beep(360,.15,385)}
 if(k==='dodge'&&!p.dodge){const b=nearest(p,7);if(b)p.a=Math.atan2(b.x-p.x,b.z-p.z);p.dodge=.66;p.guard=0;beep(190,.22,42)}
 if(k==='strike'){
  if(p.hit>0){p.buffer=.28;return}
  p.guard=0;p.combo=p.combo%3+1;p.hit=.48;p.wind=.18;p.buffer=0
  const e=nearest(p,5);if(e){p.a=Math.atan2(e.x-p.x,e.z-p.z);let l=clamp(distance(e,p)-1.8,0,1.3);p.x+=sin(p.a)*l;p.z+=cos(p.a)*l}
  beep(650,.2,65,'triangle')
 }
 if(k==='blast'&&cool<=0){skill=.7;cool=9;beep(90,.6,800);if(!net||net.host)strike(p,9,3)}
}
function nearest(p,r){return foes.filter(e=>e.hp>0&&distance(p,e)<r).sort((a,b)=>distance(a,p)-distance(b,p))[0]}
function strike(p,r,d,ai=false){for(let e of foes)if(e.hp>0&&distance(e,p)<r){
 let a=Math.atan2(e.x-p.x,e.z-p.z)
 if(!ai&&r<5&&cos(a-p.a)<-.05)continue
 e.hp-=d;e.hurt=.29
 if(!ai){impact=.14;combo=chainTime>0?combo+1:1;chainTime=1.5;notice(combo+' HIT • '+(d===3?'Sun blast':d===2?'Finisher':'Slash'),.62);beep(125,.16,38,'sawtooth');beep(930,.12,270)
 let knock=d===2?1.6:.36;e.x+=sin(a)*knock;e.z+=cos(a)*knock;if(d>1){e.wind=0;e.wait=.5;e.v=4;e.y=.05}}
 if(e.hp<=0)total+=100
}}
function walk(p,dx,dz,dt,v){
 if(p.dodge>.4){p.x-=sin(p.a)*dt*11;p.z-=cos(p.a)*dt*11;return}if(p.guard)v*=.35;let norm=Math.hypot(dx,dz);p.running=norm>.01?1:0
 if(norm>.01){
 let u=dt*v/Math.max(norm,1);p.x+=dx*u;p.z+=dz*u;if(!p.hit)p.a=Math.atan2(dx,dz);p.walk+=dt*v*1.5
 const d=Math.hypot(p.x,p.z);if(d>81){p.x*=81/d;p.z*=81/d}
 }
}
function physics(p,dt){p.y=Math.max(0,p.y+p.v*dt);p.v=p.y?p.v-24*dt:0;for(let k of ['flip','hit','hurt','guard','dodge','buffer'])p[k]=Math.max(0,p[k]-dt)}
function controls(dt){
 yaw+=((keys.e||0)-(keys.q||0))*dt*2.1
 let a=(keys.d||0)-(keys.a||0)+stick[0],b=(keys.w||0)-(keys.s||0)+stick[1]
 if(!multi||net){a+=(keys.arrowright||0)-(keys.arrowleft||0);b+=(keys.arrowup||0)-(keys.arrowdown||0)}
 return [a*cos(yaw)+b*sin(yaw),a*sin(yaw)-b*cos(yaw),keys.shift||Math.hypot(...stick)>.9?12:7]
}
function update(dt){
 impact=Math.max(0,impact-dt);chainTime-=dt;t+=dt;if((timer-=dt)<=0)$('#tip').textContent=''
 const v=controls(dt);if(arena){let dx=(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0)+stick[0];v[0]=0;v[1]=-dx;team[0].a=pi}
 if(net&&!net.host){
 net.move=v;walk(team[1],v[0],v[1],dt,v[2]);team.forEach(p=>physics(p,dt));return
 }
 for(const k of ['heal','skill','cool']){if(k==='heal')heal=Math.max(0,heal-dt);if(k==='skill')skill=Math.max(0,skill-dt);if(k==='cool')cool=Math.max(0,cool-dt)}
 walk(team[0],v[0],v[1],dt,v[2])
 if(multi){
 let a=(keys.arrowright||0)-(keys.arrowleft||0),b=(keys.arrowup||0)-(keys.arrowdown||0)
 let u=net?(Date.now()-net.last<850&&net.move||[0,0,0]):[a*cos(yaw)+b*sin(yaw),a*sin(yaw)-b*cos(yaw),8]
 walk(team[1],u[0],u[1],dt,u[2])
 if(!net&&distance(team[0],team[1])>14){const [p,q]=team;q.x=p.x+(q.x-p.x)*.98;q.z=p.z+(q.z-p.z)*.98}
 }
 team.forEach((p,i)=>{
 physics(p,dt)
 if(p.wind>0){p.wind-=dt;if(p.wind<=0){p.wind=0;strike(p,3.65,p.combo===3?2:1)}}
 if(!p.hit&&p.buffer>0)action('strike',i)
 if(i<(multi?2:1))return
 let lead=team[0],enemy=foes.filter(e=>e.hp>0&&distance(e,lead)<11).sort((a,b)=>distance(p,a)-distance(p,b))[0]
 let target=enemy||{x:lead.x+(i===1?-2:2),z:lead.z+2},d=distance(target,p)
 if(d>(enemy?1.8:1))walk(p,target.x-p.x,target.z-p.z,dt,Math.min(14,6+d*.6));else p.running=0
 if(enemy&&d<2.5&&!p.hit&&!p.guard){p.hit=.5;p.guard=1.9;strike(p,2.5,1,true)}
 })
 for(const e of foes){if(e.hp<=0)continue;physics(e,dt);e.wait-=dt
 const p=team.slice(0,multi?2:1).sort((a,b)=>distance(e,a)-distance(e,b))[0],d=distance(e,p)
 if(d<13&&d>1.95&&!e.hurt&&!e.wind&&!e.hit)walk(e,p.x-e.x,p.z-e.z,dt,arena?4.8:3.7);else e.running=0
 if(d<3&&e.wait<=0&&!e.wind){e.wind=.59;e.wait=1.65;e.a=Math.atan2(p.x-e.x,p.z-e.z)}
 if(e.wind>0){e.wind-=dt;if(e.wind<=0){
  e.wind=0;e.hit=.38
  if(d<3.15&&p.y<.8&&p.dodge<=.18&&heal<=0){
   if(p.guard){e.hurt=.4;e.wait=1.25;notice('Parried • Counter now',.85);beep(1300,.27,410)}
   else{life--;heal=1.65;p.hurt=.42;impact=.17;p.x+=sin(e.a)*1.2;p.z+=cos(e.a)*1.2;beep(165,.4,36);notice('Guard with G or dodge with X',.8)}
  }
 }}
 }
 if(arena){team[0].z=clamp(team[0].z,foes[0].z+1.1,43);won=foes[0].hp<=0;if(won||life<=0)finish();return}
 shrines.forEach((s,i)=>{
 if(gems[i]||!team.slice(0,multi?2:1).some(p=>distance(s,p)<3.4))return
 if(foes.some(e=>e.site===i&&e.hp>0)){if(timer<=0)notice('Defeat the sentries • F or R');return}
 gems[i]=true;life=Math.min(5,life+1);total+=300;beep(450,.5,1400);notice(s.name+' • Shard recovered',2)
 })
 won=gems.every(Boolean)&&team.slice(0,multi?2:1).some(p=>distance(p,altar)<3.5)
 if(won)total+=500
 if(won||life<=0)finish()
}
function mapToggle(){$('#map').classList.toggle('big')}
$('#map').onclick=mapToggle
onkeydown=e=>{
 if(mode==='lobby')return
 let k=e.key.toLowerCase();if(e.repeat)return
 if(k==='escape'){if(['run','pause'].includes(mode))pause();else home();return}
 if(mode!=='run')return
 keys[k]=1
 if(k==='m')mapToggle();if(k==='g')action('guard');if(k==='x')action('dodge')
 if(k===' '||k==='f'||k==='r')action(k===' '?'jump':k==='f'?'strike':'blast')
 if(multi&&!net&&['enter','/'].includes(k))action(k==='enter'?'strike':'jump',1)
 if(k.startsWith('arrow')||k===' ')e.preventDefault()
}
onkeyup=e=>keys[e.key.toLowerCase()]=0
onblur=()=>{keys={};stick=[0,0];if(mode==='run'&&!net)pause();if(net)net.move=[0,0,0]}
$('#duel').onclick=()=>play(false,true);$('#block').onclick=()=>action('guard');$('#dodge').onclick=()=>action('dodge');$('#strike').onclick=()=>action('strike');power.onclick=()=>action('blast');$('#leap').onclick=()=>action('jump')
can.onpointerdown=e=>{can.setPointerCapture(e.pointerId);if(e.pointerType==='touch'&&e.clientX<innerWidth*.48){touchId=e.pointerId;joy=[e.clientX,e.clientY]}else{lookId=e.pointerId;look=[e.clientX,e.clientY]}}
can.onpointermove=e=>{if(e.pointerId===touchId)stick=[clamp((e.clientX-joy[0])/45,-1,1),clamp((joy[1]-e.clientY)/45,-1,1)]
 if(e.pointerId===lookId){yaw+=(e.clientX-look[0])*.006;pitch=clamp(pitch+(e.clientY-look[1])*.005,.06,1.24);look=[e.clientX,e.clientY]}}
can.onpointerup=can.onpointercancel=e=>{if(touchId===e.pointerId){stick=[0,0];touchId=null}if(lookId===e.pointerId)lookId=null}
let ui=0
function loop(now){let dt=clamp((now-last)/1000,0,.1);last=now;if(mode==='run'){update(dt);renderWorld(dt);if(now-ui>85){sync();radar();ui=now}}requestAnimationFrame(loop)}
requestAnimationFrame(loop)
