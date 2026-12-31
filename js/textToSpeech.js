import { t } from './i18n.js';

export class TextToSpeech {
  constructor(){this.select=document.querySelector('#voiceSelect');this.language=document.querySelector('#language');this.voices=[];speechSynthesis.onvoiceschanged=()=>this.populate();this.populate();}

  populate() {
    // Keep the option indexes and the voices used for speech in the same language.
    const language = this.language.value.slice(0, 2);
    this.voices = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(language));
    this.select.replaceChildren();
    this.voices.forEach((v, i) => this.select.add(new Option(v.name, i)));
    if (!this.voices.length) this.select.add(new Option(t('systemVoice'), ''));
  }

  speak(text){if(!text.trim())return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=this.language.value;const v=this.voices[Number(this.select.value)];if(v)u.voice=v;speechSynthesis.speak(u);}
}
