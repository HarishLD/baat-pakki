import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDraft,saveAccount,emptyTerms,setResolution,approve,confirmed,ready,comparison,restoreDraft,extract} from '../public/agreement.js';
const terms=()=>({...emptyTerms(),scope:'2 rooms',price:'8000',basis:'Total',materials:'Customer pays for paint',exclusions:'Paint excluded',duration:'3 days',start:'December 1',advance:'2000',balance:'On completion'});
const account=t=>({transcript:'My description',terms:t,consent:true,language:'ta-IN',source:'typed'});
function pair(){const d=createDraft();saveAccount(d,'worker',account(terms()));saveAccount(d,'customer',account(terms()));return d;}
test('one role never confirms both',()=>{const d=pair();approve(d,'worker',d.version);assert.equal(confirmed(d),false);approve(d,'customer',d.version);assert.equal(confirmed(d),true);});
test('term revision clears both approvals, stale approval rejected',()=>{const d=pair(),v=d.version;approve(d,'worker',v);approve(d,'customer',v);setResolution(d,'price','18000','18000');assert.deepEqual(d.approvals,{worker:null,customer:null});assert.throws(()=>approve(d,'worker',v));assert.equal(confirmed(d),false);});
test('two blank values do not count as matching agreement',()=>{const d=pair();d.accounts.worker.terms.start='';d.accounts.customer.terms.start='';assert.equal(ready(d),false);assert.throws(()=>approve(d,'worker',d.version));});
test('an unresolved dispute blocks approvals',()=>{const d=pair();setResolution(d,'price','8000','18000');assert.equal(ready(d),false);assert.throws(()=>approve(d,'worker',d.version));});
test('matching clarifications still require two full approvals',()=>{const d=pair();setResolution(d,'price','18000','18000');assert.equal(ready(d),true);assert.equal(confirmed(d),false);});
test('editing an account clears earlier resolutions and approvals',()=>{const d=pair();setResolution(d,'price','18000','18000');approve(d,'worker',d.version);saveAccount(d,'customer',account({...terms(),price:'9000'}));assert.deepEqual(d.resolutions,{});assert.equal(d.approvals.worker,null);assert.equal(ready(d),false);});
test('restore retains terms but clears role approvals',()=>{const d=pair();approve(d,'worker',d.version);approve(d,'customer',d.version);const restored=restoreDraft(JSON.stringify(d));assert.equal(confirmed(restored),false);assert.equal(ready(restored),true);});
test('Tamil staged transcript extracts only supported details',()=>{const t=extract('ரெண்டு ரூமுக்கு எட்டாயிரம் ரூபாய்; லேபர் மட்டும். பெயிண்ட் நீங்க வாங்கணும். மூணு நாள்ல முடிச்சிடுவேன். அட்வான்ஸ் இரண்டாயிரம்');assert.equal(t.price,'8000');assert.equal(t.advance,'2000');assert.equal(t.scope,'2 rooms');assert.equal(t.duration,'3 days');assert.equal(t.start,'');assert.equal(t.basis,'');});
test('18000 differs from 8000, both Tamil and English',()=>{assert.equal(extract('பதினெட்டாயிரம் ரூபாய்').price,'18000');assert.equal(extract('eight thousand rupees total').price,'8000');});
test('demo obeys same approval invariants',()=>{const d=pair();d.mode='demo';d.accounts.customer.terms.materials='Paint included';assert.equal(comparison(d).find(x=>x.key==='materials').type,'conflict');assert.throws(()=>approve(d,'worker',d.version));});
test('silence and invalid role cannot approve',()=>{const d=pair();assert.throws(()=>approve(d,'',d.version));assert.equal(confirmed(d),false);});

test('ambiguous money in one utterance is not guessed',()=>{
 assert.equal(extract('8000 or 18000 rupees total').price,'');
 assert.equal(extract('total 8000 rupees per day').basis,'');
});
