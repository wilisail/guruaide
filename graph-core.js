// The same parameterised Cypher and model run in native Relate and browser WASM.
export const CASE_ID = 'case:current';
export const queries = {
  readiness: `MATCH (form:FormTemplate)-[:DEPENDS_ON*0..3]->(needed:FormTemplate)
MATCH (needed)-[:REQUIRES]->(rule:Requirement)-[:CHECKS]->(fact:Fact)
RETURN DISTINCT form.id AS form, needed.id AS origin, rule.id AS rule,
fact.key AS factKey, fact.present AS fulfilled, rule.source AS source
ORDER BY form, origin, rule LIMIT 500`,
  fields: `MATCH (form:FormTemplate)-[:HAS_FIELD]->(field:Field)-[:USES_FACT]->(fact:Fact)
RETURN form.id AS form, field.id AS fieldId, field.position AS position,
field.labelId AS labelId, field.labelEn AS labelEn, field.originForm AS originForm,
fact.key AS factKey, fact.value AS value, fact.present AS present
ORDER BY form, position LIMIT 200`,
  counts: 'MATCH (n) RETURN count(n) AS nodes',
  edges: 'MATCH ()-[r]->() RETURN count(r) AS edges',
  saved: 'MATCH (c:Case {id:$id}) RETURN c.savedJson AS savedJson LIMIT 1',
  dependency: 'MATCH (f:FormTemplate)-[:DEPENDS_ON]->(up:FormTemplate) RETURN f.id AS form, up.id AS upstream ORDER BY form LIMIT 10'
};

export function normaliseCase(catalog, input = {}) {
  const value = {};
  for (const fact of catalog.facts) {
    value[fact.key] = fact.type === 'checkbox' ? input[fact.key] === true :
      (typeof input[fact.key] === 'string' ? input[fact.key].trim().slice(0, 5000) : '');
  }
  value.synthetic = input.synthetic === true;
  return value;
}

export function populateGraph(run, catalog, rules, rawCase) {
  const data = normaliseCase(catalog, rawCase);
  run('MERGE (c:Case {id:$id}) SET c.period=$period, c.schemaVersion=$version',
    {id:CASE_ID, period:data.period, version:catalog.schemaVersion});
  run('MERGE (t:Teacher {id:$id}) SET t.name=$name', {id:'teacher:current',name:data.teacher});
  run('MERGE (s:School {id:$id}) SET s.name=$name', {id:'school:current',name:data.school});
  run('MERGE (a:TeachingAssignment {id:$id}) SET a.className=$className, a.subject=$subject, a.period=$period',
    {id:'assignment:current',className:data.className,subject:data.subject,period:data.period});
  run('MATCH (t:Teacher), (s:School), (a:TeachingAssignment), (c:Case) MERGE (t)-[:WORKS_AT]->(s) MERGE (t)-[:TEACHES]->(a) MERGE (a)-[:CONTEXT_FOR]->(c)');
  for (const fact of catalog.facts) {
    const val=data[fact.key];
    run('MERGE (f:Fact {id:$id}) SET f.key=$key, f.value=$value, f.present=$present, f.labelId=$labelId, f.labelEn=$labelEn',
      {id:`fact:${fact.key}`, key:fact.key, value:String(val), present:fact.type==='checkbox'?val===true:val.length>0, labelId:fact.id,labelEn:fact.en});
    run('MATCH (c:Case {id:$case}), (f:Fact {id:$fact}) MERGE (c)-[:HAS_FACT]->(f)',{case:CASE_ID,fact:`fact:${fact.key}`});
  }
  for (const source of catalog.sources) {
    run('MERGE (s:Source {id:$id}) SET s.title=$title, s.url=$url, s.date=$date, s.checkedAt=$checked',
      {id:source.id,title:source.title,url:source.url,date:source.date,checked:source.checkedAt});
  }
  for (const form of catalog.forms) {
    run('MERGE (f:FormTemplate {id:$id}) SET f.titleId=$titleId, f.titleEn=$titleEn, f.page=$page, f.role=$role',
      {id:form.id,titleId:form.idTitle,titleEn:form.enTitle,page:form.page,role:form.role});
    run('MATCH (f:FormTemplate {id:$form}), (s:Source {id:$source}) MERGE (f)-[:SOURCED_FROM]->(s)',{form:form.id,source:form.source});
    for (let position=0;position<form.fields.length;position++) {
      const key=form.fields[position], fact=catalog.facts.find(x=>x.key===key);
      run('MERGE (field:Field {id:$id}) SET field.position=$position, field.labelId=$labelId, field.labelEn=$labelEn, field.originForm=$origin',
        {id:`${form.id}:${key}`,position,labelId:fact.id,labelEn:fact.en,origin:form.carryFrom?.[key]??'CASE'});
      run('MATCH (form:FormTemplate {id:$form}), (field:Field {id:$field}), (fact:Fact {id:$fact}) MERGE (form)-[:HAS_FIELD]->(field) MERGE (field)-[:USES_FACT]->(fact)',
        {form:form.id,field:`${form.id}:${key}`,fact:`fact:${key}`});
    }
  }
  for (const form of catalog.forms) {
    for (const id of form.dependsOn) run('MATCH (f:FormTemplate {id:$form}), (up:FormTemplate {id:$upstream}) MERGE (f)-[:DEPENDS_ON]->(up)',{form:form.id,upstream:id});
    for (const [key,origin] of Object.entries(form.carryFrom??{})) run('MATCH (a:Field {id:$a}), (b:Field {id:$b}) MERGE (a)-[:CARRIED_FROM]->(b)',{a:`${form.id}:${key}`,b:`${origin}:${key}`});
  }
  for (const rule of rules.rules) {
    run('MERGE (r:Requirement {id:$id}) SET r.kind=$kind, r.source=$source, r.version=$version',{id:rule.id,kind:rule.kind,source:rule.source,version:rules.version});
    run('MATCH (r:Requirement {id:$rule}), (fact:Fact {id:$fact}), (s:Source {id:$source}) MERGE (r)-[:CHECKS]->(fact) MERGE (r)-[:SOURCED_FROM]->(s)',{rule:rule.id,fact:`fact:${rule.fact}`,source:rule.source});
    for (const form of rule.forms) run('MATCH (f:FormTemplate {id:$form}), (r:Requirement {id:$rule}) MERGE (f)-[:REQUIRES]->(r)',{form,rule:rule.id});
  }
  return data;
}

export function inspectGraph(run, catalog) {
  const checks=run(queries.readiness);
  const fields=run(queries.fields);
  const forms=catalog.forms.map(form=>{
    const unique=new Map();
    for (const check of checks.filter(c=>c.form===form.id)) {
      const previous=unique.get(check.factKey);
      if (!previous || check.origin===form.id) unique.set(check.factKey,check);
    }
    const all=[...unique.values()];
    return {...form, checks:all, missing:all.filter(c=>!c.fulfilled), fields:fields.filter(f=>f.form===form.id)};
  });
  return {forms,fields,checks,nodes:run(queries.counts)[0].nodes,edges:run(queries.edges)[0].edges,dependencies:run(queries.dependency)};
}

export function portableExport(catalog, rules, data) {
  return {format:'lembarguru-graph/v1',exportedAt:new Date().toISOString(),engine:'Relate 1.4.0',catalog,rules,case:normaliseCase(catalog,data)};
}
