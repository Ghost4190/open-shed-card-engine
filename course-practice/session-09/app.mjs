import {extractFile} from './src/extract.mjs';
import {validateVisionResult} from './src/vision-contract.mjs';
import {createExtractionController} from './src/extraction-controller.mjs';
import {checkedReply} from './src/coach.mjs';
import {SpeechSession} from './src/speech-session.mjs';
const $=id=>document.getElementById(id), show=(id,value)=>{$(id).textContent=typeof value==='string'?value:JSON.stringify(value,null,2);};
let previewUrl=null, lastReply=null, rules=null, voices=[];
function resetPreview(){if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;$('preview').hidden=true;$('preview').removeAttribute('src');}
const extraction=createExtractionController({extract:extractFile,resetPreview,render:value=>show('extraction',value),hash:async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join(''),preview:(bytes,result)=>{if(bytes[0]===66&&bytes[1]===77&&result.status!=='unsupported'){previewUrl=URL.createObjectURL(new Blob([bytes],{type:'image/bmp'}));$('preview').src=previewUrl;$('preview').hidden=false;}}});
$('fixture').onchange=()=>extraction.invalidate();
$('extract').onclick=()=>{const selected=$('fixture').value;extraction.load(async()=>{const response=await fetch(`/fixtures/${selected}`);if(!response.ok)throw new Error('Fixture unavailable');return new Uint8Array(await response.arrayBuffer());});};
$('file').onchange=()=>{const file=$('file').files?.[0];if(!file){extraction.invalidate('No file selected.');return;}extraction.load(async()=>{if(file.size>200000)throw new Error('Rejected before reading: maximum 200000 bytes.');return new Uint8Array(await file.arrayBuffer());});};
$('vision-fixture').onchange=()=>{$('png-link').href=`/fixtures/${$('vision-fixture').value}.png`;$('model-output').value='';show('comparison','New fixture selected. Retain its actual response separately.');};
$('compare').onclick=()=>{try{show('comparison',{fixture:$('vision-fixture').value,actual:validateVisionResult(JSON.parse($('model-output').value)),status:'Schema valid only. Keep this actual response; trainer ground-truth comparison is still required.',provenance:'Learner-entered output, not independently verified model execution',executedMoves:0});}catch(error){show('comparison',`Contract failure: ${error.message}`);}};
const session=new SpeechSession({Recognition:window.SpeechRecognition??window.webkitSpeechRecognition,synthesis:window.speechSynthesis,Utterance:window.SpeechSynthesisUtterance,onChange:state=>{show('speech-status',state.message);if(state.phase==='review'){$('question').value=state.transcript;lastReply=null;show('answer','Review and confirm this actual transcript before asking for a reply.');}show('timing',{phase:state.phase,recognitionMs:state.recognitionMs,playbackMs:state.playbackMs,note:'Measured in this page only; null means unmeasured. Not model/network latency.'});}});
function clearPage(){session.clear();$('question').value='';lastReply=null;show('answer','Cleared.');}
$('mic-consent').onchange=()=>{session.setConsent($('mic-consent').checked);if(!$('mic-consent').checked)clearPage();};
$('listen').onclick=()=>{lastReply=null;show('answer','No confirmed reply.');session.listen();};
$('stop').onclick=()=>session.stop();
$('clear').onclick=()=>{clearPage();$('mic-consent').checked=false;session.setConsent(false);$('play-consent').checked=false;$('voice').value='';};
$('question').oninput=()=>{session.stop('Text edited. Review it before requesting a new reply.');lastReply=null;show('answer','Text changed; previous reply is invalidated.');};
$('reply').onclick=()=>{session.stop();try{if(!rules)throw new Error('Approved rules did not load; ask the trainer');lastReply=checkedReply($('question').value,rules);show('answer',lastReply);}catch(error){lastReply=null;show('answer',error.message);}};
function loadVoices(){const selected=$('voice').value;voices=(window.speechSynthesis?.getVoices()??[]).filter(v=>v.localService===true);$('voice').replaceChildren(new Option('Choose a local voice, or use text',''));for(const voice of voices)$('voice').add(new Option(`${voice.name} (${voice.lang}, local)`,voice.voiceURI));if(voices.some(v=>v.voiceURI===selected))$('voice').value=selected;}
loadVoices();window.speechSynthesis?.addEventListener('voiceschanged',loadVoices);
$('voice').onchange=()=>session.stop('Voice changed. Choose playback again when ready.');
$('play-consent').onchange=()=>{if(!$('play-consent').checked)session.stop('Playback consent withdrawn.');};
$('play').onclick=()=>{if(!lastReply){show('speech-status','Review your text and get a checked reply first.');return;}session.speak(lastReply.text,voices.find(v=>v.voiceURI===$('voice').value),$('play-consent').checked);};
document.addEventListener('visibilitychange',()=>{if(document.hidden)session.stop('Page hidden; audio stopped.');});
window.addEventListener('pagehide',()=>{session.clear();if(previewUrl)URL.revokeObjectURL(previewUrl);});
try{const response=await fetch('/data/approved-rules.json');if(!response.ok)throw new Error('Rules unavailable');const bytes=new Uint8Array(await response.arrayBuffer());const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(digest!=='006d65c90b21621512481118e99e63b22a01835a8244c1951ab40e6deb20b50a')throw new Error('Rule source integrity failed');rules=JSON.parse(new TextDecoder().decode(bytes));}catch(error){show('answer',error.message);}
