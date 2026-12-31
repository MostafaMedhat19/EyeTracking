import { startCamera } from './camera.js';
import { EyeTracker } from './eyeTracking.js';
import { estimateGaze,getDirection,smoothGaze,estimateEyeOpenness } from './gazeEstimator.js?v=20260912-1';
import { Calibration,mapGaze } from './calibration.js';
import { DwellSelection } from './dwellSelection.js';
import { BlinkDetector } from './blinkDetector.js?v=20260912-1';
import { ScanningMode } from './scanningMode.js?v=20260912-1';
import { getSuggestions } from './suggestions.js';
import { getGeminiSuggestions } from './geminiSuggestions.js?v=20260906-11';
import { TEMP_GEMINI_API_KEY } from './geminiConfig.js';
import { TextToSpeech } from './textToSpeech.js';
import { SpeechRecognition } from './speechRecognition.js';
import { setupSettings } from './settings.js?v=20260912-1';
import { applyLanguage, localWord, quickWords, t } from './i18n.js';

const language = document.querySelector('#language');
const permissionMessage = document.querySelector('#permissionMessage');
const listenResult = document.querySelector('#listenResult');
let words = quickWords, serviceWords = false;
let permissionText = () => '', listeningStatus = () => '';
let trackingKey = 'starting', cameraKey = 'startingCamera';
const video=document.querySelector('#webcam'), sentenceEl=document.querySelector('#sentence'), status=document.querySelector('#trackingStatus'), cameraMsg=document.querySelector('#cameraMessage'), cursor=document.querySelector('#gazeCursor'),debug=document.querySelector('#debugPanel');
let sentence='', model=JSON.parse(localStorage.getItem('eyeVoiceCalibration')||'null'), latestGaze=null,smoothedGaze=null,previousGaze=null,stableDirection='CENTER',frames=0,lastFps=performance.now(),fps=0;
let quickIndex=0;
const settings=setupSettings(()=>calibration.start(),setScanning);
const tts = new TextToSpeech();

function showLanguage(value) {
  language.value = value === 'ar-EG' ? value : 'en-US';
  applyLanguage(language.value);
  tts.populate();
  renderStatus();
  renderWords();
  permissionMessage.textContent = permissionText();
  listenResult.textContent = listeningStatus();
}

function chooseLanguage(value) {
  showLanguage(value);
  localStorage.setItem('eyeVoiceLanguage', language.value);
}
language.onchange = () => chooseLanguage(language.value);
document.querySelector('#permissionLanguage').onclick = () => {
  chooseLanguage(language.value === 'ar-EG' ? 'en-US' : 'ar-EG');
};

// At high zoom a button can receive focus while its translated label is off screen.
document.addEventListener('focusin', ({ target }) => {
  if (target.matches(':focus-visible')) target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
});

const geminiKeyInput=document.querySelector('#geminiApiKey');
geminiKeyInput.value=sessionStorage.getItem('eyeVoiceGeminiApiKey')||TEMP_GEMINI_API_KEY;
geminiKeyInput.onchange=()=>sessionStorage.setItem('eyeVoiceGeminiApiKey',geminiKeyInput.value.trim());
function renderStatus() {
  const heading = `● ${t(trackingKey)}`;
  if (status.textContent !== heading) status.textContent = heading;
  // The tracking loop can send the same status on every camera frame.
  if (cameraMsg.textContent !== t(cameraKey)) cameraMsg.textContent = t(cameraKey);
}

function setStatus(key, error = false, detail = key) {
  trackingKey = key;
  cameraKey = detail;
  status.classList.toggle('error', error);
  renderStatus();
}

function showListening(format) {
  listeningStatus = format;
  const message = format();
  if (listenResult.textContent !== message) listenResult.textContent = message;
}

function currentWord() {
  const word = words[quickIndex];
  return serviceWords ? word : localWord(word);
}

function renderWords() {
  quickIndex = (quickIndex + words.length) % words.length;
  const carousel = document.querySelector('#quickCarousel');
  const displayed = carousel.querySelector('.carousel-word');
  if (displayed.textContent !== currentWord()) displayed.textContent = currentWord();
  carousel.closest('section').classList.add('active-carousel');
  if (sentenceEl.textContent !== (sentence || '…')) sentenceEl.textContent = sentence || '…';
}

function addWord() {
  sentence = currentWord();
  sentenceEl.lang = document.documentElement.lang;
  renderWords();
  tts.speak(sentence);
}

function toggleListening(){recognition.toggle(language.value);}
function action(target){if(target.dataset.direction){const direction=target.dataset.direction;if(direction==='UP'){toggleListening();return;}if(direction==='LEFT'){quickIndex=(quickIndex-1+words.length)%words.length;renderWords();return;}if(direction==='RIGHT'){quickIndex=(quickIndex+1)%words.length;renderWords();return;}if(direction==='DOWN'){addWord();return;}return;}if(target.dataset.carousel){if(target.dataset.step){quickIndex=(quickIndex+Number(target.dataset.step)+words.length)%words.length;renderWords();}else if(target.dataset.select)addWord();}else if(target.dataset.action==='listen')toggleListening();else if(target.dataset.action==='clear'){sentence='';sentenceEl.removeAttribute('lang');speechSynthesis.cancel();showListening(()=>'');renderWords();}else if(target.id==='recalibrate')calibration.start();}
const dwell=new DwellSelection(action,target=>Number(target?.dataset.dwellMs)||settings.dwell);
const scanner=new ScanningMode(()=>Array.from(document.querySelectorAll('.direction')));
const blink=new BlinkDetector(()=>{const target=scanner.current();if(!target)return;dwell.clear();flashSelected(target);action(target);});
function setScanning(on){if(on){dwell.clear();updateDirections('CENTER');scanner.start(settings.dwell);}else{scanner.stop();blink.reset();}}
if(settings.scanning)setScanning(true);
const recognition = new SpeechRecognition({
  onTranscript: text => showListening(() => text),
  onStatus: (text, format) => showListening(format || (() => text)),
  onComplete: async text => {
    if (!text) {
      showListening(() => t('nothing'));
      return;
    }
    showListening(() => t('creating'));
    const key = geminiKeyInput.value;
    try {
      words = await getGeminiSuggestions(text, language.value, key);
      serviceWords = true;
      showListening(() => `${t('suggestions')}: ${text}`);
    } catch (error) {
      words = getSuggestions(sentence, text);
      serviceWords = false;
      const hint = key.trim() ? 'unavailable' : 'noKey';
      showListening(() => {
        const reason = language.value === 'ar-EG' ? t(hint) : error.message;
        return `${reason} ${t('local')}: ${text}`;
      });
    }
    quickIndex = 0;
    renderWords();
  }
});
const calibration = new Calibration(newModel => { model = newModel; setStatus('active'); });
function focusedTarget(pos){const el=document.elementFromPoint(pos.x,pos.y);return el?.closest?.('[data-gaze-target]')||null;}
function updateDirections(dir){document.querySelectorAll('[data-direction]').forEach(el=>el.classList.toggle('active',el.dataset.direction===dir));}
function onFrame(points){frames++;const now=performance.now();if(now-lastFps>1000){fps=Math.round(frames*1000/(now-lastFps));frames=0;lastFps=now}if(!points){setStatus('noFace');dwell.clear();return;}const rawGaze=estimateGaze(points);if(!rawGaze){setStatus('closer');return;}const alpha=settings.sensitivity==='high'?.42:settings.sensitivity==='low'?.18:.28;const gaze=smoothGaze(rawGaze,smoothedGaze,alpha);smoothedGaze=gaze;latestGaze=gaze;calibration.add(gaze);const threshold=settings.sensitivity==='high'?.07:settings.sensitivity==='low'?.16:.11;setStatus(calibration.active?'calibrating':'active');const pos=mapGaze(gaze,model);const directionGaze=pos?{x:pos.x/innerWidth,y:pos.y/innerHeight}:gaze;const dir=getDirection(directionGaze,threshold,stableDirection);stableDirection=dir;if(settings.scanning){if(!calibration.active)blink.update(estimateEyeOpenness(points),now);}else updateDirections(dir);const movement=previousGaze?Math.hypot(gaze.x-previousGaze.x,gaze.y-previousGaze.y):1;previousGaze=gaze;if(pos&&!calibration.active){cursor.style.left=`${pos.x}px`;cursor.style.top=`${pos.y}px`;cursor.style.width='30px';cursor.style.height='30px';cursor.style.margin='-15px 0 0 -15px';cursor.classList.toggle('gaze-stable',movement<.012);if(!settings.scanning){const directionControl=dir==='CENTER'?null:document.querySelector(`.direction[data-direction="${dir}"]`);dwell.update(directionControl,now);}}else if(!settings.scanning)dwell.clear();renderDebug(gaze,dir,movement);}

function renderDebug(gaze, dir, movement) {
  debug.textContent = `${t('detected')}
${t('left')} X: ${gaze.left.iris.x.toFixed(3)}
${t('left')} Y: ${gaze.left.iris.y.toFixed(3)}
${t('right')} X: ${gaze.right.iris.x.toFixed(3)}
${t('right')} Y: ${gaze.right.iris.y.toFixed(3)}
${t('gaze')} X: ${gaze.x.toFixed(3)}
${t('gaze')} Y: ${gaze.y.toFixed(3)}
${t('direction')}: ${t(dir)}
${t('fps')}: ${fps}
${t('confidence')}: ${t(movement < .012 ? 'good' : 'moving')}`;
}

showLanguage(localStorage.getItem('eyeVoiceLanguage'));
document.querySelector('#debugToggle').onclick=()=>debug.hidden=!debug.hidden;
function flashSelected(target){target.classList.add('selected');setTimeout(()=>target.classList.remove('selected'),500);}
document.querySelector('#app').addEventListener('click',e=>{const target=e.target.closest('[data-gaze-target]');if(!target)return;dwell.clear();flashSelected(target);action(target);});
document.querySelector('#app').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const target=e.target.closest('[data-gaze-target]');if(!target||target.tagName==='BUTTON')return;e.preventDefault();dwell.clear();flashSelected(target);action(target);});
document.querySelector('#startTracking').onclick = async () => {
  const permission = document.querySelector('#permissionScreen'), app = document.querySelector('#app');
  if (!navigator.mediaDevices?.getUserMedia) {
    permissionText = () => t('noCamera');
    permissionMessage.textContent = permissionText();
    return;
  }
  permission.hidden = true;
  app.hidden = false;
  setStatus('requesting');
  try {
    await startCamera(video);
    const tracker = new EyeTracker(video, document.querySelector('#landmarkCanvas'), onFrame, () => setStatus('loading'));
    try {
      await tracker.init();
      tracker.start();
      if (!model) setTimeout(() => calibration.start(), 500);
    } catch (error) {
      setStatus('noModel', true, 'retry');
      console.error('MediaPipe model startup failed:', error);
    }
  } catch (error) {
    app.hidden = true;
    permission.hidden = false;
    permissionText = error.name === 'NotAllowedError' ? () => t('denied') : () => `${t('failed')}: ${error.message}`;
    permissionMessage.textContent = permissionText();
    document.querySelector('#startTracking').focus();
  }
};
