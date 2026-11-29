import {emptyTerms} from './agreement.js';
export const SCENARIOS={
 paint:{title:'Paint cost disagreement',goal:'Find the paint inclusion conflict. Ask both people who will buy paint, then approve the shared version.'},
 amount:{title:'₹8,000 or ₹18,000?',goal:'The amounts differ. Repeat the exact total to each person; both must explicitly settle on one amount.'},
 correction:{title:'Correct a spoken amount',goal:'The worker sample contains ₹18,000. In review, correct it to ₹8,000 using the microphone or typing. The customer expects ₹8,000.'},
 dispute:{title:'An unresolved dispute',goal:'Keep the different material terms. Confirmation must remain blocked. There is no forced compromise.'},
 balcony:{title:'Add a balcony separately',goal:'Confirm the base job, then choose Add work. Capture the balcony’s own scope, price and timing. The original remains unchanged.'}
};
const base={...emptyTerms(),scope:'2 rooms',price:'8000',basis:'Total',materials:'Customer pays for paint',exclusions:'Paint cost excluded',duration:'3 days',start:'1 December 2026',advance:'2000',balance:'6000 on completion'};
export function sampleAccount(scenario,role,addition=false) {
 let terms={...base};
 if(addition)terms={scope:'Balcony painting only',price:'2000',basis:'Total',materials:'Customer pays for paint',exclusions:'Paint cost excluded',duration:'1 day',start:'4 December 2026',advance:'0',balance:'2000 on completion'};
 else {
  if(['paint','dispute'].includes(scenario)&&role==='customer'){terms.materials='Paint included in price';terms.exclusions='None';}
  if(scenario==='amount'&&role==='customer'){terms.price='18000';terms.balance='16000 on completion';}
  if(scenario==='correction'&&role==='worker'){terms.price='18000';terms.balance='6000 on completion';}
 }
 const transcript=addition?'பால்கனி மட்டும் பெயிண்ட் அடிக்க இரண்டாயிரம் ரூபாய். பெயிண்ட் கஸ்டமர் வாங்கணும். ஒரு நாள் வேலை.':`ரெண்டு ரூமுக்கு மொத்தம் ${terms.price==='18000'?'பதினெட்டாயிரம்':'எட்டாயிரம்'} ரூபாய். ${terms.materials==='Paint included in price'?'பெயிண்ட் சேர்த்து.':'லேபர் மட்டும். பெயிண்ட் நீங்க வாங்கணும்.'} மூணு நாள்ல முடிச்சிடுவேன். அட்வான்ஸ் இரண்டாயிரம்.`;
 return {transcript,terms};
}
