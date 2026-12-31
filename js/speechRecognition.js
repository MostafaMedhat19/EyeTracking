import { t } from './i18n.js';

export class SpeechRecognition {
  constructor({ onTranscript, onStatus, onComplete }) { this.onTranscript=onTranscript; this.onStatus=onStatus; this.onComplete=onComplete; this.Engine=window.SpeechRecognition||window.webkitSpeechRecognition; this.recognition=null; this.isListening=false; this.transcript=''; this.shouldComplete=false; }
  status(key, detail = '') {
    // Keep a formatter so the visible prompt can follow a language change mid-session.
    const format = () => detail ? `${t(key)}: ${detail}` : t(key);
    this.onStatus(format(), format);
  }
  start(language) { if(!this.Engine){this.status('unsupported');return false;} if(this.isListening)return true; this.transcript='';this.shouldComplete=true;const r=this.recognition=new this.Engine();r.lang=language;r.interimResults=true;r.continuous=true;r.onstart=()=>{this.isListening=true;this.status('listening');};r.onresult=e=>{this.transcript=[...e.results].map(result=>result[0].transcript).join(' ').trim();this.onTranscript(this.transcript);if(this.transcript)this.onStatus(this.transcript);else this.status('listening');};r.onerror=e=>{if(e.error!=='aborted')this.status('listenError',e.error);};r.onend=()=>{const text=this.transcript,complete=this.shouldComplete;this.isListening=false;this.recognition=null;this.shouldComplete=false;if(complete)this.onComplete(text);};r.start();return true; }
  stop() { if(!this.recognition||!this.isListening)return false;this.status('processing');this.recognition.stop();return true; }
  toggle(language) { return this.isListening?this.stop():this.start(language); }
}
