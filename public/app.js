import {copyFor,fieldLabel,detailQuestion,clarificationQuestion,hindiSample} from './languages.js';
import {recognitionText,useFixture,storageKey} from './speech-state.js';
import {FIELDS,createDraft,saveAccount,comparison,sharedTerms,ready,setResolution,approve,confirmed,restoreDraft,extract,fieldValue,validField,startAddition,spokenValue,spokenSummary} from './agreement.js';
import {SCENARIOS,sampleAccount} from './scenarios.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pageMode=location.pathname==='/demo'?'demo':'live';
const KEY=storageKey(pageMode);
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let draft=createDraft(pageMode),saveEnabled=false,recognition=null,generation=0;
let editingRole=null,approvalRole='worker',issueKey=null,source='none',sampleType='paint';
let reviewTerms=null,fixture=null,fieldIndex=0,loadedRecord=false;
function notice(text){$('notice').textContent=text;}
function save(){
 if(!saveEnabled)return;
 try{localStorage.setItem(KEY,JSON.stringify(draft));}
 catch{if($('notice'))notice('Storage is full or unavailable. Download a copy before closing.');}
}
function stop(){generation++;recognition?.abort();recognition=null;window.speechSynthesis?.cancel();}
function speak(text,language='ta-IN'){
 if(recognition){notice('Finish speaking before playing back.');return;}
 const synth=window.speechSynthesis;
 if(!synth){notice('Spoken playback unavailable. Read the visible text instead.');return;}
 synth.cancel();
 const voice=synth.getVoices().find(v=>v.lang.toLowerCase().startsWith(language.split('-')[0]));
 if(!voice){notice('No matching device voice is installed. Please read the visible text; transcription can still work.');return;}
 const utterance=new SpeechSynthesisUtterance(text);
 utterance.voice=voice;utterance.lang=language;utterance.rate=.9;
 utterance.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))notice('Playback failed. Read the text or retry.');};
 synth.speak(utterance);
}
function listen(target,language,consent,onComplete=()=>{},onBegin=()=>{}){
 if(recognition)return;
 if(!consent){notice('The current speaker must consent before using the microphone.');return;}
 if(!Recognition){notice('This browser has no speech recognition. Open standalone Chrome, or type in the same field.');return;}
 window.speechSynthesis?.cancel();
 const token=++generation,r=new Recognition(),input=$(target);
 onBegin();input.value='';
 recognition=r;
 let final='',failed=false;
 r.lang=language;r.continuous=true;r.interimResults=true;
 input.readOnly=true;
 document.querySelectorAll('[data-listen]').forEach(b=>b.disabled=true);
 $('finish').hidden=false;
 if($('capture-panel')?.hidden)$('app').appendChild($('finish'));
 notice('Starting microphone…');
 r.onstart=()=>{if(token!==generation)return;notice('Listening. Speak, then tap Done speaking.');$('status').textContent='Listening';};
 r.onresult=event=>{
  if(token!==generation)return;
  const text=recognitionText(event.results);
  final=text.final;input.value=text.visible;
  $('interim').textContent=text.interim?'Recognising… '+text.interim:'';
 };
 r.onerror=event=>{
  if(token!==generation)return;
  failed=true;
  const errors={'network':'The speech service could not connect. Try standalone Google Chrome and check your connection, or type instead.','not-allowed':'Microphone permission was denied. Allow it in browser settings or type instead.','audio-capture':'No microphone is available. Connect one or type instead.','no-speech':'No clear speech was captured. Move closer, retry, or type.'};
  notice(errors[event.error]||'Speech recognition stopped. Retry or type your response.');
 };
 r.onend=()=>{
  if(token!==generation)return;
  recognition=null;input.readOnly=false;input.value=final.trim();
  document.querySelectorAll('[data-listen]').forEach(b=>b.disabled=false);
  $('finish').hidden=true;$('interim').textContent='';$('status').textContent='Review';
  if(final.trim()){
   onComplete(input.value);
   if(!failed)notice('Captured. Check the words and numbers before saving.');
  }else if(!failed)notice('No final words captured. Speak again or type; no sample has been substituted.');
 };
 try{r.start();}catch{failed=true;r.onend();notice('Could not start the microphone. Retry or type instead.');}
}
function focusForFlow(id){
 if(recognition){notice('Finish browser recording before using Wispr Flow.');return;}
 const field=$(id);field.focus();
 notice('Field selected. Now activate Wispr Flow using your configured shortcut or keyboard. This button does not launch or record with Flow. Review its inserted text before continuing.');
}
function voiceFooter(){return '<div class="voice-footer"><button id="finish" hidden>Done speaking</button><button id="stop-audio">Stop playback</button><p id="interim" lang="ta"></p></div>';}
function wireFooter(){
 $('finish').onclick=()=>recognition?.stop();
 $('stop-audio').onclick=()=>window.speechSynthesis?.cancel();
}
function guard(action){return ()=>{if(recognition){notice('Tap Done speaking before continuing.');return;}action();};}
function termsHtml(terms,language='ta-IN'){return `<dl class="terms">${FIELDS.map(([key,en,ta])=>`<div><dt>${en}<small lang="${language.split('-')[0]}">${fieldLabel([key,en,ta],language)}</small></dt><dd>${esc(terms[key]||'Not specified')}${['price','advance'].includes(key)&&terms[key]?' <small>INR / ரூபாய்</small>':''}</dd></div>`).join('')}</dl>`;}
function downloadRecord(){
 const body={...draft,recordNote:'Role acknowledgements only. No identity verification. Demo records are staged examples.'};
 const url=URL.createObjectURL(new Blob([JSON.stringify(body,null,2)],{type:'application/json'}));
 const link=document.createElement('a');link.href=url;link.download=`baat-pakki-${draft.mode}-${draft.id.slice(0,8)}.json`;link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function render(){
 stop();save();$('persist').checked=saveEnabled;
 const step=['worker','customer','handoff'].includes(draft.stage)?'capture':draft.stage==='compare'?'compare':'confirm';
 for(const item of ['capture','compare','confirm'])$('step-'+item).classList.toggle('active',item===step);
 document.body.dataset.stage=draft.stage;
 $('app').innerHTML=`<p class="${draft.mode==='demo'?'demo-badge':'mode-badge'}">${draft.mode==='demo'?'DEMO · staged examples, not live recognition':'LIVE · speak or type your own account'}</p>${draft.original?'<div class="addition-banner">PENDING ADDITION · Original job is preserved separately. These terms apply only to extra work.</div>':''}<p id="notice" role="status"></p><div id="screen"></div>`;
 if(draft.mode==='demo')$('screen').innerHTML=`<details class="demo-guide"><summary>${esc(SCENARIOS[sampleType].title)}</summary><p>${esc(SCENARIOS[sampleType].goal)}</p><p>Sample dates and payment terms are supplied for demonstration. They are not inferred from the audio.</p></details>`;
 if(['worker','customer'].includes(draft.stage))capture(editingRole||draft.stage);
 else if(draft.stage==='handoff')handoff();
 else if(draft.stage==='compare')compareView();
 else finalView();
 if(loadedRecord){notice('Restored terms from this device. Please review again; active approvals were cleared.');loadedRecord=false;}
}
function handoff(){
 $('screen').innerHTML+='<span id="status" class="status">Phone handoff</span><h2>Now, the customer.</h2><p lang="ta">இப்போது கஸ்டமர் பேசலாம்.</p><p>The worker’s account is hidden. Tell us your own understanding before comparing.</p><button class="primary" id="continue">I am the customer · தொடரலாம்</button>';
 $('continue').onclick=()=>{draft.stage='customer';render();};
}
function capture(role){
 const old=draft.accounts[role];fixture=null;reviewTerms=null;source=old?.source||'none';
 $('screen').innerHTML+=`<div id="capture-panel"><div class="card-top"><span class="eyebrow">${role==='worker'?'SERVICE PROVIDER':'CUSTOMER'}</span><span id="status">Ready</span></div><h2>${draft.original?'Describe the extra work.':'Tell us about the job.'}</h2><p class="capture-prompt">What needs doing, how much will it cost, and who supplies the materials?</p><p id="local-prompt" lang="ta" class="muted">என்ன வேலை, எவ்வளவு தொகை, பொருட்கள் யார் வாங்குவது?</p><label for="language">Your language / மொழி / भाषा</label><select id="language"><option value="ta-IN">தமிழ் / Tamil + English</option><option value="hi-IN">हिन्दी / Hindi + English</option><option value="en-IN">English</option></select><label class="consent"><input id="consent" type="checkbox"><span id="consent-copy">I agree to process my account and use the microphone when I tap it. Browser speech may send audio to its provider. No audio is saved by this app.</span></label><button id="intro">Hear introduction / வழிமுறை</button><label id="words-label" for="transcript">Your words appear here</label><textarea id="transcript" rows="4" placeholder="Use Wispr Flow here, start browser recording, or type your job details…">${esc(old?.transcript||'')}</textarea><div class="actions"><button class="primary" id="flow-input">Use Wispr Flow here</button><button data-listen id="listen">Use browser microphone</button><button id="hear-transcript">Listen back</button></div>${voiceFooter()}<p class="source" id="source">Input: ${esc(source)}</p>${draft.mode==='demo'?'<button id="sample">Load this role’s sample</button>':''}<button id="extract" class="primary">Review my terms / சரிபார்க்கலாம்</button></div><div id="review"></div>`;
 $('language').value=old?.language||'ta-IN';wireFooter();
 const updateLanguage=()=>{const lang=$('language').value,c=copyFor(lang);$('local-prompt').textContent=c.prompt;$('local-prompt').lang=lang.split('-')[0];$('consent-copy').textContent=c.consent;$('extract').textContent=c.review;$('words-label').textContent=c.words;$('intro').textContent=lang==='hi-IN'?'निर्देश सुनें':lang==='ta-IN'?'வழிமுறை கேட்கலாம்':'Hear introduction';};
 $('language').onchange=()=>{if(recognition)recognition.abort();window.speechSynthesis?.cancel();updateLanguage();};updateLanguage();
 $('consent').onchange=()=>{if(!$('consent').checked)recognition?.abort();};
 $('intro').onclick=()=>speak(copyFor($('language').value).intro,$('language').value);
 const changed=kind=>{source=kind;fixture=null;reviewTerms=null;$('review').innerHTML='';$('source').textContent='Input: '+source;};
 $('transcript').oninput=()=>changed('typed or corrected');
 $('listen').onclick=()=>listen('transcript',$('language').value,$('consent').checked,()=>changed('live microphone'),()=>changed('live microphone — listening'));
 $('flow-input').onclick=()=>focusForFlow('transcript');
 $('hear-transcript').onclick=()=>speak($('transcript').value,$('language').value);
 if($('sample'))$('sample').onclick=guard(()=>{
  fixture=sampleAccount(sampleType,role,!!draft.original);if($('language').value==='hi-IN')fixture.transcript=hindiSample(fixture.terms);$('transcript').value=fixture.transcript;
  source='DEMO fixture';$('source').textContent='Input: DEMO fixture (includes staged review terms)';$('review').innerHTML='';reviewTerms=null;
 });
 $('extract').onclick=guard(()=>{
  if(!$('consent').checked){notice('Please give consent before processing your account.');return;}
  if(!$('transcript').value.trim()){notice('Speak or type your account first.');return;}
  reviewTerms=useFixture(draft.mode,source,fixture)?{...fixture.terms}:old&&$('transcript').value.trim()===old.transcript?{...old.terms}:extract($('transcript').value);
  reviewView(role);
 });
}
function reviewView(role){
 $('capture-panel').hidden=true;
 const missing=FIELDS.filter(([k])=>!validField(k,reviewTerms[k])).length;
 $('review').innerHTML=`<div class="card-top"><span class="eyebrow">${role==='worker'?'WORKER':'CUSTOMER'} · REVIEW</span><span class="status">Your interpretation</span></div><h2>Does this match your words?</h2><details class="transcript-proof"><summary>View your original words</summary><p>${esc($('transcript').value)}</p></details><button id="back-capture">Back to speaking</button><p>${missing?missing+' details need your words.':'All fields have a value. Check each amount and inclusion.'} Nothing missing is treated as agreed.</p><p class="muted">Check each detail. Use “Say / correct” for anything missing or incorrect.</p><div class="review-grid">${FIELDS.map(([key,en,ta],index)=>`<div class="review-field"><label for="term-${key}">${en}<small lang="${$('language').value.split('-')[0]}">${fieldLabel([key,en,ta],$('language').value)}</small></label><input id="term-${key}" value="${esc(reviewTerms[key])}" placeholder="Not specified" ${['price','advance'].includes(key)?'inputmode="decimal"':''}><button data-edit-field="${index}">Say / correct · ${$('language').value==='hi-IN'?'बोलें / सुधारें':$('language').value==='ta-IN'?'சொல்லுங்கள்':'Edit'}</button></div>`).join('')}</div><div id="field-editor"></div><button id="hear-terms">Hear full interpretation</button><button class="primary" id="accept-account">These terms reflect my account</button>`;
 $('review').appendChild(document.querySelector('.voice-footer'));
 $('back-capture').onclick=guard(()=>{$('capture-panel').insertBefore(document.querySelector('.voice-footer'),$('source'));$('capture-panel').hidden=false;$('review').innerHTML='';$('app').scrollIntoView({block:'start'});});
 $('app').scrollIntoView({block:'start'});
 for(const [key] of FIELDS)$('term-'+key).oninput=()=>{reviewTerms[key]=$('term-'+key).value.trim();};
 document.querySelectorAll('[data-edit-field]').forEach(button=>button.onclick=guard(()=>{fieldIndex=Number(button.dataset.editField);fieldEditor();}));
 $('hear-terms').onclick=()=>speak(spokenSummary(reviewTerms,$('language').value),$('language').value);
 $('accept-account').onclick=guard(()=>{
  for(const [key] of FIELDS)reviewTerms[key]=fieldValue(key,$('term-'+key).value);
  try{
   saveAccount(draft,role,{transcript:$('transcript').value.trim(),terms:reviewTerms,language:$('language').value,consent:$('consent').checked,source,fieldCorrections:corrections});
   corrections=[];editingRole=null;issueKey=null;render();
  }catch(error){notice(error.message);}
 });
}
let corrections=[];
function fieldEditor(){
 const [key,en,ta]=FIELDS[fieldIndex];
 $('field-editor').innerHTML=`<div class="resolve"><h3>${en} / ${fieldLabel(FIELDS[fieldIndex],$('language').value)}</h3><p>${['price','advance'].includes(key)?'Say only the amount, then check the digits. Example: எட்டாயிரம் ரூபாய் → 8000.':'Describe only this detail in your own words. For no exclusions or advance, explicitly say None or 0.'}</p><label for="field-response">Replacement / ${$('language').value==='hi-IN'?'नई जानकारी':'புதிய விவரம்'}</label><textarea id="field-response" rows="2">${esc(reviewTerms[key])}</textarea><div class="actions"><button id="ask-field">Hear question</button><button id="flow-field">Use Wispr Flow</button><button data-listen id="speak-field">Use browser microphone</button><button id="hear-field">Read back</button></div><button class="primary" id="use-field">Use this detail</button><button id="close-field">Close</button></div>`;
 $('ask-field').onclick=()=>speak(detailQuestion(FIELDS[fieldIndex],$('language').value),$('language').value);
 $('flow-field').onclick=()=>focusForFlow('field-response');
 $('speak-field').onclick=()=>listen('field-response',$('language').value,$('consent').checked);
 $('hear-field').onclick=()=>speak(spokenValue(fieldValue(key,$('field-response').value),$('language').value),$('language').value);
 $('use-field').onclick=guard(()=>{
  const raw=$('field-response').value,value=fieldValue(key,raw);
  if(!validField(key,value)){notice('Give a clear value. For money, say or type one amount in rupees.');return;}
  corrections.push({field:key,words:raw,value});reviewTerms[key]=value;$('term-'+key).value=value;$('field-editor').innerHTML='';
  notice('Detail updated. Review the full account before confirming.');
 });
 $('close-field').onclick=guard(()=>$('field-editor').innerHTML='');
 $('field-editor').scrollIntoView({behavior:'smooth',block:'center'});
}
function compareView(){
 const rows=comparison(draft),issues=rows.filter(r=>!['match','resolved'].includes(r.type));
 $('screen').innerHTML+=`<div class="card-top"><span class="eyebrow">TWO ACCOUNTS</span><span id="status">${issues.length?'Difference found':'Awaiting confirmation'}</span></div><h2>${issues.length?`${issues.length} ${issues.length===1?'detail':'details'} to clarify.`:'The terms now match.'}</h2><p>Version ${draft.version}. ${issues.length?'Clarify one detail at a time. No one wins by default.':'Both people must still approve the full summary.'}</p><div class="comparison">${rows.map(r=>`<article class="term-row ${r.type}"><strong>${r.label}</strong><small>${fieldLabel(FIELDS.find(f=>f[0]===r.key),draft.accounts.worker.language)}</small><span class="type">${r.type==='missing'?'Missing / unclear':r.type==='conflict'?'Different understandings':r.type}</span><p>Worker: ${esc(r.a||'Not specified')}<br>Customer: ${esc(r.b||'Not specified')}</p>${r.type==='resolved'?`<p>Clarified: <strong>${esc(r.value)}</strong></p>`:''}<button data-term="${r.key}">${['match','resolved'].includes(r.type)?'Propose a change':'Clarify this detail'}</button></article>`).join('')}</div><div id="clarification"></div><div class="actions"><button id="edit-worker">Edit worker account</button><button id="edit-customer">Edit customer account</button></div><button id="to-approval" class="primary" ${ready(draft)?'':'disabled'}>Review shared summary</button><p class="muted">Missing details and unresolved differences block confirmation. Equivalent wording may need manual clarification.</p>${voiceFooter()}`;
 wireFooter();
 for(const role of ['worker','customer'])$('edit-'+role).onclick=guard(()=>{editingRole=role;draft.stage=role;corrections=[];render();});
 document.querySelectorAll('[data-term]').forEach(b=>b.onclick=guard(()=>showIssue(b.dataset.term)));
 $('to-approval').onclick=guard(()=>{if(ready(draft)){draft.stage='approval';approvalRole='worker';render();}});
 if(issueKey)showIssue(issueKey);
}
function showIssue(key){
 issueKey=key;
 const row=comparison(draft).find(r=>r.key===key);
 $('clarification').innerHTML=`<div class="resolve"><h3>Clarify: ${row.label}</h3><p>Each person can answer in their preferred language.</p><p>Worker said: ${esc(row.a||'Not specified')}<br>Customer said: ${esc(row.b||'Not specified')}</p><p class="muted">Each person answers separately below. We never invent a compromise. If your answers still differ, this remains unresolved.</p>${['worker','customer'].map(role=>`<fieldset><legend>${role==='worker'?'Worker':'Customer'}’s response</legend><label for="${role}-language">Language</label><select id="${role}-language"><option value="ta-IN">Tamil / Tanglish</option><option value="hi-IN">हिन्दी / Hindi + English</option><option value="en-IN">English</option></select><label class="consent"><input type="checkbox" id="${role}-consent"> I am the ${role} and agree to microphone use.</label><p id="${role}-question"></p><label for="${role}-response">My answer</label><textarea id="${role}-response" rows="2">${esc(row.responses?.[role]||'')}</textarea><div class="actions"><button id="ask-${role}">Hear question</button><button id="flow-${role}">Use Wispr Flow</button><button data-listen id="speak-${role}">Use browser microphone</button></div></fieldset>`).join('')}<button class="primary" id="save-resolution">Save both responses</button></div>`;
 for(const role of ['worker','customer']){
  $(role+'-language').value=draft.accounts[role].language;
  const updateQuestion=()=>{const lang=$(role+'-language').value;$(role+'-question').textContent=detailQuestion(FIELDS.find(f=>f[0]===key),lang);$(role+'-question').lang=lang.split('-')[0];};
  $(role+'-language').onchange=updateQuestion;updateQuestion();
  $('ask-'+role).onclick=()=>{
   const lang=$(role+'-language').value;
   speak(clarificationQuestion(FIELDS.find(f=>f[0]===key),spokenValue(row.a||'Not specified',lang),spokenValue(row.b||'Not specified',lang),lang),lang);
  };
  $('flow-'+role).onclick=()=>focusForFlow(role+'-response');
  $('speak-'+role).onclick=()=>listen(role+'-response',$(role+'-language').value,$(role+'-consent').checked);
  $(role+'-consent').onchange=()=>{if(!$(role+'-consent').checked)recognition?.abort();};
 }
 $('save-resolution').onclick=guard(()=>{
  setResolution(draft,key,$('worker-response').value,$('customer-response').value);
  issueKey=null;render();
 });
 $('clarification').scrollIntoView({behavior:'smooth',block:'center'});
}
function finalView(){
 const done=confirmed(draft),role=approvalRole,lang=draft.accounts[role]?.language||'ta-IN',terms=sharedTerms(draft);
 if(done&&draft.original){const banner=document.querySelector('.addition-banner');if(banner)banner.textContent='ADDITION CONFIRMED · Original job preserved separately.';}
 $('screen').innerHTML+=`<div class="card-top"><span class="eyebrow">${draft.original?'ADDITION · ':''}VERSION ${draft.version}</span><span id="status">${done?'Both confirmed':'Awaiting confirmation'}</span></div><h2>${done?'Baat pakki. Both confirmed.':role==='worker'?'Worker: check every term.':'Pass to customer: same terms.'}</h2>${termsHtml(terms,lang)}<div class="approval-row"><span>${draft.approvals.worker?.version===draft.version?'✓':'○'} Worker</span><span>${draft.approvals.customer?.version===draft.version?'✓':'○'} Customer</span></div><button id="hear-final">Hear full summary / ${lang==='hi-IN'?'पूरा विवरण सुनें':lang==='ta-IN'?'முழு விவரம்':'Read aloud'}</button>${voiceFooter()}${!done?`<label class="consent"><input type="checkbox" id="reviewed"> I am the ${role}. I reviewed every term in version ${draft.version} and explicitly approve this version.</label><button id="approve" class="primary">Approve version ${draft.version} as ${role}</button>`:''}<button id="edit-terms">Change terms (requires fresh approvals)</button>${done&&!draft.original?'<button class="primary" id="addition">Add work separately / கூடுதல் வேலை</button>':''}<button id="download">Download this record</button>${draft.original?`<details><summary>Original agreement · preserved</summary><p>Original version ${draft.original.version}. Its historical acknowledgements are retained; this does not identify the speakers.</p>${termsHtml(sharedTerms(draft.original),lang)}</details>`:''}<p class="muted">Role acknowledgements only. No identity verification. Silence, playback and unclear speech never count as approval. ${saveEnabled?'Saved on this browser; reopening requires renewed approvals.':'In memory only. Download a copy or enable saving before closing.'}</p>`;
 wireFooter();
 $('hear-final').onclick=()=>speak(spokenSummary(terms,lang),lang);
 if(!done)$('approve').onclick=()=>{
  if(!$('reviewed').checked){notice('Please explicitly check the current version before approving.');return;}
  try{approve(draft,role,draft.version);approvalRole=role==='worker'?'customer':'worker';render();}catch(error){notice(error.message);}
 };
 $('edit-terms').onclick=()=>{draft.stage='compare';issueKey=null;render();};
 if($('addition'))$('addition').onclick=()=>{draft=startAddition(draft);if(draft.mode==='demo'){sampleType='balcony';draft.scenario='balcony';}editingRole=null;approvalRole='worker';corrections=[];render();};
 $('download').onclick=downloadRecord;
}
$('persist').onchange=()=>{
 saveEnabled=$('persist').checked;
 if(!saveEnabled)try{localStorage.removeItem(KEY);}catch{notice('Could not remove the stored copy. Use browser site-data settings.');}
 save();
};
$('delete').onclick=()=>{
 if(!confirm('Delete this draft, transcripts and approvals from this browser? Download a copy first if needed.'))return;
 try{localStorage.removeItem(KEY);}catch{notice('Could not delete stored data. Clear this site’s browser data.');return;}
 draft=createDraft(pageMode);saveEnabled=false;editingRole=null;issueKey=null;approvalRole='worker';corrections=[];render();
};
$('load-demo').onclick=()=>{
 if((draft.accounts.worker||draft.accounts.customer)&&!confirm('Replace this draft with a labelled demonstration? Download a copy first if needed.'))return;
 sampleType=$('demo').value;draft=createDraft('demo');draft.scenario=sampleType;
 editingRole=null;issueKey=null;approvalRole='worker';corrections=[];render();
};
$('demo-tools').hidden=pageMode!=='demo';
$('workspace-label').textContent=pageMode==='demo'?'DEMO WORKSPACE':'YOUR REAL JOB';
$('workspace-title').textContent=pageMode==='demo'?'Explore without making an agreement.':'Let’s get on the same page.';
$(pageMode==='demo'?'demo-link':'live-link').setAttribute('aria-current','page');
try{$('resume').hidden=!localStorage.getItem(KEY);}catch{}
$('resume').onclick=()=>{
 try{const saved=restoreDraft(localStorage.getItem(KEY));
  if(saved.mode!==pageMode)throw Error('This saved draft belongs to another mode.');
  draft=saved;saveEnabled=true;loadedRecord=true;sampleType=SCENARIOS[draft.scenario]?draft.scenario:'paint';render();
 }catch{notice('Could not restore this draft. Start a new conversation.');}
};
window.addEventListener('pagehide',stop);
render();
