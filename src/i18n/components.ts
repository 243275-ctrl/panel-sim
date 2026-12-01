// Arabic names for the component library (§12 bilingual search).
// Keys are plain strings on purpose: this module must not import store or
// library (library imports THIS for search), keeping the graph acyclic.
// English labels/meta stay in data/library.ts — this file only adds `ar`.

export interface ArName {
  label: string;
  /** optional Arabic meta line (searchable when present) */
  meta?: string;
}

export const AR: Record<string, ArName> = {
  // Power
  source: { label: "مصدر تيار مستمر", meta: "تغذية تحكم24 فولت" },
  "ac-source": { label: "مصدر تيار متردد", meta: "تغذية أحادية الطور" },
  ground: { label: "أرضي", meta: "مرجع PE" },
  "transformer-1p": { label: "محول أحادي الطور", meta: "محول تحكم" },
  "transformer-3p": { label: "محول ثلاثي الطور", meta: "محول قدرة" },
  battery: { label: "بطارية", meta: "تغذية احتياطية" },
  "battery-9v": { label: "بطارية 9 فولت", meta: "خزانة PP3" },
  "battery-aa": { label: "بطارية AA", meta: "خلية 1.5 فولت" },
  "battery-aaa": { label: "بطارية AAA", meta: "خلية 1.5 فولت" },
  "battery-1.5v": { label: "بطارية 1.5 فولت", meta: "خلية مفردة" },
  "coin-cell": { label: "بطارية عملة", meta: "CR2032، 3 فولت" },
  potato: { label: "خلية بطاطا", meta: "بطارية حيوية" },
  lemon: { label: "خلية ليمون", meta: "بطارية حيوية" },
  generator: { label: "مجموعة مولدة", meta: "مولّد" },
  "three-phase-supply": { label: "تغذية ثلاثية الطور", meta: "400 فولت بين الطورين" },
  // Controls
  button: { label: "زر ضغط، مفتوح", meta: "لحظي، يبدأ" },
  "button-nc": { label: "زر ضغط، مغلق", meta: "لحظي، يوقف" },
  estop: { label: "زر طوارئ", meta: "عفريت، مغلق" },
  selector: { label: "مفتاح اختيار", meta: "يدوي / إيقاف / تلقائي" },
  "switch-2way": { label: "مفتاح ثنائي الإمكان", meta: "تبديل إنارة" },
  keyswitch: { label: "مفتاح مفتول", meta: "وضع مقفل" },
  // Indicators
  lamp: { label: "مصباح إشارة، أخضر", meta: "إشارة تشغيل" },
  "lamp-amber": { label: "مصباح إشارة، كهرماني", meta: "إشارة تحذير" },
  buzzer: { label: "جرس صوتي", meta: "إنذار مسموع" },
  beacon: { label: "منارة ضوئية", meta: "برج إشارات" },
  // Switching
  contactor: { label: "كونتاكتور", meta: "3 أطراف رئيسية مفتوحة" },
  "contactor-rev": { label: "كونتاكتور عكسي", meta: "زوج عكسة اتجاه" },
  relay: { label: "مرحّل تحكم", meta: "لحظي عام" },
  "aux-no": { label: "قاطع مساعد، مفتوح", meta: "مرآة كونتاكتور" },
  "aux-nc": { label: "قاطع مساعد، مغلق", meta: "مرآة كونتاكتور" },
  changeover: { label: "مفتاح تبديل", meta: "قاطع SPDT" },
  // Protection
  fuse: { label: "مصهر", meta: "فيوز أسطواني" },
  "breaker-1p": { label: "قاطع أحادي الطور", meta: "قاطع مصغّر" },
  "breaker-3p": { label: "قاطع ثلاثي الطور", meta: "MCCB ثلاثي" },
  mccb: { label: "قاطع MCCB", meta: "قاطع حمل زائد كبير" },
  overload: { label: "حماية حمل زائد", meta: "مرحّل حماية محرك" },
  surge: { label: "مانع صواعق", meta: "SPD النوع2" },
  rccb: { label: "قاطع تيار متبقٍ", meta: "30 مللي أمبير" },
  // Passives
  resistor: { label: "مقاومة", meta: "حمل / مقاسم" },
  capacitor: { label: "مكثف", meta: "ترشيح / معامل" },
  "cap-polar": { label: "مكثّف قطبي", meta: "إلكتروليتي" },
  diode: { label: "دايود", meta: "مقوّم سيليكون" },
  zener: { label: "دايود زينر", meta: "مرجع جهد" },
  inductor: { label: "ملف حثي", meta: "دوبارة" },
  potentiometer: { label: "مقاوم متغيّر", meta: "مقاسم قابل للضبط" },
  thermistor: { label: "مقاومة حرارية", meta: "NTC ضد التيار المفاجئ" },
  "slide-switch": { label: "مفتاح انزلاقي", meta: "تشغيل/إيقاف يدوي" },
  ldr: { label: "مقاومة ضوئية", meta: "LDR — الضوء يقلّل المقاومة" },
  photodiode: { label: "ديود ضوئي", meta: "حساس ضوئي خطي" },
  "ambient-light": { label: "مستشعر إضاءة محيط", meta: "مستوى الإضاءة" },
  "flex-sensor": { label: "مستشعر انحناء", meta: "الانحناء يغيّر المقاومة" },
  "force-sensor": { label: "مستشعر قوة", meta: "ضغط → مقاومة" },
  "ir-sensor": { label: "مستشعر الأشعة تحت الحمراء", meta: "استقبال IR" },
  ultrasonic: { label: "مستشعر فوق صوتي", meta: "قياس المسافة" },
  pir: { label: "مستشعر حركة PIR", meta: "كشف الحركة" },
  "tilt-switch": { label: "مفتاح ميل", meta: "جاذبية، مفتوح" },
  "tilt-switch-2": { label: "مفتاح ميل مغلق", meta: "جاذبية، مغلق" },
  tmp36: { label: "مستشعر حرارة TMP36", meta: "قياس °C" },
  "gas-sensor": { label: "مستشعر غازات", meta: "عتبة ppm" },
  "keypad-4x4": { label: "لوحة مفاتيح 4×4", meta: "مصفوفة مفاتيح" },
  "dip-switch": { label: "مفتاح DIP ثلاثي", meta: "ثلاثة مفاتيح" },
  led: { label: "لمبة LED", meta: "ديود ضوئي5 ملم" },
  "rgb-led": { label: "LED ثلاثي الألوان", meta: "متشترك سالب،3 قنوات" },
  bulb: { label: "مصباح كهربائي", meta: "توتار متوهج" },
  neopixel: { label: "NeoPixel", meta: "بكسل واحد قابل للعنونة" },
  "neopixel-strip": { label: "شريط NeoPixel ×8", meta: "8 بكسلات" },
  servo: { label: "محرك سيرفو", meta: "زاوية0–180°" },
  gearmotor: { label: "محرك بترس", meta: "DC مع علبة تروس" },
  "motor-encoder": { label: "محرك مع مشفر", meta: "AB رباعي الطور" },
  "ir-remote": { label: "ريموت IR", meta: "مرسل بشاشة" },
  seg7: { label: "شاشة7 أجزاء", meta: "شريعة مشتركة سالبة" },
  lcd16x2: { label: "شاشة LCD16×2", meta: "أحرف لاتينية" },
  "breadboard-full": { label: "لوحة توزيع كاملة", meta: "30 صفًا · قضبان طاقة" },
  "breadboard-half": { label: "لوحة توزيع نصف", meta: "15 صفًا · قضبان طاقة" },
  "breadboard-mini": { label: "لوحة توزيع مصغرة", meta: "15 صفًا بلا قضبان" },
  // Motors
  motor: { label: "محرك ثلاثي الطور", meta: "تزامني6/9/12" },
  "motor-1ph": { label: "محرك أحادي الطور", meta: "مع مكثف" },
  "motor-dc": { label: "محرك تيار مستمر", meta: "شنت مشتركة" },
  // Drives
  vfd: { label: "مغيّر تردد", meta: "VFD مع لوحة تحكم" },
  "servo-drive": { label: "محرك سيرفو", meta: "محور حركة" },
  // Instruments
  multimeter: { label: "ملتيميتر", meta: "вольت / أمبير / أوم" },
  clamp: { label: "مقياس تيار مفتّح", meta: "تيار غير تماسكي" },
  voltmeter: { label: "فولتميتر", meta: "لوحة قياس" },
  ammeter: { label: "أمبيرمتر", meta: "لوحة قياس" },
  // Sensors
  pt100: { label: "مجس حرارة Pt100", meta: "RTD مع مُرسِل" },
  "pressure-sensor": { label: "حساس ضغط", meta: "4–20 مللي أمبير" },
  "proximity-sensor": { label: "حساس قرب", meta: "حثّي مفتوح" },
  "photo-sensor": { label: "حساس ضوئي", meta: "شعاعي/استباقي" },
  "level-sensor": { label: "حساس مستوى", meta: "طفالي" },
  "stone-sensor": { label: "حساس حجر", meta: "كشف وجود" },
  "water-flow-sensor": { label: "حساس تدفق مياه", meta: "مراقبة تدفق" },
  "thickness-sensor": { label: "حساس سماكة", meta: "قياس سماكة" },
  // Automation
  plc: { label: "وحدة تحكم منطقية", meta: "PLC مع سلم برامج" },
  "plc-expansion": { label: "وحدة توسعة PLC", meta: "وحدة إدخال/إخراج" },
  "analog-module": { label: "وحدة تناظرية", meta: "0–10 فولت /4–20" },
  "digital-input": { label: "دخل رقمي", meta: "منفصل24 فولت" },
  "digital-output": { label: "خرج رقمي", meta: "منفصل24 فولت" },
  "analog-input": { label: "دخل تناظري", meta: "0–10 فولت /4–20" },
  "analog-output": { label: "خرج تناظري", meta: "0–10 فولت /4–20" },
  // Connection
  "terminal-block": { label: "كعب توصيل", meta: "تمرير" },
  "junction-box": { label: "صندوق وصلات", meta: "4 مخارج" },
  connector: { label: "موصل قابس", meta: "قابس صناعي" },
};
