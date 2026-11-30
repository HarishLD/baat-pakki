// Rebuild the whole result list; browsers can revise interim results.
// Interim words are visible but only final words are committed.
export function recognitionText(results) {
 let final='',interim='';
 for(let i=0;i<results.length;i++) {
  const words=results[i]?.[0]?.transcript?.trim()||'';
  if(results[i].isFinal)final+=(final?' ':'')+words;
  else interim+=(interim?' ':'')+words;
 }
 return {final,interim,visible:[final,interim].filter(Boolean).join(' ')};
}
export function useFixture(mode,source,fixture){return mode==='demo'&&source==='DEMO fixture'&&fixture!==null;}
export function storageKey(mode){return 'baat-pakki-'+(mode==='demo'?'demo':'live')+'-v2';}
