// Browser adapter injected for unit tests. Tests do not manufacture live transcripts.
export class SpeechSession {
  constructor({Recognition,synthesis,Utterance,onChange=()=>{},now=()=>performance.now(),timer=(callback,delay)=>globalThis.setTimeout(callback,delay),clearTimer=id=>globalThis.clearTimeout(id),maxMs=20000}) {
    Object.assign(this,{Recognition,synthesis,Utterance,onChange,now,timer,clearTimer,maxMs});
    this.epoch=0; this.consent=false; this.recognition=null; this.timeout=null;
    this.state={phase:'text',message:'Text input is always available.',transcript:'',recognitionMs:null,playbackMs:null};
  }
  emit(change) { this.state={...this.state,...change}; this.onChange({...this.state}); }
  stop(message='Stopped microphone and playback; no automatic retry.') {
    this.epoch++; this.clearTimer(this.timeout); this.timeout=null;
    const r=this.recognition; this.recognition=null;
    try { r?.abort(); } catch {}
    try { this.synthesis?.cancel(); } catch {}
    this.emit({phase:'text',message});
  }
  setConsent(value) { this.consent=value===true; if(!this.consent) this.clear(); }
  clear() { this.stop('Cleared this page’s transcript and stopped audio. Browser/OS retention is outside this page’s control.'); this.emit({transcript:'',recognitionMs:null,playbackMs:null}); }
  async listen() {
    this.stop();
    if(!this.consent) { this.emit({message:'Consent is required. You can use text instead.'}); return; }
    const epoch=this.epoch, started=this.now();
    this.emit({phase:'checking',message:'Checking installed on-device English recognition; no download or cloud fallback.',transcript:'',recognitionMs:null});
    this.timeout=this.timer(()=>this.stop('20-second limit reached. Use text or make one new deliberate attempt.'),this.maxMs);
    try {
      if(!this.Recognition || typeof this.Recognition.available !== 'function') throw new Error('On-device recognition is unsupported');
      const r=new this.Recognition();
      if(!('processLocally' in r)) throw new Error('Local-only recognition cannot be enforced');
      r.processLocally=true; r.lang='en-US'; r.continuous=false; r.interimResults=false; r.maxAlternatives=1;
      const available=await this.Recognition.available({langs:['en-US'],processLocally:true});
      if(epoch!==this.epoch || !this.consent) return;
      if(available!=='available') throw new Error(`Installed en-US speech pack is ${available}; ask the trainer, or use text`);
      const active=()=>epoch===this.epoch && this.consent;
      this.recognition=r;
      r.onresult=event=>{
        if(!active()) return;
        const row=event.results?.[event.resultIndex ?? 0];
        if(!row?.isFinal || typeof row[0]?.transcript!=='string') return;
        const transcript=row[0].transcript.trim();
        if(!transcript || transcript.length>240) { this.stop('Transcript empty or over 240 characters; use text.'); return; }
        const elapsed=Math.round(this.now()-started);
        this.stop('Actual microphone transcript received. Read, edit and confirm it before a reply.');
        this.emit({phase:'review',transcript,recognitionMs:elapsed});
      };
      r.onerror=event=>{ if(active()) this.stop(`Speech error: ${event.error ?? 'unknown'}. Use text. No automatic retry.`); };
      r.onend=()=>{ if(active()) this.stop('Recognition ended without a final transcript. Use text or choose another deliberate attempt.'); };
      this.emit({phase:'listening',message:'Listening for one synthetic question, at most 20 seconds. Stop is available.'});
      r.start();
    } catch(error) { if(epoch===this.epoch) this.stop(`${error.message}. Text input remains available.`); }
  }
  speak(text,voice,consented) {
    this.stop();
    const installed=voice?.localService===true && this.synthesis?.getVoices().find(v=>v.localService===true && v.voiceURI===voice.voiceURI);
    if(consented!==true || !this.synthesis || !this.Utterance || !installed) { this.emit({message:'Choose an installed local voice and consent to playback, or read the text.'}); return false; }
    if(typeof text!=='string' || !text.trim() || text.length>600) { this.emit({message:'No validated short reply to speak.'}); return false; }
    const epoch=this.epoch, started=this.now(), utterance=new this.Utterance(text);
    utterance.voice=installed; utterance.lang=installed.lang; utterance.rate=1;
    utterance.onend=()=>{ if(epoch===this.epoch) { this.clearTimer(this.timeout); this.timeout=null; this.emit({phase:'text',message:'Playback ended.',playbackMs:Math.round(this.now()-started)}); } };
    utterance.onerror=()=>{ if(epoch===this.epoch) this.stop('Playback failed. The full reply remains available as text.'); };
    this.timeout=this.timer(()=>this.stop('20-second playback limit reached. Read the remaining text.'),this.maxMs);
    this.emit({phase:'speaking',message:'Synthetic browser/OS voice, not ElevenLabs narration. Stop cancels this page’s queued speech.',playbackMs:null});
    try { this.synthesis.speak(utterance); return true; } catch { this.stop('Playback could not start. Use text.'); return false; }
  }
}
