import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recognitionText,useFixture,storageKey} from '../public/speech-state.js';
const result=(text,final)=>Object.assign([{transcript:text}],{isFinal:final});
test('recognition displays interim words but only commits final words',()=>{
 assert.deepEqual(recognitionText([result('எட்டாயிரம்',true),result('ரூபாய்',false)]),{final:'எட்டாயிரம்',interim:'ரூபாய்',visible:'எட்டாயிரம் ரூபாய்'});
});
test('revised result lists do not duplicate old recognition or samples',()=>{
 recognitionText([result('wrong draft',false)]);
 assert.deepEqual(recognitionText([result('my actual words',true)]),{final:'my actual words',interim:'',visible:'my actual words'});
 assert.equal(recognitionText([]).final,'');
});
test('fixture data is inaccessible to live or corrected input',()=>{
 const fixture={terms:{price:'8000'}};
 assert.equal(useFixture('live','DEMO fixture',fixture),false);
 assert.equal(useFixture('demo','live microphone',fixture),false);
 assert.equal(useFixture('demo','live microphone — listening',fixture),false);
 assert.equal(useFixture('demo','typed or corrected',fixture),false);
 assert.equal(useFixture('demo','DEMO fixture',fixture),true);
 assert.notEqual(storageKey('live'),storageKey('demo'));
});
