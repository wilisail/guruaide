import {cp,mkdir,readFile} from 'node:fs/promises';
await mkdir('vendor/relate',{recursive:true});
for(const file of ['relate.js','relate_bg.wasm','trap.js','snippets']) await cp(`node_modules/@relate/relate-wasm/${file}`,`vendor/relate/${file}`,{recursive:true});
const pkg=JSON.parse(await readFile('node_modules/@relate/relate-wasm/package.json','utf8'));
await cp('third-party/relate-LICENSE','vendor/relate/LICENSE');
console.log(`Relate browser engine ${pkg.version} prepared locally.`);
