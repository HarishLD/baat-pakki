import {fieldLabel} from './languages.js';
export const FIELDS = [
 ['scope','Work included','செய்ய வேண்டிய வேலை'],
 ['price','Price (₹)','தொகை (₹)'],
 ['basis','Total / per day / per item','மொத்தமா / நாளுக்கா'],
 ['materials','Materials and who pays','பொருட்கள் செலவு யாருக்கு'],
 ['exclusions','Work or costs excluded','சேராத வேலை / செலவு'],
 ['duration','Duration','வேலைக்கான காலம்'],
 ['start','Start date','தொடங்கும் தேதி'],
 ['advance','Advance (₹)','முன்பணம் (₹)'],
 ['balance','Remaining payment terms','மீதித் தொகை எப்போது']
];
export const ROLES = ['worker','customer'];
export const emptyTerms = () => Object.fromEntries(FIELDS.map(([key]) => [key,'']));
const normal = value => String(value ?? '').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
const specified = value => !!normal(value) && !['not specified','unknown','?','தெரியவில்லை','पता नहीं','निर्दिष्ट नहीं','nahi pata'].includes(normal(value));
export function createDraft(mode='live') {
 return {schema:2,id:globalThis.crypto.randomUUID(),mode,version:1,stage:'worker',accounts:{worker:null,customer:null},resolutions:{},approvals:{worker:null,customer:null},history:[],original:null,createdAt:new Date().toISOString()};
}
function invalidate(draft) {
 draft.history.push({version:draft.version,approvals:structuredClone(draft.approvals),terms:sharedTerms(draft)});
 draft.version++;
 draft.approvals={worker:null,customer:null};
}
export function saveAccount(draft,role,account) {
 if(!ROLES.includes(role)) throw Error('Invalid role');
 if(!account.transcript.trim()) throw Error('Please give your account of the job first.');
 if(!account.consent) throw Error('Please agree to processing this account.');
 invalidate(draft);
 draft.accounts[role]=structuredClone(account);
 draft.resolutions={};
 draft.stage=ROLES.every(r=>draft.accounts[r])?'compare':role==='worker'?'handoff':'worker';
}
export function normalizeNumber(text) {
 let s=normal(text).replace(/[₹,]/g,'').replace(/[०-९]/g,d=>String('०१२३४५६७८९'.indexOf(d)));
 const hindi=[['अठारह हज़ार','18000'],['अठारह हजार','18000'],['आठ हज़ार','8000'],['आठ हजार','8000'],['दो हज़ार','2000'],['दो हजार','2000'],['तीन हजार','3000'],['पांच हजार','5000'],['पाँच हजार','5000'],['छह हजार','6000'],['दस हजार','10000']];
 for(const [word,value] of hindi)s=s.replaceAll(word,value);
 const roman=[['atharah hazaar','18000'],['atharah hajar','18000'],['atharah hazar','18000'],['aath hazaar','8000'],['aath hazar','8000'],['aath hajar','8000'],['do hazaar','2000'],['do hazar','2000'],['teen hazaar','3000'],['paanch hazaar','5000']];
 for(const [word,value] of roman)s=s.replace(new RegExp('\\b'+word+'\\b','g'),value);
 for(const [word,value] of [['दो','2'],['तीन','3'],['एक','1'],['चार','4'],['पाँच','5'],['पांच','5'],['शून्य','0']])s=s.replace(new RegExp(word+'(?=\\s|$)','g'),value);
 for(const [word,value] of [['do','2'],['teen','3'],['ek','1'],['chaar','4'],['paanch','5']])s=s.replace(new RegExp('\\b'+word+'\\b','g'),value);
 const words=[['பதினெட்டாயிரம்','18000'],['எட்டாயிரம்','8000'],['இரண்டாயிரம்','2000'],['ரெண்டாயிரம்','2000'],['மூவாயிரம்','3000'],['ஐந்தாயிரம்','5000'],['ஆறாயிரம்','6000'],['பத்தாயிரம்','10000'],['eighteen thousand','18000'],['eight thousand','8000'],['two thousand','2000'],['three thousand','3000'],['five thousand','5000'],['six thousand','6000'],['ten thousand','10000'],['ரெண்டு','2'],['இரண்டு','2'],['மூணு','3'],['மூன்று','3'],['two','2'],['three','3'],['zero','0'],['பூஜ்ஜியம்','0']];
 for(const [word,value] of words) s=s.replaceAll(word,value);
 return s;
}
export function fieldValue(key,text) {
 const value=normal(text);
 if(['price','advance'].includes(key)) {
  const n=normalizeNumber(text).replace(/(?:rupees|rupees?|rupaye|rupay|रुपये|रुपए|रुपया|rs\.?|ரூபாய்|ரூபா)/g,'').trim();
  return /^\d+(?:\.\d{1,2})?$/.test(n)?String(Number(n)):text.trim();
 }
 if(key==='basis') {
  if(/^(total|कुल|कुल रकम|कुल राशि|kul|மொத்தம்|மொத்த|மொத்தமாக)$/.test(value))return 'Total';
  if(/^(per day|प्रतिदिन|रोज़|रोज|हर दिन|prati din|roz|நாளுக்கு|ஒரு நாளுக்கு)$/.test(value))return 'Per day';
  if(/^(per item|ஒன்றுக்கு)$/.test(value))return 'Per item';
 }
 if(key==='materials') {
  if(/^(customer pays for paint|पेंट ग्राहक खरीदेगा|पेंट आप लाओगे|paint aap laoge|பெயிண்ட் நீங்க வாங்கணும்|பெயிண்ட் கஸ்டமர் வாங்கணும்)$/.test(value))return 'Customer pays for paint';
  if(/^(paint included in price|पेंट शामिल है|पेंट शामिल|paint included hai|பெயிண்ட் சேர்த்து|பெயிண்ட் உட்பட)$/.test(value))return 'Paint included in price';
 }
 return text.trim();
}
export function validField(key,value) {
 if(!specified(value))return false;
 if(['price','advance'].includes(key))return /^\d+(?:\.\d{1,2})?$/.test(String(value)) && Number.isFinite(Number(value)) && Number(value)>=0;
 return true;
}
export function comparison(draft) {
 return FIELDS.map(([key,label,ta])=>{
  const a=draft.accounts.worker?.terms[key]??'',b=draft.accounts.customer?.terms[key]??'';
  const resolution=draft.resolutions[key];
  if(resolution) {
   const ra=fieldValue(key,resolution.worker), rb=fieldValue(key,resolution.customer);
   return {key,label,ta,a,b,value:ra,type:validField(key,ra)&&validField(key,rb)&&normal(ra)===normal(rb)?'resolved':'unresolved',responses:resolution};
  }
  return {key,label,ta,a,b,value:a,type:!validField(key,a)||!validField(key,b)?'missing':normal(a)===normal(b)?'match':'conflict'};
 });
}
export function sharedTerms(draft) {return Object.fromEntries(comparison(draft).map(r=>[r.key,['match','resolved'].includes(r.type)?r.value:'']));}
export function ready(draft) {return ROLES.every(r=>draft.accounts[r])&&comparison(draft).every(r=>['match','resolved'].includes(r.type));}
export function setResolution(draft,key,worker,customer) {
 if(!FIELDS.some(([k])=>k===key))throw Error('Invalid term');
 invalidate(draft);
 draft.resolutions[key]={worker:worker.trim(),customer:customer.trim()};
 draft.stage='compare';
}
export function approve(draft,role,version) {
 if(!ROLES.includes(role))throw Error('Invalid role');
 if(version!==draft.version)throw Error('Terms changed. Review the current version again.');
 if(!ready(draft))throw Error('Resolve every missing or conflicting term before approval.');
 draft.approvals[role]={version,at:new Date().toISOString()};
 draft.stage=confirmed(draft)?'confirmed':'approval';
}
export function confirmed(draft) {return ready(draft)&&ROLES.every(r=>draft.approvals[r]?.version===draft.version);}
export function startAddition(draft) {
 if(!confirmed(draft))throw Error('Confirm the original job before adding work.');
 if(draft.original)throw Error('This prototype supports one separate addition.');
 const addition=createDraft(draft.mode);
 addition.original=structuredClone(draft);
 return addition;
}
export function restoreDraft(raw) {
 const d=JSON.parse(raw);
 if(![1,2].includes(d.schema)||!d.accounts||!ROLES.every(r=>r in d.accounts)||!Number.isInteger(d.version)||!d.approvals||!d.resolutions||!Array.isArray(d.history))throw Error('Invalid draft');
 for(const role of ROLES)if(d.accounts[role]&&(!d.accounts[role].terms||typeof d.accounts[role].transcript!=='string'))throw Error('Invalid account');
 d.schema=2;
 d.approvals={worker:null,customer:null};
 d.stage=ROLES.every(r=>d.accounts[r])?'compare':d.accounts.worker?'handoff':'worker';
 return d;
}
export function extract(text) {
 const terms=emptyTerms(),s=normalizeNumber(text);
 const advance=s.match(/(?:அட்வான்ஸ்|advance|एडवांस|अग्रिम|पेशगी)\s*(?:(?:ரூபாய்|रुपये)\s*)?(\d+)/);
 if(advance)terms.advance=advance[1];
 const quote=s.replace(/(?:அட்வான்ஸ்|advance|एडवांस|अग्रिम|पेशगी)[^.;।\n]*/g,'');
 const candidates=[...quote.matchAll(/\b\d{3,}(?:\.\d{1,2})?\b/g)].map(m=>m[0]);
 // Multiple consequential amounts are ambiguous: do not pick a winner.
 if(new Set(candidates).size===1)terms.price=candidates[0];
 const rooms=s.match(/(\d+)\s*(?:ரூம|rooms?|कमरों|कमरे|कमरा|kamre|kamron)/);if(rooms)terms.scope=`${rooms[1]} rooms`;
 const days=s.match(/(\d+)\s*(?:நாள்|நாள்ல|days?|दिन|din)/);if(days)terms.duration=`${days[1]} days`;
 const total=/மொத்தம்|மொத்த|\btotal\b|कुल|\bkul\b/.test(s),daily=/per day|நாளுக்கு|प्रतिदिन|हर दिन|रोज़|\broz\b/.test(s);
 if(total&&!daily)terms.basis='Total';
 if(daily&&!total)terms.basis='Per day';
 const negatedPaint=/पेंट शामिल नहीं|paint included nahi/.test(s);
 const excluded=negatedPaint||/सिर्फ़ मज़दूरी|सिर्फ मजदूरी|सिर्फ़ मजदूरी|पेंट आप लाओगे|पेंट ग्राहक खरीदेगा|sirf labour|paint aap laoge|லேபர் மட்டும்|labou?r only|paint excluded|பெயிண்ட் நீங்க வாங்க/.test(s);
 const included=!negatedPaint&&/पेंट शामिल|paint included hai|பெயிண்ட் சேர்த்து|paint included|including paint/.test(s);
 if(excluded&&!included){terms.exclusions='Paint cost excluded';if(!negatedPaint||/पेंट आप लाओगे|पेंट ग्राहक खरीदेगा|paint aap laoge/.test(s))terms.materials='Customer pays for paint';}
 if(included&&!excluded)terms.materials='Paint included in price';
 return terms;
}
const tamilValues={'Total':'மொத்தத் தொகை, நாளுக்கு அல்ல','Per day':'ஒரு நாளுக்கான தொகை','Per item':'ஒவ்வொன்றுக்கான தொகை','Customer pays for paint':'பெயிண்ட் கஸ்டமர் வாங்க வேண்டும்','Paint included in price':'பெயிண்ட் செலவு இந்தத் தொகையில் அடங்கும்','Paint cost excluded':'பெயிண்ட் செலவு சேராது','2 rooms':'இரண்டு அறைகள்','3 days':'மூன்று நாட்கள்','None':'எதுவும் இல்லை','On completion':'வேலை முடிந்ததும்','Not specified':'குறிப்பிடப்படவில்லை'};
const hindiValues={'Total':'कुल रकम, प्रतिदिन नहीं','Per day':'प्रतिदिन की रकम','Per item':'हर वस्तु की रकम','Customer pays for paint':'पेंट ग्राहक खरीदेगा','Paint included in price':'कीमत में पेंट शामिल है','Paint cost excluded':'पेंट की कीमत शामिल नहीं है','None':'कुछ नहीं','On completion':'काम पूरा होने पर','Not specified':'निर्दिष्ट नहीं','Balcony painting only':'सिर्फ़ बालकनी की पेंटिंग'};
export function spokenValue(value,language) {
 if(language==='ta-IN')return tamilValues[value]||value;
 if(language==='hi-IN'){
  if(hindiValues[value])return hindiValues[value];
  if(/^\d+ rooms?$/.test(value))return value.replace(/rooms?$/,'कमरे');
  if(/^\d+ days?$/.test(value))return value.replace(/days?$/,'दिन');
  if(/^\d+ on completion$/.test(value))return value.replace('on completion','रुपये काम पूरा होने पर');
 }
 return value;
}
export function spokenSummary(terms,language) {
 return FIELDS.map(field=>`${fieldLabel(field,language)}: ${spokenValue(terms[field[0]]||'Not specified',language)}${['price','advance'].includes(field[0])?language==='ta-IN'?' ரூபாய்':language==='hi-IN'?' रुपये':' rupees':''}`).join('. ');
}
