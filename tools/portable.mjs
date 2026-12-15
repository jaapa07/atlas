// Package a completed Vite build for file://, keeping audio independent.
import {readdirSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {basename,extname,join} from 'node:path';
const out='Atlas-Jogavel';
mkdirSync(out,{recursive:true});
const data={},sound={};
const mime={'.bin':'application/octet-stream','.gltf':'model/gltf+json','.png':'image/png','.webp':'image/webp','.json':'application/json','.ogg':'audio/ogg','.glb':'model/gltf-binary','.woff':'font/woff','.woff2':'font/woff2','.svg':'image/svg+xml'};
for(const path of readdirSync('dist',{recursive:true})){
  const ext=extname(path);
  if(!mime[ext])continue;
  const map=ext==='.ogg'?sound:data;
  if(basename(path) in map)throw Error('Nome duplicado '+path);
  map[basename(path)]='data:'+mime[ext]+';base64,'+readFileSync(join('dist',path)).toString('base64');
}
let html=readFileSync('dist/index.html','utf8').replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>/g,'');
html=html.replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/,(_,path)=>{
  const css=readFileSync(join('dist',path),'utf8').replace(/url\(\.\/([^)]+)\)/g,(_,key)=>'url('+data[key]+')');
  return '<style>'+css+'</style>';
});
html=html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/,(_,path)=>{
  const js=readFileSync(join('dist',path),'utf8').replaceAll('</script','<\\/script');
  return '<script src="dados.js"></script><script src="audio.js"></script><script type="module">\n'+js+'\n</script>';
});
html=html.replace('<body>','<body><script>if(!globalThis.__atlasFiles || !globalThis.__som){alert("Extraia as duas partes na mesma pasta. JOGAR.html, dados.js e audio.js precisam ficar juntos.")}</script>');
writeFileSync(join(out,'dados.js'),'globalThis.__atlasFiles='+JSON.stringify(data)+';');
writeFileSync(join(out,'audio.js'),'Object.assign(globalThis.__atlasFiles,'+JSON.stringify(sound)+');globalThis.__som=true;');
writeFileSync(join(out,'JOGAR.html'),html);
console.log(Object.keys(data).length,'recursos e',Object.keys(sound).length,'áudios');
