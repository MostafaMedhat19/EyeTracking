// The two columns are the English default and its Arabic counterpart.
// Only application text belongs here. User messages and service replies stay verbatim.
const labels = {
  title: ['Eye Voice — Assistive Communication', 'Eye Voice — التواصل المعزّز والبديل'],
  permission: ['Camera access is required for eye tracking. Video stays on this device and is never recorded or uploaded.', 'يتطلب تتبّع العين السماح باستخدام الكاميرا. يبقى الفيديو على هذا الجهاز ولا يُسجَّل أو يُرفع إلى الإنترنت.'],
  start: ['START EYE TRACKING', 'بدء تتبّع العين'],
  live: ['LIVE', 'مباشر'],
  camera: ['Eye tracking camera', 'كاميرا تتبّع العين'],
  motion: ['RECORDING EYE MOTION', 'تتبّع حركة العين'],
  listenAction: ['Start or stop listening', 'استمع أو أوقف الاستماع'],
  listen: ['Listen', 'استمع'],
  listenButton: ['LISTEN', 'استمع'],
  prev: ['Prev', 'السابق'],
  next: ['Next', 'التالي'],
  previousWord: ['Previous word', 'الكلمة السابقة'],
  nextWord: ['Next word', 'الكلمة التالية'],
  select: ['Select', 'اختر'],
  speakWord: ['Select and speak word', 'اختر الكلمة وانطقها'],
  currentMessage: ['Current message', 'الرسالة الحالية'],
  message: ['MESSAGE', 'الرسالة'],
  clearMessage: ['Clear message', 'مسح الرسالة'],
  clear: ['CLEAR', 'مسح'],
  actions: ['Speech actions', 'أدوات التحدث'],
  quickWords: ['QUICK WORDS', 'كلمات سريعة'],
  slider: ['Quick words slider', 'شريط الكلمات السريعة'],
  selectWord: ['Select and speak this word', 'اختر وانطق الكلمة الحالية'],
  speak: ['SELECT & SPEAK', 'اختر وانطق'],
  settings: ['SETTINGS', 'الإعدادات'],
  dwell: ['Dwell time', 'مدة تثبيت النظر'],
  sensitivity: ['Sensitivity', 'الحساسية'],
  low: ['Low', 'منخفضة'],
  medium: ['Medium', 'متوسطة'],
  high: ['High', 'مرتفعة'],
  scanning: ['Scanning mode', 'وضع المسح'],
  scanHint: ['Auto-highlight each direction in turn — confirm with a deliberate long blink instead of looking around', 'يُبرَز كل اتجاه تلقائيًا بالتناوب. أكّد اختيارك برمشة طويلة ومتعمدة بدلًا من تحريك نظرك.'],
  voice: ['Voice', 'الصوت'],
  systemVoice: ['System default', 'صوت النظام الافتراضي'],
  language: ['Language', 'اللغة'],
  arabic: ['Arabic', 'العربية'],
  key: ['Gemini API key', 'مفتاح واجهة Gemini'],
  keyHint: ['Paste a new key', 'الصق مفتاحًا جديدًا'],
  recalibrate: ['RECALIBRATE', 'إعادة المعايرة'],
  debug: ['Debug', 'التشخيص'],
  dot: ['Look at the dot', 'انظر إلى النقطة'],
  calibrationError: ['Calibration needs a steady visible face. Please try again.', 'تتطلب المعايرة ظهور الوجه بوضوح وثبات. حاول مرة أخرى.'],
  starting: ['STARTING TRACKING', 'بدء التتبّع'],
  startingCamera: ['Starting camera…', 'جارٍ تشغيل الكاميرا…'],
  requesting: ['REQUESTING CAMERA ACCESS…', 'جارٍ طلب إذن الكاميرا…'],
  loading: ['LOADING EYE-TRACKING MODEL…', 'جارٍ تحميل نموذج تتبّع العين…'],
  noModel: ['EYE-TRACKING MODEL COULD NOT LOAD', 'تعذّر تحميل نموذج تتبّع العين'],
  retry: ['Check your internet connection, then refresh. Camera video remains local.', 'تحقق من اتصال الإنترنت ثم أعد تحميل الصفحة. يبقى فيديو الكاميرا على جهازك.'],
  noCamera: ['Unable to start camera: Camera access is not available in this browser.', 'لا يدعم هذا المتصفح الوصول إلى الكاميرا.'],
  denied: ['Camera permission was denied. Allow camera access and try again.', 'رُفض إذن استخدام الكاميرا. اسمح باستخدام الكاميرا وحاول مرة أخرى.'],
  failed: ['Unable to start camera', 'تعذّر تشغيل الكاميرا'],
  noFace: ['FACE NOT DETECTED', 'لم يُكتشف وجه'],
  closer: ['MOVE CLOSER / IMPROVE LIGHTING', 'اقترب من الكاميرا أو حسّن الإضاءة'],
  calibrating: ['CALIBRATING…', 'جارٍ إجراء المعايرة…'],
  active: ['TRACKING ACTIVE', 'التتبّع نشط'],
  nothing: ['Nothing was heard. Try listening again.', 'لم يُسمع شيء. حاول الاستماع مرة أخرى.'],
  creating: ['Creating suggestions…', 'جارٍ إعداد الاقتراحات…'],
  suggestions: ['Suggestions for', 'اقتراحات للرد على'],
  local: ['Showing local suggestions for', 'اقتراحات محلية للرد على'],
  noKey: ['Add a Gemini API key in Settings first.', 'أضف مفتاح واجهة Gemini في الإعدادات أولًا.'],
  unavailable: ['Gemini is temporarily unavailable.', 'خدمة Gemini غير متاحة مؤقتًا.'],
  listening: ['LISTENING… Look at ↑ again to stop.', 'جارٍ الاستماع… انظر إلى ↑ مجددًا للإيقاف.'],
  processing: ['PROCESSING WHAT I HEARD…', 'جارٍ معالجة الكلام…'],
  unsupported: ['Speech recognition is not supported in this browser.', 'لا يدعم هذا المتصفح التعرّف على الكلام.'],
  listenError: ['Listening error', 'تعذّر الاستماع'],
  detected: ['Face detected: YES', 'اكتشاف الوجه: نعم'],
  left: ['Left iris', 'قزحية العين اليسرى'],
  right: ['Right iris', 'قزحية العين اليمنى'],
  gaze: ['Gaze', 'النظر'],
  direction: ['Direction', 'الاتجاه'],
  fps: ['FPS', 'الإطارات في الثانية'],
  confidence: ['Tracking confidence', 'ثقة التتبّع'],
  good: ['good', 'جيدة'],
  moving: ['moving', 'حركة'],
  UP: ['UP', 'أعلى'], DOWN: ['DOWN', 'أسفل'], LEFT: ['LEFT', 'يسار'],
  RIGHT: ['RIGHT', 'يمين'], CENTER: ['CENTER', 'الوسط']
};

export const quickWords = ['YES','NO','HELP','WATER','FOOD','SLEEP','PAIN','BATHROOM','THANK YOU','HOME','DOCTOR','FAMILY'];
const arabicWords = {
  YES: 'نعم', NO: 'لا', HELP: 'مساعدة', WATER: 'ماء', FOOD: 'طعام', SLEEP: 'نوم',
  PAIN: 'ألم', BATHROOM: 'الحمّام', 'THANK YOU': 'شكرًا', HOME: 'المنزل', DOCTOR: 'طبيب',
  FAMILY: 'العائلة', JUICE: 'عصير', PLEASE: 'من فضلك', 'NO THANK YOU': 'لا، شكرًا',
  'YES PLEASE': 'نعم، من فضلك', MORE: 'المزيد', NOW: 'الآن'
};

let arabic = false;
export function t(key) { return labels[key][arabic ? 1 : 0]; }
export function localWord(word) { return arabic ? arabicWords[word] ?? word : word; }

export function applyLanguage(language) {
  arabic = language === 'ar-EG';
  document.documentElement.lang = arabic ? 'ar' : 'en';
  document.documentElement.dir = arabic ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-label]').forEach(el => el.setAttribute('aria-label', t(el.dataset.label)));
  document.querySelector('.switch-field').title = t('scanHint');
  document.querySelector('#geminiApiKey').placeholder = t('keyHint');
  for (const option of document.querySelector('#dwellTime').options) {
    option.textContent = option.value + (arabic ? ' مللي ثانية' : ' ms');
  }
  const toggle = document.querySelector('#permissionLanguage');
  toggle.lang = arabic ? 'en' : 'ar';
  toggle.textContent = arabic ? 'English' : 'العربية';
}
