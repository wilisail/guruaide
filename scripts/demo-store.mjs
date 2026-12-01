import {readFile,rm,mkdir} from 'node:fs/promises';
import {Database} from '@relate/relate';
import {CASE_ID,populateGraph,inspectGraph} from '../graph-core.js';
const catalog=JSON.parse(await readFile(new URL('../data/form-catalog.json',import.meta.url)));
const rules=JSON.parse(await readFile(new URL('../data/readiness-rules.json',import.meta.url)));
const sample=JSON.parse(await readFile(new URL('../examples/graph-case.synthetic.json',import.meta.url)));
const target=new URL('../examples/lembarguru-demo.rl',import.meta.url);
if(!process.argv.includes('--inspect')) {
  // This path is exclusively the generated synthetic fixture; no user database is touched.
  await mkdir(new URL('../examples/',import.meta.url),{recursive:true});
  await rm(target,{force:true});
}
const db=Database.open(target.pathname,process.argv.includes('--inspect')?{readOnly:true}:undefined);
const conn=db.connect();
const run=(q,p={})=>conn.query(q,p).rows;
if(!process.argv.includes('--inspect')) {
  const data=populateGraph(run,catalog,rules,sample);
  run('MATCH (c:Case {id:$id}) SET c.savedJson=$json',{id:CASE_ID,json:JSON.stringify(data)});
  db.checkpoint();
}
const snapshot=inspectGraph(run,catalog);
console.log(JSON.stringify({file:'examples/lembarguru-demo.rl',nodes:snapshot.nodes,edges:snapshot.edges,forms:snapshot.forms.map(f=>({form:f.id,missing:f.missing.map(c=>c.factKey)}))},null,2));
