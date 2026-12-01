import {test} from 'node:test';
import assert from 'node:assert/strict';
import {diagnoseAllowance} from '../logic.js';
import {englishAllowance} from '../allowance-en.js';
test('English allowance journeys translate every displayed diagnosis message without changing route decisions',()=>{
  const cases=[{}, {route:'TPG_ASN',validation:'INVALID'}, {route:'NON_ASN_TPG',issue:'identity'}, {issue:'certificate'}, {issue:'account',account:'DORMANT',route:'NON_ASN_TPG'}, {issue:'account',route:'TPG_ASN'}, {issue:'amount',route:'NON_ASN_TPG',received:'YES'}, {route:'NON_ASN_TPG',sktp:'ISSUED',received:'NO',sp2d:'ISSUED'}, {route:'TPG_ASN',sktp:'ISSUED',received:'NO'}, {route:'NON_ASN_TPG',sktp:'ISSUED',received:'YES'}, {sktp:'NOT_ISSUED',sp2d:'ISSUED'}, {route:'TPG_ASN',validation:'VALID',sktp:'NOT_ISSUED'}];
  for(const input of cases){
    const original=diagnoseAllowance(input),en=englishAllowance(original);
    assert.deepEqual(en.sources,original.sources);
    assert.equal(en.contradiction,original.contradiction);
    const oldMessages=[original.title,original.recipient,...original.missing,...original.tasks];
    const newMessages=[en.title,en.recipient,...en.missing,...en.tasks];
    assert.equal(oldMessages.length,newMessages.length);
    for(let i=0;i<oldMessages.length;i++)assert.notEqual(newMessages[i],oldMessages[i],`Untranslated: ${oldMessages[i]}`);
  }
});
