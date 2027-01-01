// Software renderer for browsers without WebGL
function software(){
 const c=can.getContext('2d');bg.src='cover.webp'
 let W,H
 function fit(){W=can.width=Math.min(1600,innerWidth);H=can.height=Math.round(W*innerHeight/innerWidth)}
 fit();addEventListener('resize',fit)
 const pen=(color,w,...v)=>{c.strokeStyle=color;c.lineCap='round';c.lineWidth=w;c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.stroke()}
 function poly(color,...v){c.fillStyle=color;c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.closePath();c.fill()}
 function oval(color,x,y,w,h=w){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,pi*2);c.fill()}
 function place(x,y,s){c.save();c.translate(x,y);c.scale(s,s)}
 const trees=[]
 for(let i=0;i<510;i++){let x=sin(i*19.1)*70,z=cos(i*74.8)*70;if(Math.abs(x)>6&&floorAt(x,z)>.5&&!shrines.some(o=>distance(o,{x,z})<10))trees.push({x,z})}
 function fighter(p,i,dir){
 let bad=p.hp!==undefined,col=bad?'#a32b40':['#ffac1b','#1cc0c4','#a067db'][i],dark='#171927',edge=bad?'#ff5d39':'#57f6fe'
 oval('#001e2f65',0,0,48,9);c.scale(dir,1)
 c.translate(0,-76-p.y*52);if(p.flip)c.rotate((1-p.flip/.84)*pi*2)
 let s=sin(p.walk)*p.running,phase=p.hit?1-p.hit/.48:0,swing=sin(phase*pi)
 if(p.hurt)c.rotate(-.36)
 if(p.dodge>.25)c.rotate(.7)
 let l=p.running?28*s:22
 for(const j of [-1,1]){
 let x=j*l
 pen('#151b27',23,j*10,0,x+11,32,x,68);pen('#344250',13,j*10,2,x+11,32);pen('#321d20',16,x,68,x+13,68);pen(col,5,x+6,44,x-3,44)
 }
 c.translate(0,-3*sin(t*5)-Math.abs(s)*6)
 c.rotate(p.guard?-.2:swing*.27)
 poly('#b62f20',-15,-51,-58,-48+sin(t*8)*9,-105,-64+sin(t*7)*12,-62,-30,-15,-40)
 pen(dark,15,-8,-48,-31,-28,-25,-7)
 poly(dark,-26,-55,22,-56,16,4,-17,5);poly(col,-24,-55,21,-54,16,-11,-14,-6)
 pen('#663323',9,-15,-8,15,-8);pen('#ffdb5f',4,2,-10,7,-10)
 oval(dark,1,-77,20,23);oval(bad?'#381627':'#ac5830',9,-74,15,18)
 if(bad){for(let j of [-1,1])poly('#ffba44',j*12,-87,j*30,-114,j*22,-76);poly('#292032',-14,-92,22,-90,28,-68,10,-52,-14,-61)}
 else{oval(dark,-12,-98,15);oval(dark,-23,-82,11,24);poly(dark,-20,-89,3,-102,25,-90,16,-80,-16,-72)}
 pen(bad?'#ffb748':'#251424',4,11,-77,21,-78)
 pen('#ea4322',10,-14,-55,15,-56)
 let a=p.guard?-1.6:p.wind?-2.35:p.hit?-2.2+phase*3.95:-.8
 let hx=p.guard?24:p.wind?-14:35+21*swing,hy=p.guard?-28:p.wind?-88:-33-swing*16
 pen(dark,17,-12,-43,hx*.44,hy+13,hx,hy);pen(col,11,-12,-43,hx*.44,hy+13);oval('#4c2e29',hx,hy,10)
 place(hx,hy,1);c.rotate(a)
 if(p.hit&&!p.wind){for(let j=0;j<13;j++){c.rotate(-.09);pen(bad?'#ff532433':'#fffac138',9,10,0,97-j*2,0)}c.rotate(1.17)}
 pen('#713722',7,-14,0,14,0);pen('#ffa229',6,10,-12,10,12);poly(edge,13,-6,92,-4,109,-10,98,3,13,6);pen('#fff7c1',2,14,-4,93,-3);c.restore()
 if(p.wind&&bad){oval('#ea352a',0,-142,15);c.fillStyle='white';c.font='bold 20px Arial';c.fillText('!',-4,-135)}
 if(p.hurt)for(let j=0;j<12;j++){let a=j*2.4,r=84*(1-p.hurt/.45);pen(j%2?'#ffb422':'#fffadc',4,cos(a)*r,-38+sin(a)*r,cos(a)*(r+20),-38+sin(a)*(r+20))}
 }
 renderWorld=()=>{
 const p=team[heroIndex],enemy=nearest(p,8),side=arena||enemy&&!multi&&distance(p,enemy)<5
 c.save();c.translate(impact*30*sin(t*170),impact*24*cos(t*230))
 if(side){
 let b=enemy||foes[0];if(bg.naturalWidth)c.drawImage(bg,bg.width*.31,0,bg.width*.42,bg.height*.88,0,0,W,H)
 c.fillStyle='#06253250';c.fillRect(0,0,W,H)
 const y=H*.77,u=Math.min(H/485,W/680)
 for(let i=0;i<18;i++){let x=i*W/17;poly(i%2?'#897354':'#79654b',x,y-12,x+W/17,y-12,x+W/17+22,H,x-20,H);pen('#ccaa70',10,x,y-12,x+W/17,y-12)}
 const d=Math.min(W*.33,Math.max(63*u,distance(p,b)*40*u)),q=W*.5
 for(const [j,a] of [[1,b],[-1,p]]){place(q+j*d,y,u*(j===1?1.15:1));fighter(a,0,-j);c.restore()}
 if(skill>0)oval('#ffdb544a',q-d,y-95*u,260*u*(.7-skill)*2)
 }else{
 const zoom=Math.min(H/26,W/32),center=multi&&!net?{x:(p.x+team[1].x)/2,z:(p.z+team[1].z)/2}:p
 c.fillStyle='#1c999f';c.fillRect(0,0,W,H)
 place(W/2,H*.56,zoom);c.scale(1,.75);c.rotate(-yaw);c.translate(-center.x,-center.z)
 oval('#ecc573',0,0,74);oval('#689644',0,0,70)
 for(let z=-68;z<68;z++)oval('#24b6be',-25-6*sin(z*.1),z,3)
 pen('#d8ae69',4,0,60,0,10,44,22);pen('#d8ae69',4,-46,10,0,10,10,-52)
 for(let z of [10,-28])pen('#865027',4,-35-6*sin(z*.1),z,-15-6*sin(z*.1),z)
 for(let i=0;i<7;i++){c.fillStyle=i%2?'#7b6542':'#b89961';c.fillRect(-13+i*2,-31+i*2,26-i*4,26-i*4)}
 for(const a of trees){if(distance(a,center)>42)continue;oval('#143c3677',a.x+1,a.z+1,2.1);for(let j=0;j<6;j++){let x=a.x,z=a.z,r=j*1.04;poly(j%2?'#12614b':'#3a803b',x,z,x+2*cos(r-.6),z+2*sin(r-.6),x+3*cos(r),z+3*sin(r),x+1.5*cos(r+.5),z+1.5*sin(r+.5))}}
 shrines.forEach((a,i)=>{oval('#56412d',a.x,a.z,2.6);if(!gems[i])poly('#ffe449',a.x-1,a.z,a.x,a.z-2,a.x+1,a.z,a.x,a.z+2)})
 if(skill)oval('#ffd84999',p.x,p.z,(.7-skill)*13)
 c.restore()
 ;[...team,...foes].forEach((o,i)=>{if(o.hp<=0)return;let x=o.x-center.x,z=o.z-center.z;place(W*.5+zoom*(x*cos(yaw)+z*sin(yaw)),H*.56+zoom*.75*(z*cos(yaw)-x*sin(yaw)),zoom*.019);fighter(o,i,sin(o.a+yaw)>0?1:-1);c.restore()})
 }
 c.restore()
 }
 worldReady=true;return true
}
