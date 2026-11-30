import {test} from 'node:test';
import assert from 'node:assert/strict';
import {extract,fieldValue,spokenSummary,validField} from '../public/agreement.js';
import {copyFor,detailQuestion,clarificationQuestion,hindiSample} from '../public/languages.js';
test('Hindi painting account extracts price, scope, materials, duration and advance',()=>{
 const t=extract('दो कमरों के लिए कुल आठ हजार रुपये। सिर्फ़ मज़दूरी। पेंट आप लाओगे। तीन दिन में पूरा। एडवांस दो हजार।');
 assert.equal(t.scope,'2 rooms');assert.equal(t.price,'8000');assert.equal(t.basis,'Total');assert.equal(t.materials,'Customer pays for paint');assert.equal(t.duration,'3 days');assert.equal(t.advance,'2000');assert.equal(t.start,'');
});
test('Hinglish words and mixed English are recognised conservatively',()=>{
 const t=extract('do kamre total aath hazaar rupees. sirf labour, paint aap laoge. teen din. advance do hazaar.');
 assert.equal(t.scope,'2 rooms');assert.equal(t.price,'8000');assert.equal(t.advance,'2000');assert.equal(t.duration,'3 days');assert.equal(t.materials,'Customer pays for paint');
});
test('Hindi numerals, amounts, units and unknown values',()=>{
 assert.equal(fieldValue('price','अठारह हजार रुपये'),'18000');assert.equal(fieldValue('price','८००० रुपये'),'8000');assert.equal(fieldValue('basis','प्रतिदिन'),'Per day');assert.equal(validField('scope','पता नहीं'),false);
 assert.equal(extract('आठ हजार या अठारह हजार रुपये').price,'');
});
test('Hindi negated inclusion cannot be read as included',()=>{
 assert.equal(extract('कुल आठ हजार रुपये। पेंट शामिल है।').materials,'Paint included in price');
 const excluded=extract('कुल आठ हजार रुपये। पेंट शामिल नहीं है।');assert.equal(excluded.exclusions,'Paint cost excluded');assert.equal(excluded.materials,'');
});
test('Hindi readback and questions are actually Hindi',()=>{
 const s=spokenSummary({price:'8000',basis:'Total',materials:'Customer pays for paint',scope:'2 rooms'},'hi-IN');
 assert.match(s,/कीमत: 8000 रुपये/);assert.match(s,/कुल रकम, प्रतिदिन नहीं/);assert.match(s,/पेंट ग्राहक खरीदेगा/);
 assert.match(copyFor('hi-IN').intro,/अलग-अलग/);assert.match(detailQuestion(['price','Price','தொகை'],'hi-IN'),/कीमत/);
 assert.match(clarificationQuestion(['price','Price','தொகை'],'8000','18000','hi-IN'),/ग्राहक/);
 assert.match(hindiSample({scope:'2 rooms',price:'8000',materials:'Customer pays for paint',duration:'3 days',advance:'2000'}),/एडवांस 2000/);
});
