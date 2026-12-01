import init, { RelateDb } from './vendor/relate/relate.js';
import { CASE_ID, populateGraph, inspectGraph, normaliseCase, queries } from './graph-core.js';

let db, catalog, rules, current, storageSupported=false;
const runWith=(database)=>(statement,params={})=>{
  const result=JSON.parse(database.execute(statement,JSON.stringify(params)));
  if(result.error) throw new Error(result.error);
  return result.rows;
};
const ready=(async()=>{
  await init();
  [catalog,rules]=await Promise.all(['/data/form-catalog.json','/data/readiness-rules.json'].map(async url=>{
    const response=await fetch(url);if(!response.ok)throw new Error(`Cannot load ${url}`);return response.json();
  }));
  current=normaliseCase(catalog,{});
  let saved=false;
  try {
    const persistent=await RelateDb.open('opfs://lembarguru-v1');
    try {
      storageSupported=true;
      const rows=runWith(persistent)(queries.saved,{id:CASE_ID});
      if(rows[0]?.savedJson) {current=normaliseCase(catalog,JSON.parse(rows[0].savedJson));saved=true;}
    } finally {persistent.free();}
  } catch {storageSupported=false;}
  db=new RelateDb();
  populateGraph(runWith(db),catalog,rules,current);
  return {saved};
})();

self.onmessage=async({data:message})=>{
  try {
    const initial=await ready;
    if(message.action==='init') self.postMessage({id:message.id,result:{...inspectGraph(runWith(db),catalog),data:current,storageSupported,restored:initial.saved}});
    else if(message.action==='analyse') {
      current=populateGraph(runWith(db),catalog,rules,message.data);
      self.postMessage({id:message.id,result:{...inspectGraph(runWith(db),catalog),data:current,storageSupported}});
    } else if(message.action==='save') {
      const persistent=await RelateDb.open('opfs://lembarguru-v1');
      try {
        current=populateGraph(runWith(persistent),catalog,rules,message.data);
        runWith(persistent)('MATCH (c:Case {id:$id}) SET c.savedJson=$json',{id:CASE_ID,json:JSON.stringify(current)});
        storageSupported=true;
      } finally {persistent.free();}
      self.postMessage({id:message.id,result:{saved:true}});
    } else if(message.action==='clear') {
      try {const persistent=await RelateDb.open('opfs://lembarguru-v1');persistent.reset();persistent.free();} catch(error) {if(storageSupported)throw error;}
      current=normaliseCase(catalog,{});populateGraph(runWith(db),catalog,rules,current);
      self.postMessage({id:message.id,result:{cleared:true}});
    } else throw new Error('Unknown graph action');
  } catch(error) {self.postMessage({id:message.id,error:error.message||String(error)});}
};
