import {DatabaseSync} from 'node:sqlite'
import {rooms} from './worker.mjs'
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const db=new DatabaseSync(':memory:')
db.exec(read('drizzle/0001_rooms.sql','utf8'))
const d1={prepare:q=>({bind:(...args)=>({first:()=>db.prepare(q).get(...args),run:()=>db.prepare(q).run(...args)})})}
const post=(op,key,data)=>rooms(new Request('https://test/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:'A234567',key:key.repeat(32),op,data})}),d1)
for(let [op,key,status] of [['join','B',409],['create','A',200],['create','C',409],['join','B',200],['join','C',409],['offer','A',200],['answer','B',200],['h','C',404],['g','A',404],['h','A',200],['g','B',200]])assert.equal((await post(op,key,{test:true})).status,status)
assert.equal(JSON.parse((await (await post('g','B',{})).json()).packet).test,true)
await post('leave','C');assert.equal((await post('signal','A')).status,200)
await post('leave','B');assert.equal((await post('signal','A')).status,404)
console.log('Room ownership, capacity, messages and departure passed')
function client(host){
 const fake=new Proxy({classList:{remove(){},toggle(){}},style:{},getContext:()=>fake},{get:(o,k)=>o[k]??(()=>{})})
 const nodes=new Map();const ctx=vm.createContext({initWorld:()=>true,document:{createElement:()=>fake,querySelector:key=>{if(!nodes.has(key))nodes.set(key,Object.create(fake));return nodes.get(key)}},innerWidth:1280,innerHeight:720,Image:class{},devicePixelRatio:1,requestAnimationFrame(){},matchMedia:()=>({matches:false}),addEventListener(){},performance,clearInterval})
 const run=s=>vm.runInContext(s,ctx)
 run(read('web/game.js','utf8')+'\n'+read('web/online.js','utf8'))
 run('net={host:'+host+',round:0,connected:true,seq:0,seen:0,ack:0,queue:[]}')
 return run
}
const h=client(true),g=client(false)
const send=(a,b)=>{const s=JSON.stringify(a('packet(net)'));assert(s.length<13000);b('receive(net,'+s+',true)')}
h('play(true)');assert(h('overlay.hidden && !hud.hidden && !can.hidden'));send(h,g)
g('keys.w=1;update(.05)');send(g,h);h('update(.05)');assert(h('team[1].z')<37)
g("action('jump')");send(g,h);h('update(.05)');assert(h('team[1].y')>0)
g('pause()');send(g,h);send(h,g);assert.equal(g('mode'),'pause')
h('resume()');send(h,g);g('keys={};update(.01)');send(g,h)
for(const i of [1,0,2,3]){
 for(let frame=0;frame<700;frame++){
  h(`{let p=team[0],target=[...shrines,altar][${i}];yaw=Math.atan2(target.x-p.x,p.z-target.z);keys={w:distance(target,p)>1?1:0,shift:1};if(distance(target,p)<3){action('blast');action('strike')}update(.035)}`)
  if(frame%4===0){send(h,g);send(g,h)}
  if(h('mode')==='end'||h('gems['+i+']'))break
 }
 send(h,g);assert.equal(g('total'),h('total'));console.log('Objective',i,h('total'))
}
assert.equal(h('won'),true);assert.equal(g('won'),true)
h("receive(net,{seq:1,keys:[[999,'strike']],round:net.round},true)");assert(h('net.ack')<999)
console.log('Shared victory and stale packet handling passed')
const duel=client(true)
duel('net=null;play(false,true);foes[0].z=34;action("strike")')
assert.equal(duel('foes[0].hp'),22)
duel('update(.1);update(.1)')
assert.equal(duel('foes[0].hp'),21)
duel('foes[0].wind=.04;team[0].hit=0;action("guard");update(.06)')
assert.equal(duel('life'),5)
duel('team[0].guard=0;foes[0].wind=.04;action("dodge");update(.06)')
assert.equal(duel('life'),5)
duel('for(let i=0;i<600&&mode==="run";i++){if(i%6===0)action("strike");if(i%60===0)action("blast");update(.05)}')
assert.equal(duel('won'),true)
console.log('Duel timing, guard, dodge and victory passed')
