import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import init,{RelateDb} from '@relate/relate-wasm';
import {populateGraph,inspectGraph,normaliseCase} from '../graph-core.js';
const catalog=JSON.parse(await readFile(new URL('../data/form-catalog.json',import.meta.url)));
const rules=JSON.parse(await readFile(new URL('../data/readiness-rules.json',import.meta.url)));
const sample=JSON.parse(await readFile(new URL('../examples/graph-case.synthetic.json',import.meta.url)));
await init({module_or_path:await readFile(new URL('../node_modules/@relate/relate-wasm/relate_bg.wasm',import.meta.url))});
const fixture=()=>{
  const db=new RelateDb();
  const run=(q,p={})=>{const r=JSON.parse(db.execute(q,JSON.stringify(p)));if(r.error)throw new Error(r.error);return r.rows;};
  return {db,run};
};
test('real Relate traverses C -> timing and D -> C -> timing; completing timing unblocks only the relevant checks',()=>{
  const {db,run}=fixture();
  try {
    populateGraph(run,catalog,rules,sample);
    const first=inspectGraph(run,catalog);
    assert.deepEqual(first.forms.find(f=>f.id==='C').missing.map(m=>m.factKey),['followupWhen']);
    assert.equal(first.forms.find(f=>f.id==='D').missing.find(m=>m.factKey==='followupWhen').origin,'C');
    populateGraph(run,catalog,rules,{...sample,followupWhen:'2026-12-03'});
    const next=inspectGraph(run,catalog);
    assert.equal(next.forms.find(f=>f.id==='C').missing.length,0);
    assert.ok(next.forms.find(f=>f.id==='D').missing.some(m=>m.factKey==='followupDone'));
    assert.equal(next.nodes,first.nodes);assert.equal(next.edges,first.edges);
  } finally {db.free();}
});
test('one source fact is reused in C and D, including quoted input, without executing it as Cypher',()=>{
  const {db,run}=fixture();
  try {
    const value="December '26; MATCH (n) DETACH DELETE n";
    populateGraph(run,catalog,rules,{...sample,followupWhen:value});
    const result=inspectGraph(run,catalog);
    assert.equal(result.fields.find(f=>f.form==='C'&&f.factKey==='followupWhen').value,value);
    const carried=result.fields.find(f=>f.form==='D'&&f.factKey==='followupWhen');
    assert.equal(carried.value,value);assert.equal(carried.originForm,'C');
    assert.equal(result.nodes,98);
  } finally {db.free();}
});
test('all checks have traceable sources; false confirmation remains missing and unknown input keys are ignored',()=>{
  const {db,run}=fixture();
  try {
    populateGraph(run,catalog,rules,{...sample,observationDone:false});
    const result=inspectGraph(run,catalog);
    assert.ok(result.forms.find(f=>f.id==='C').missing.some(m=>m.factKey==='observationDone'));
    assert.ok(result.checks.every(c=>catalog.sources.some(s=>s.id===c.source)));
    assert.equal(normaliseCase(catalog,{teacher:' A ',untrusted:'x'}).teacher,'A');
    assert.equal(normaliseCase(catalog,{untrusted:'x'}).untrusted,undefined);
  } finally {db.free();}
});
test('native Relate creates an inspectable .rl graph that reopens in a fresh process',()=>{
  const create=spawnSync(process.execPath,['scripts/demo-store.mjs'],{encoding:'utf8'});
  assert.equal(create.status,0,create.stderr);
  const reopen=spawnSync(process.execPath,['scripts/demo-store.mjs','--inspect'],{encoding:'utf8'});
  assert.equal(reopen.status,0,reopen.stderr);
  const actual=JSON.parse(reopen.stdout);
  assert.equal(actual.nodes,98);assert.equal(actual.edges,198);
  assert.deepEqual(actual.forms.find(f=>f.form==='C').missing,['followupWhen']);
});
