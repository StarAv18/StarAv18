function radar(){
 const m=$('#map').getContext('2d'),p=team[heroIndex]
 m.fillStyle='#147585';m.fillRect(0,0,320,320)
 function dot(o,r,col){m.beginPath();m.fillStyle=col;m.arc(160+o.x*1.9,160+o.z*1.9,r,0,pi*2);m.fill()}
 dot({x:0,z:0},141,'#dbbe79');dot({x:0,z:0},133,'#25604a')
 for(let z=-72;z<70;z+=2)dot({z,x:-25-6*sin(z*.1)},5,'#339aa4')
 m.font='bold 14px Arial';m.textAlign='center';m.fillStyle='white';m.fillText('N',160,17)
 ;[...shrines,altar].forEach((a,i)=>{dot(a,11,'#0c2124');dot(a,8,i===3?'#ff7c45':gems[i]?'#55ffb8':'#ffdb55')
 if($('#map').classList.contains('big')){m.fillStyle='#fff';m.fillText(a.name,160+a.x*1.9,144+a.z*1.9)}})
 foes.filter(e=>e.hp>0).forEach(e=>dot(e,4,'#ff534a'));team.forEach((a,i)=>dot(a,6,i===heroIndex?'white':'#66e4ff'))
 m.save();m.translate(160+p.x*1.9,160+p.z*1.9);m.rotate(yaw);m.fillStyle='white';m.beginPath();m.moveTo(0,-23);m.lineTo(-7,-8);m.lineTo(7,-8);m.fill();m.restore()
}
function initWorld(){
 if(worldReady)return true
 if(!window.THREE||!can.getContext('webgl2',{antialias:true,alpha:false}))return software();const T=THREE
 let gl
 try{gl=new T.WebGLRenderer({canvas:can,antialias:true,alpha:false,powerPreference:'high-performance'})}catch{
 return software()}
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(61,1,.08,300)
 const sky=new T.Color(0xffe8b0)
 scene.background=sky;scene.fog=new T.FogExp2(0xffebc1,.0095)
 const dome=new T.Mesh(new T.SphereGeometry(220,32,20),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 pos;void main(){vec3 d=normalize(pos);float t=max(d.y,0.); float h=distance(d,normalize(vec3(.46,.31,-1.))); vec3 col=mix(vec3(1.,.88,.64),vec3(.12,.70,.88),smoothstep(.0,.55,t));col+=vec3(1.,.71,.33)*(.42*exp(-5.*h)+1.-smoothstep(.067,.07,h));gl_FragColor=vec4(col,1.);}' }))
 scene.add(dome,new T.HemisphereLight(0xfffbe2,0xaad5cd,1.9))
 const sun=new T.DirectionalLight(0xffdea1,2.05);sun.position.set(35,60,-27);scene.add(sun)
 let seed=557;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 const geos={b:new T.BoxGeometry(),r:new T.DodecahedronGeometry(.5),p:new T.CylinderGeometry(.38,.54,1,7),c:new T.ConeGeometry(.5,1,7),l:new T.OctahedronGeometry(.5),f:new T.CircleGeometry(.5,12)}
 const sets={},tmp=new T.Object3D(),flat=new T.MeshLambertMaterial({flatShading:true}),unlit=new T.MeshBasicMaterial()
 function put(g,col,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,lit=true){
 const key=g+(lit?1:0);(sets[key]??=[]).push([col,x,y,z,w,h,d,rx,ry,rz])}
 const pts=[],cols=[]
 for(let i=-86;i<86;i+=1.5)for(let j=-86;j<86;j+=1.5){
 const y=floorAt(i,j),river=Math.abs(i+25+6*sin(j*.1))
 let color=y<1.1?0xf2cc80:river<5?0x95b64e:Math.abs(i-2*sin(j*.3))<2.7&&j>-12||Math.abs(j-10)<1.7?0xd6a05b:sin(i*.3)*cos(j*.24)>.2?0x80ae44:0x62a344
 const col=new T.Color(color).multiplyScalar(.83+rnd()*.24)
 for(const [x,z] of [[i,j],[i,j+1.5],[i+1.5,j],[i+1.5,j],[i,j+1.5],[i+1.5,j+1.5]]){pts.push(x,floorAt(x,z),z);cols.push(col.r,col.g,col.b)}
 }
 const terrain=new T.BufferGeometry();terrain.setAttribute('position',new T.Float32BufferAttribute(pts,3));terrain.setAttribute('color',new T.Float32BufferAttribute(cols,3));terrain.computeVertexNormals()
 scene.add(new T.Mesh(terrain,new T.MeshLambertMaterial({vertexColors:true})))
 put('b',0x1ca9ad,0,-.35,0,390,.7,390)
 for(let i=0;i<1200;i++){let x=rnd()*220-110,z=rnd()*220-110;if(floorAt(x,z)<0)put('b',0x8eefe0,x,.045,z,.25+rnd()*2,.025,.11)}
 for(let i=0;i<42;i++){
 let a=i*2.4,l=102+rnd()*55,h=18+rnd()*49
 put('c',0x2a716d,l*cos(a),h*.3,l*sin(a),32+rnd()*39,h*1.4,39)
 put('r',0xfff4d1,125*cos(a),32+rnd()*18,125*sin(a),24+rnd()*38,7,14)}
 for(let j=0;j<7;j++){
 let b=26-4*j,h=4+j*1.05
 put('b',0x685c43,0,h-1.8,-18,b,3.6,b);put('b',j===6?0xffb634:0xb59b66,0,h-.17,-18,b+.12,.32,b+.12)
 for(let i=0;i<4;i++){let a=pi*.5*i;put('b',0x58713b,(b*.5-.5)*cos(a),h,(b*.5-.5)*sin(a),.85,.2,.85)}
 }
 for(let s of [-1,1])for(let z of [-21,-15]){put('b',0x62513c,s*3,13,z,1.5,6,1.5);put('b',0xf5a93a,s*3,15.7,z,2,.5,2)}
 put('b',0x4c5940,0,16.4,-18,10,1.3,10);put('b',0xfab634,0,17.2,-18,8,.35,8)
 for(let i=0;i<24;i++){let a=i*pi/12;put('b',0xffc133,3*cos(a),20.6+3*sin(a),-18,.75,1,.68,0,0,a,false)}
 put('l',0xffe771,0,20.6,-18,4,5,2,0,0,0,false)
 for(const z of [10,-28])for(let i=-10;i<=10;i++){
 let x=-25-6*sin(z*.1)+i;put('b',i%2?0x945027:0xb56836,x,3.42,z,.98,.34,5.3)
 if(i%3===0)for(const s of [-1,1])put('p',0x623723,x,2,z+2.55*s,.38,5,.38)}
 for(let i=0;i<17;i++){let z=-2+i*1.6;put('r',0x405b50,-58,5,z,13,18+rnd()*6,6);put('r',0x629440,-58,13,z,11,5,7)}
 for(let i=0;i<10;i++)put('b',i%2?0x72e1ec:0x94f6e8,-50.9+rnd(),8.5,4+i*1.2,1,13,1.4,.02,0,-.12,false)
 shrines.forEach((a,k)=>{
 let y=ground(a.x,a.z)
 put('p',0x564333,a.x,y,a.z,4,1.4,4);put('p',0xffbe42,a.x,y+.8,a.z,3.6,.35,3.6)
 for(let i=0;i<8;i++){
 const u=i*pi/4,x=a.x+cos(u)*8,z=a.z+sin(u)*8,h=3+rnd()*4
 if(k===1){put('c',i%2?0xbc472b:0xff8c33,x,ground(x,z)+1.6,z,4,3.8,4);continue}
 put('b',0x73694e,x,y+h*.5-1,z,1.25,h+2,1.25);put('b',0x526739,x,y+h,z,1.8,.6,1.8);put('l',0xffbc4e,x,y+h+.8,z,.8,1.5,.8)
 }})
 for(let i=0;i<505;i++){
 let x=148*rnd()-74,z=148*rnd()-74,y=floorAt(x,z),h=4+8*rnd()
 if(y<.6||Math.abs(x)<6&&z>-32||Math.abs(z-10)<4||Math.abs(z+28)<4||Math.max(Math.abs(x),Math.abs(z+18))<15||shrines.some(a=>distance(a,{x,z})<10))continue
 put('f',0x377740,x,y+.09,z,4,4,1,-pi/2)
 put('p',0x72442a,x,y+h*.5-.6,z,.52+h*.045,h+1,.5+h*.05)
 if(i%3){
 for(let j=0;j<9;j++){let a=j*2.4,b=h*.22;put('l',[0x12815b,0x2c984b,0x81b83c][j%3],x+b*sin(a),y+h+.35*sin(j),z+b*cos(a),b*1.35,.65,b*2.9,.15+j%3*.23,a)}
 }else for(let j=0;j<4;j++)put('r',[0x11634b,0x218046,0x439c41,0x77b83f][j],x+sin(j*3)*2,y+h+j,z+cos(j*3)*1.3,7,5,6)
 }
 for(let i=0;i<2600;i++){
 let x=rnd()*148-74,z=rnd()*148-74,y=floorAt(x,z)
 if(y<.22||Math.abs(x)<3&&z>-10||Math.abs(z-10)<2)continue
 if(i%11===0){put('r',0x65745c,x,y,z,1+rnd()*2,1.6,2.6);continue}
 let h=.4+rnd()*.9
 for(let j=-1;j<=1;j++)put('l',i%12===0?0xff6938:j===0?0xa9cc38:0x36893e,x+j*.24,y+h*.32,z,.38,h,.36,0,i,j*-.65)
 }
 for(const [k,list] of Object.entries(sets)){
 const batch=new T.InstancedMesh(geos[k[0]],k[1]==='1'?flat:unlit,list.length)
 list.forEach(([col,x,y,z,w,h,d,a,b,r],i)=>{tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(a,b,r,'YXZ');tmp.updateMatrix();batch.setMatrixAt(i,tmp.matrix);batch.setColorAt(i,new T.Color(col))});scene.add(batch)}
 function part(parent,g,color,x,y,z,w,h,d,basic=false){const m=new T.Mesh(geos[g],basic?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color,flatShading:true}));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m}
 const crystals=shrines.map((a,i)=>{
 let y=ground(a.x,a.z),group=new T.Group();group.position.set(a.x,y,a.z);scene.add(group)
 let crystal=part(group,'l',0xffca35,0,2.5,0,1.5,2.5,1.5,true)
 const beam=part(group,'p',0xffdb45,0,20,0,1,39,1,true);beam.material.transparent=true;beam.material.opacity=.47
 return {group,crystal}})
 function model(i){
 const root=new T.Group(),body=new T.Group();scene.add(root);root.add(body);body.position.y=1.1
 const bad=i>=3,coat=bad?0x6b2441:[0xffab1c,0x29c4c9,0x8f57dc][i],skin=bad?0x342336:[0xa9572c,0x713a20,0xc47448][i]
 part(body,'p',coat,0,.16,0,.76,.84,.59)
 part(body,'r',skin,0,.92,0,.72,.78,.72)
 part(body,'r',bad?0x451e35:i===2?0xffdab1:0x281c20,0,1.1,-.07,.87,.71,.86)
 if(i===0){part(body,'r',0x2f1c1a,0,1.35,-.31,.5,.55,.54);part(body,'r',0x29161a,0,1,-.53,.43,.79,.45)}
 part(body,'p',bad?0x301933:0xf63313,0,.6,0,.78,.22,.69)
 const scarf=part(body,'b',0xf43a13,-.28,.46,-.67,.23,.08,.95)
 part(body,'b',0x67361c,0,.15,-.34,.56,.66,.3)
 part(body,'l',0xffd343,0,.18,-.51,.31,.36,.08,true)
 let legs=[],arms=[]
 for(let j of [-1,1]){
 part(body,'b',bad?0xffc72e:0x171416,j*.145,.93,.309,.085,.088,.08,true)
 if(bad)part(body,'c',0xff8822,j*.29,1.43,0,.28,.66,.28).rotation.z=-j*.4
 let leg=new T.Group(),arm=new T.Group();body.add(leg,arm);leg.position.set(.18*j,-.16,0);arm.position.set(.43*j,.4,0)
 part(leg,'b',0x19393b,0,-.34,0,.28,.66,.31);part(leg,'b',0x492b21,0,-.76,.05,.32,.36,.44)
 part(arm,'p',coat,0,-.14,0,.32,.38,.33);part(arm,'p',skin,0,-.45,0,.23,.48,.23);part(arm,'r',0x432333,0,-.69,0,.3,.32,.29)
 if(j===1){part(arm,'b',0xffb43c,0,-.65,.28,.41,.1,.12);part(arm,'l',bad?0xff5b35:0xe6ffff,0,-.65,.94,.2,.17,1.54,true)}
 legs.push(leg);arms.push(arm)}
 const trail=new T.Mesh(new T.RingGeometry(1.18,2.45,28,1,0,1.96),new T.MeshBasicMaterial({color:bad?0xff5126:0x92ffff,side:T.DoubleSide,transparent:true,opacity:.72}))
 body.add(trail);trail.rotation.order='YXZ';trail.rotation.x=-pi/2;trail.position.y=.22
 const guard=part(body,'r',bad?0xff4514:0x65ffff,0,.3,.48,1.48,1.75,.47,true);guard.material.transparent=true;guard.material.opacity=.48
 const sparks=Array.from({length:8},(_,j)=>part(body,'l',j%2?0xffb42a:0xfffbbc,0,0,0,.09,.42,.1,true))
 const shadow=part(scene,'f',0x152724,0,0,0,1.7,1.2,1,true);shadow.rotation.x=-pi/2;shadow.material.transparent=true;shadow.material.opacity=.34
 return p=>{
 shadow.visible=root.visible=bad?p.hp>0:!arena||i===0
 if(!root.visible)return
 trail.visible=p.hit>0&&!p.wind;trail.rotation.y=1.1-p.hit*7;trail.rotation.z=p.combo===3?.3:-.25
 guard.visible=bad?p.wind>0:p.guard>0
 sparks.forEach((m,j)=>{m.visible=p.hurt>0;let a=j*2.4,r=1.7-p.hurt*4;m.position.set(cos(a)*r,.3+sin(a)*r,.6);m.rotation.z=a-1.57})
 let y=ground(p.x,p.z)
 shadow.position.set(p.x,y+.14,p.z);root.position.set(p.x,y+p.y,p.z);root.rotation.y=p.a;body.rotation.x=p.flip?2*pi*p.flip/.84:0
 let swing=sin(p.walk)*p.running
 body.position.y=1.1+Math.abs(swing)*.11+.024*sin(t*4);scarf.rotation.x=-.32+.2*sin(t*10)
 legs[0].rotation.x=swing*.8;legs[1].rotation.x=-swing*.8;arms[0].rotation.x=-swing*.65;arms[1].rotation.x=p.hit?-.95:swing*.65;arms[1].rotation.y=p.hit?sin(p.hit*12)*1.6:0;body.rotation.z=p.hurt?.4:0
 if(p.wind)arms[1].rotation.x=-2.35
 if(p.guard){arms[0].rotation.x=-1.25;arms[1].rotation.x=-1.4}
 if(p.hit&&!p.wind){arms[1].rotation.x=-.38;arms[1].rotation.y=p.hit*7-1.2;body.rotation.y=.5-p.hit*3}else body.rotation.y=0
 if(p.dodge>.36)body.rotation.x=(p.dodge-.36)*20
 }}
 const models=Array.from({length:12},(_,i)=>model(i))
 const ring=new T.Mesh(new T.TorusGeometry(1,.035,6,48),new T.MeshBasicMaterial({color:0xffe269}));ring.rotation.x=pi/2;scene.add(ring)
 function fit(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();gl.setPixelRatio(Math.min(1.45,devicePixelRatio,1550/innerWidth));gl.setSize(innerWidth,innerHeight,false)}
 fit();addEventListener('resize',fit)
 let frames=0,seconds=0
 renderWorld=dt=>{
 let p=team[heroIndex],local=multi&&!net,x=local?(p.x+team[1].x)/2:p.x,z=local?(p.z+team[1].z)/2:p.z
 let radius=local?9+distance(p,team[1])*.9:cam.aspect<1?9:6.9
 const y=ground(x,z)+1.5+p.y*.38
 cam.position.set(x-sin(yaw)*radius*cos(pitch),y+radius*sin(pitch),z+cos(yaw)*radius*cos(pitch))
 cam.position.y=Math.max(cam.position.y,ground(cam.position.x,cam.position.z)+1.3)
 cam.lookAt(x,y,z);dome.position.copy(cam.position)
 const target=nearest(p,6)
 if(target&&!local){
 let a=Math.atan2(target.z-p.z,target.x-p.x),cx=(p.x+target.x)*.5,cz=(p.z+target.z)*.5,d=cam.aspect<1?8:5.7
 cam.position.set(cx-sin(a)*d+impact*sin(t*144),Math.max(ground(cx,cz),ground(p.x,p.z))+2.65,cz+cos(a)*d)
 cam.lookAt(cx,ground(cx,cz)+1.2,cz)
 }
 models.forEach((fn,i)=>fn(i<3?team[i]||{hp:0,x:0,z:0,y:0,a:0,walk:0,running:0}:foes[i-3]||{hp:0}))
 crystals.forEach(({group,crystal},i)=>{group.visible=!gems[i];crystal.rotation.y=t*2;crystal.position.y=2.65+.26*sin(t*3)})
 ring.visible=skill>0;ring.scale.setScalar(.5+(.7-skill)*14);ring.position.set(p.x,ground(p.x,p.z)+.8,p.z)
 gl.render(scene,cam);frames++;seconds+=dt
 if(seconds>2){if(frames/seconds<34&&gl.getPixelRatio()>.68)gl.setPixelRatio(Math.max(.65,gl.getPixelRatio()*.8));frames=seconds=0}
 }
 worldReady=true;return true
}
