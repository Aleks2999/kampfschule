import {build} from 'esbuild';import fs from 'fs';
const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',write:false,target:'es2020',legalComments:'none'});
const b=f=>fs.readFileSync('node_modules/@fontsource/'+f).toString('base64');
const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
let h=fs.readFileSync('src/page.html','utf8');
h=h.replace('%%BANGERS%%',()=>b('bangers/files/bangers-latin-400-normal.woff2')).replace('%%BALOO%%',()=>b('baloo-2/files/baloo-2-latin-700-normal.woff2')).replace('%%JS%%',()=>js);
fs.writeFileSync('index.html',h);fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/index.html',h);console.log('index.html',(h.length/1024|0)+' KB');
