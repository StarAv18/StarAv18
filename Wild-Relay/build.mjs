import {readFileSync as read,writeFileSync as write,mkdirSync as mkdir,existsSync,copyFileSync} from 'node:fs'
mkdir('dist/server',{recursive:true})
if(existsSync('.openai/hosting.json')){
 mkdir('dist/.openai',{recursive:true})
 copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
}
const assets={}
for(let [f,type] of Object.entries({'index.html':'text/html; charset=utf-8','three.js':'text/javascript','world.js':'text/javascript','canvas.js':'text/javascript','Three-LICENSE.txt':'text/plain','game.js':'text/javascript','online.js':'text/javascript','cover.webp':'image/webp','heavy.ttf':'font/ttf','OFL.txt':'text/plain'})){
 assets[f]=[type,read('web/'+f).toString('base64')]
}
write('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+read('worker.mjs','utf8'))
