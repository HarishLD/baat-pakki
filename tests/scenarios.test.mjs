import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDraft,saveAccount,comparison,setResolution,approve,confirmed,ready,startAddition,sharedTerms,fieldValue,validField} from '../public/agreement.js';
import {sampleAccount} from '../public/scenarios.js';
function capture(draft,scenario,role,extra=false){saveAccount(draft,role,{...sampleAccount(scenario,role,extra),consent:true,source:'DEMO fixture',language:'ta-IN'});}
function scenario(name){const d=createDraft('demo');capture(d,name,'worker');capture(d,name,'customer');return d;}
function both(d){approve(d,'worker',d.version);assert.equal(confirmed(d),false);approve(d,'customer',d.version);assert.equal(confirmed(d),true);}
test('paint scenario resolves only after both material and exclusion responses',()=>{
 const d=scenario('paint');assert.equal(ready(d),false);
 setResolution(d,'materials','Customer pays for paint','Customer pays for paint');assert.equal(ready(d),false);
 setResolution(d,'exclusions','Paint cost excluded','Paint cost excluded');both(d);
});
test('amount scenario preserves differing quotes and payment terms',()=>{
 const d=scenario('amount');assert.equal(comparison(d).find(r=>r.key==='price').type,'conflict');
 setResolution(d,'price','எட்டாயிரம் ரூபாய்','8000');assert.equal(ready(d),false);
 setResolution(d,'balance','6000 on completion','6000 on completion');both(d);
});
test('correction scenario keeps original utterance and corrected field',()=>{
 const d=createDraft('demo'),a=sampleAccount('correction','worker');
 a.terms.price=fieldValue('price','எட்டாயிரம் ரூபாய்');
 saveAccount(d,'worker',{...a,consent:true,fieldCorrections:[{field:'price',words:'எட்டாயிரம் ரூபாய்',value:'8000'}]});
 capture(d,'correction','customer');assert.match(d.accounts.worker.transcript,/பதினெட்டாயிரம்/);both(d);
});
test('dispute scenario cannot be forced through by two approval attempts',()=>{
 const d=scenario('dispute');setResolution(d,'materials','Customer pays for paint','Paint included in price');
 for(const role of ['worker','customer'])assert.throws(()=>approve(d,role,d.version));
 assert.equal(confirmed(d),false);
});
test('balcony addition has independent terms and approvals, original immutable',()=>{
 const d=scenario('balcony');assert.throws(()=>startAddition(d));both(d);
 const original=JSON.stringify(d),addition=startAddition(d);
 assert.equal(confirmed(addition),false);assert.equal(JSON.stringify(addition.original),original);
 capture(addition,'balcony','worker',true);capture(addition,'balcony','customer',true);both(addition);
 assert.equal(sharedTerms(addition).price,'2000');assert.equal(sharedTerms(addition.original).price,'8000');
 setResolution(addition,'price','3000','3000');assert.equal(confirmed(addition),false);
 assert.equal(JSON.stringify(addition.original),original);assert.equal(JSON.stringify(d),original);
});
test('unknown or invalid amounts cannot be treated as agreed',()=>{
 for(const value of ['Unknown','free maybe','-1','8000 or 18000','Infinity'])assert.equal(validField('price',value),false);
 assert.equal(fieldValue('advance','zero'),'0');assert.equal(validField('advance','0'),true);
});
