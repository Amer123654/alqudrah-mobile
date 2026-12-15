/* Al Qudrah Comm Tool – phone version.  VFD parameters only (Amer 2026-12-15); the phone never talks to a device.
   All drive logic is the PC's own Python code running in a worker (worker.js -> mobile_api.py). */
"use strict";
const CFG = window.AQ_CONFIG || { pub: "", stoplist: "", build: "dev", version: "4" };
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast(t("Phone storage is full - save a copy and remove old jobs.")); return false; } },
};

/* ------------------------------------------------------------------ language */
const AR = {
  "Comm Tool · VFD": "Comm Tool · VFD", "Loading the program…": "جاري تحميل البرنامج…",
  "First time only: about 15 MB are downloaded, then it works without internet.": "أول مرة فقط: يتم تنزيل حوالي 15 MB، وبعدها يعمل بدون إنترنت.",
  "Starting Python…": "تشغيل المحرك…", "Loading the VFD data…": "تحميل بيانات VFD…",
  "The program could not start": "تعذّر تشغيل البرنامج", "Try again": "إعادة المحاولة",
  "VFD parameters": "بارامترات VFD", "Choose the drive and the wiring, get every parameter with keypad steps.": "اختر الجهاز والتوصيل، واحصل على كل البارامترات مع خطوات لوحة المفاتيح.",
  "Open job file": "فتح ملف مشروع", "From Dropbox / Files (.aqj.json)": "من Dropbox / الملفات (.aqj.json)",
  "Recent jobs": "المشاريع الأخيرة", "PC version only": "في نسخة الكمبيوتر فقط",
  "Modbus tools": "أدوات Modbus", "BACnet explorer": "مستكشف BACnet", "Device search": "البحث عن الأجهزة",
  "ADFweb gateway": "بوابة ADFweb", "BMS sheets": "جداول BMS", "PLC program → BMS": "برنامج PLC ← BMS", "PLC Builder": "PLC Builder",
  "Network settings": "إعدادات الشبكة", "Available in the PC version only": "متوفر في نسخة الكمبيوتر فقط",
  "The phone never connects to devices. Use Al Qudrah Comm Tool on the PC for this.": "الموبايل لا يتصل بالأجهزة. استخدم Al Qudrah Comm Tool على الكمبيوتر لهذا.",
  "OK": "حسناً", "Cancel": "إلغاء", "Close": "إغلاق", "Delete": "حذف", "Duplicate": "تكرار", "Apply": "تطبيق",
  "VFDs on this phone": "VFDs على هذا الموبايل", "Quick VFDs made on the phone (no job file).": "VFDs سريعة على الموبايل (بدون ملف مشروع).",
  "+ New VFD": "+ VFD جديد", "Save copy / Share": "حفظ نسخة / مشاركة", "No VFD yet.": "لا يوجد أي VFD بعد.",
  "Tap '+ New VFD' to add one.": "اضغط «+ VFD جديد» لإضافة جهاز.", "changed on the phone": "تم التعديل على الموبايل",
  "Remove from phone": "إزالة من الموبايل", "Remove this job from the phone? (the file in Dropbox is not touched)": "إزالة هذا المشروع من الموبايل؟ (الملف في Dropbox لا يتأثر)",
  "Delete this VFD?": "حذف هذا الـ VFD؟", "No model": "بدون موديل", "error(s)": "خطأ",
  "Drive": "الجهاز", "Terminals": "الأطراف", "Run & HAND": "التشغيل واليدوي", "Parameters": "البارامترات",
  "VFD tag": "اسم الـ VFD", "Panel": "اللوحة", "Order code / nameplate": "رمز الطلب / لوحة البيانات", "Find": "بحث",
  "Brand": "الماركة", "Model": "الموديل", "— choose —": "— اختر —", "Ready-made schemes from your projects": "إعدادات جاهزة من مشاريعك",
  "Supply": "التغذية", "Motor nameplate": "لوحة بيانات المحرك", "Power kW": "القدرة kW", "Current A": "التيار A",
  "Voltage V": "الجهد V", "Speed rpm": "السرعة rpm", "Frequency Hz": "التردد Hz", "Max frequency Hz": "أقصى تردد Hz",
  "Accel s": "التسارع s", "Decel s": "التباطؤ s", "Notes": "ملاحظات", "Options": "خيارات",
  "Start with a factory reset (recommended)": "البدء بإعادة ضبط المصنع (يُنصح به)",
  "Output phase loss detection OFF (Schneider - as in Amer's sets)": "إيقاف كشف فقدان طور الخرج (Schneider – كما في إعدادات عامر)",
  "Empty frequency = supply frequency. Current is the most important value.": "إذا تُرك التردد فارغاً يُعتمد تردد التغذية. التيار هو أهم قيمة.",
  "Changing the model clears the terminals of this VFD. Continue?": "تغيير الموديل يمسح أطراف هذا الـ VFD. متابعة؟",
  "Apply this scheme? It replaces the terminals and modes.": "تطبيق هذا الإعداد؟ سيستبدل الأطراف والأوضاع.",
  "No model found for this text.": "لم يتم العثور على موديل لهذا النص.", "Choose the drive model first (tab 1).": "اختر موديل الجهاز أولاً (التبويب 1).",
  "Tap a terminal to choose its function (only what the manual allows).": "اضغط على أي طرف لاختيار وظيفته (فقط ما يسمح به دليل الاستخدام).",
  "Digital inputs": "مداخل رقمية", "Analog inputs": "مداخل تماثلية", "Analog outputs": "مخارج تماثلية", "Relay / digital outputs": "مخارج ريليه / رقمية",
  "Supply / commons": "التغذية / الأطراف المشتركة", "Not used": "غير مستخدم", "Several functions on this input:": "عدة وظائف على هذا المدخل:",
  "Signal": "الإشارة", "code": "كود",
  "AUTO (normal operation, BMS / DDC)": "تلقائي AUTO (التشغيل العادي، BMS / DDC)", "Run / stop from": "التشغيل / الإيقاف من",
  "Terminals (contact)": "الأطراف (كونتاكت)", "Drive keypad (RUN key)": "لوحة مفاتيح الجهاز (زر RUN)", "Speed from": "السرعة من",
  "Analog input (set it on tab 2)": "مدخل تماثلي (يُحدد في التبويب 2)", "Drive keypad (fixed set speed)": "لوحة مفاتيح الجهاز (سرعة ثابتة)",
  "HAND (selector on the panel door)": "يدوي HAND (مفتاح على باب اللوحة)", "HAND run / stop from": "تشغيل / إيقاف اليدوي من",
  "Terminals": "الأطراف", "Drive keypad": "لوحة مفاتيح الجهاز", "Fixed / multi-step speeds (Hz)": "السرعات الثابتة / متعددة الخطوات (Hz)",
  "Speed": "السرعة", "Speed 1 = HAND fixed speed, or multi-speed bit 1 ON.  Speed 2 = bit 2 ON.  Speed 3 = bit 1 + bit 2 ON.":
    "السرعة 1 = سرعة اليدوي الثابتة، أو بت 1 مفعّل. السرعة 2 = بت 2 مفعّل. السرعة 3 = بت 1 + بت 2.",
  "Not possible on": "غير ممكن على", "Choose the HAND method, then set one input as 'HAND' on tab 2.": "اختر طريقة اليدوي، ثم اجعل أحد المداخل «HAND» في التبويب 2.",
  "SITE MODE": "وضع الموقع", "Clear 'done' marks": "مسح علامات «تم»", "Copy as text": "نسخ كنص",
  "FACTORY RESET first (then the parameters)": "إعادة ضبط المصنع أولاً (ثم البارامترات)",
  "OK - no errors": "سليم - لا توجد أخطاء", "Fix the errors - the list is not complete yet": "صحّح الأخطاء – القائمة غير مكتملة بعد",
  "On VFD screen": "على شاشة الجهاز", "Keypad": "لوحة المفاتيح", "Manual": "دليل الاستخدام",
  "Previous": "السابق", "Next": "التالي", "Done ✓": "تم ✓", "All parameters done.": "تم إدخال جميع البارامترات.",
  "Copied": "تم النسخ", "Saved on the phone": "تم الحفظ على الموبايل", "Not a job file (JSON) - choose the .aqj.json file.": "ليس ملف مشروع (JSON) – اختر ملف .aqj.json.",
  "This file has no VFDs yet - you can add them here.": "هذا الملف لا يحتوي على VFDs بعد – يمكنك إضافتها هنا.",
  "Opened": "تم الفتح", "Language": "اللغة", "Licence": "الترخيص", "Contact Al Qudrah": "التواصل مع القدرة", "About": "حول البرنامج",
  "Update the program": "تحديث البرنامج", "Activation": "التفعيل", "This phone is not activated yet.": "هذا الموبايل غير مفعّل بعد.",
  "Phone code": "كود الموبايل", "Send this code to Al Qudrah, then type the activation code you get back.": "أرسل هذا الكود إلى القدرة، ثم اكتب كود التفعيل الذي يصلك.",
  "Copy": "نسخ", "Send by WhatsApp": "إرسال عبر واتساب", "Activation code": "كود التفعيل", "Activate": "تفعيل", "Paste": "لصق",
  "Activated": "تم التفعيل", "This code does not open VFD parameters.": "هذا الكود لا يفتح بارامترات VFD.",
  "Development copy (no activation)": "نسخة تطوير (بدون تفعيل)", "Customer": "العميل", "Valid until": "صالح حتى", "no end date": "بدون تاريخ انتهاء",
  "Code no.": "رقم الكود", "Enter a new code": "إدخال كود جديد", "Checking…": "جاري التحقق…",
  "This licence (no. %s) was stopped by Al Qudrah. Contact Al Qudrah for a new code.": "تم إيقاف هذا الترخيص (رقم %s) من قبل القدرة. تواصل مع القدرة للحصول على كود جديد.",
  "This licence was valid until %s and has ended. Contact Al Qudrah for a new code.": "هذا الترخيص كان صالحاً حتى %s وقد انتهى. تواصل مع القدرة للحصول على كود جديد.",
  "The phone date (%s) is earlier than the last time this program was used (%s). Set the correct date, then open the program again.":
    "تاريخ الموبايل (%s) أقدم من آخر مرة استُخدم فيها البرنامج (%s). اضبط التاريخ الصحيح ثم افتح البرنامج مجدداً.",
  "This licence ends in %s day(s) (on %s).": "ينتهي هذا الترخيص خلال %s يوم (في %s).",
  "Clearing the browser data of this site needs a new phone code.": "مسح بيانات المتصفح لهذا الموقع يحتاج كود موبايل جديد.",
  "Add to Home Screen": "إضافة إلى الشاشة الرئيسية", "Install": "تثبيت",
  "iPhone: tap Share, then 'Add to Home Screen'.  Android: menu ⋮, then 'Install app'.": "آيفون: اضغط مشاركة ثم «إضافة إلى الشاشة الرئيسية». أندرويد: القائمة ⋮ ثم «تثبيت التطبيق».",
  "A new version is ready.": "إصدار جديد جاهز.", "Reload": "إعادة التحميل", "Version": "الإصدار",
  "Phone storage is full - save a copy and remove old jobs.": "ذاكرة الموبايل ممتلئة – احفظ نسخة واحذف المشاريع القديمة.",
  "Save a copy to send it back to the PC (WhatsApp / Dropbox).": "احفظ نسخة لإرجاعها إلى الكمبيوتر (واتساب / Dropbox).",
  "This code is not for this phone, or it was changed. Send this phone's code to Al Qudrah and use the code you get back.":
    "هذا الكود ليس لهذا الموبايل أو تم تغييره. أرسل كود هذا الموبايل إلى القدرة واستخدم الكود الذي يصلك.",
  "This is not a complete activation code - copy the whole code.": "هذا ليس كود تفعيل كاملاً – انسخ الكود كله.",
  "This is not a valid activation code.": "هذا ليس كود تفعيل صحيحاً.",
  "This code is for another version of the program.": "هذا الكود لإصدار آخر من البرنامج.",
  "PDF": "PDF", "PDF (all VFDs)": "PDF (جميع VFDs)", "Making the PDF…": "جاري إنشاء PDF…", "No VFD with a model yet.": "لا يوجد VFD له موديل بعد.",
  "Manual": "دليل الاستخدام", "Open the official manual (internet)": "فتح الدليل الرسمي (إنترنت)",
  "Open my copy on this phone": "فتح نسختي على الموبايل", "Save a copy on this phone (choose the PDF)": "حفظ نسخة على الموبايل (اختر ملف PDF)",
  "Remove the copy from this phone": "إزالة النسخة من الموبايل", "Saved on this phone - opens without internet.": "محفوظ على الموبايل – يفتح بدون إنترنت.",
  "Choose the PDF once from Dropbox / Files; it stays on this phone and opens at site without internet.": "اختر ملف PDF مرة واحدة من Dropbox / الملفات؛ يبقى على الموبايل ويفتح في الموقع بدون إنترنت.",
  "No official link for this model - save your copy on the phone.": "لا يوجد رابط رسمي لهذا الموديل – احفظ نسختك على الموبايل.",
  "Not a PDF file.": "ليس ملف PDF.", "Manuals on this phone": "الأدلة على هذا الموبايل",
  "Unsaved changes on the phone": "تعديلات غير محفوظة على الموبايل", "Job": "المشروع", "VFD": "VFD",
};
let LANG = store.get("aq_lang", (navigator.language || "").startsWith("ar") ? "ar" : "en");
const t = (s, ...a) => { let x = LANG === "ar" && AR[s] ? AR[s] : s; a.forEach((v) => { x = x.replace("%s", v); }); return x; };

/* ------------------------------------------------------------------ Python worker */
let worker, nextId = 1;
const waiting = new Map();
let onProgress = () => {};
function startWorker() {
  worker = new Worker("worker.js", { type: "module" });
  worker.onmessage = (ev) => {
    const m = ev.data;
    if (m.progress) return onProgress(m.progress);
    if (m.fatal) return onProgress("fatal:" + m.fatal);
    const w = waiting.get(m.id);
    if (!w) return;
    waiting.delete(m.id);
    m.ok ? w.res(m.value) : w.rej(new Error(m.error));
  };
}
function py(fn, ...args) {
  return new Promise((res, rej) => { const id = nextId++; waiting.set(id, { res, rej }); worker.postMessage({ id, fn, args }); });
}
const pyj = async (fn, ...args) => JSON.parse(await py(fn, ...args.map((a) => (typeof a === "object" && a !== null ? JSON.stringify(a) : a))));

/* ------------------------------------------------------------------ small UI helpers */
const view = () => $("#view");
let toastTimer;
function toast(msg) { const el = $("#toast"); el.textContent = msg; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 2200); }
function sheet(title, html, onReady) {
  const sh = $("#sheet");
  $(".sheet-card", sh).innerHTML = `<div class="grab"></div><div class="sh-top"><h3>${esc(title)}</h3>
    <button class="btn ghost" data-close style="min-height:38px;padding:6px 12px">${esc(t("Close"))}</button></div>${html}`;
  sh.hidden = false;
  const close = () => { sh.hidden = true; };
  $(".sheet-bg", sh).onclick = close;
  $("[data-close]", sh).onclick = close;
  if (onReady) onReady($(".sheet-card", sh), close);
  return close;
}
function confirmBox(msg) { return Promise.resolve(window.confirm(msg)); }
const ICON = {
  vfd: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><rect x="8" y="6" width="8" height="4" rx="1"/><path d="M9 14h.01M12 14h.01M15 14h.01M9 17h6"/></svg>',
  file: '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
  plug: '<svg viewBox="0 0 24 24"><path d="M9 2v6M15 2v6M7 8h10v4a5 5 0 0 1-10 0zM12 17v5"/></svg>',
  net: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v4M12 11.5L6.5 17M12 11.5l5.5 5.5"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  ladder: '<svg viewBox="0 0 24 24"><path d="M4 4v16M20 4v16M4 8h4M16 8h4M8 6v4M16 6v4M8 8h8M4 16h16"/></svg>',
  pc: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  dots: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
  tick: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>',
};

/* ------------------------------------------------------------------ jobs kept on the phone */
const LOCAL_ID = "phone";
function jobs() { return store.get("aq_jobs", []); }
function saveJobs(list) { return store.set("aq_jobs", list); }
function getJob(id) {
  if (id === LOCAL_ID) {
    const j = store.get("aq_local", null) || { id: LOCAL_ID, name: t("VFDs on this phone"), file: "", data: { name: "Phone VFDs", drives: [] } };
    j.name = t("VFDs on this phone");
    return j;
  }
  return jobs().find((j) => j.id === id);
}
function putJob(job, changed = true) {
  if (changed) job.changed = true;
  job.used = Date.now();
  if (job.id === LOCAL_ID) return store.set("aq_local", job);
  const list = jobs().filter((j) => j.id !== job.id);
  list.unshift(job);
  return saveJobs(list.slice(0, 30));
}

/* ------------------------------------------------------------------ licence (same codes as the PC) */
const LIC = { ok: true, dev: !CFG.pub, lic: null, warn: "", why: "", pcode: "" };
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
async function phoneCode() {
  let raw = store.get("aq_phone_raw", "");
  if (!raw) {
    const b = new Uint8Array(16); crypto.getRandomValues(b);
    raw = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
    store.set("aq_phone_raw", raw);
  }
  return py("phone_code", raw);
}
async function licenceCheck() {
  if (!CFG.pub) { Object.assign(LIC, { ok: true, dev: true }); return LIC; }
  LIC.dev = false;
  LIC.pcode = await phoneCode();
  const code = store.get("aq_code", "");
  if (!code) return Object.assign(LIC, { ok: false, why: t("This phone is not activated yet."), lic: null });
  const r = await pyj("check_code", code, LIC.pcode, CFG.pub);
  if (!r.ok) return Object.assign(LIC, { ok: false, why: codeErr(r.error), lic: null });
  if (!r.vfd) return Object.assign(LIC, { ok: false, why: t("This code does not open VFD parameters."), lic: r.lic });
  LIC.lic = r.lic;
  if (store.get("aq_stopped", []).includes(r.lic.id)) return Object.assign(LIC, { ok: false, why: t("This licence (no. %s) was stopped by Al Qudrah. Contact Al Qudrah for a new code.", r.lic.id) });
  let now = today();
  const last = store.get("aq_last_day", "");
  if (last && now < addDays(last, -1)) return Object.assign(LIC, { ok: false, fatal: true, why: t("The phone date (%s) is earlier than the last time this program was used (%s). Set the correct date, then open the program again.", now, last) });
  if (last && last > now) now = last;
  if (r.lic.end && now > r.lic.end) return Object.assign(LIC, { ok: false, why: t("This licence was valid until %s and has ended. Contact Al Qudrah for a new code.", r.lic.end) });
  store.set("aq_last_day", now);
  LIC.warn = "";
  if (r.lic.end) {
    const left = Math.round((new Date(r.lic.end) - new Date(now)) / 864e5);
    if (left <= 14) LIC.warn = t("This licence ends in %s day(s) (on %s).", left, r.lic.end);
  }
  return Object.assign(LIC, { ok: true, why: "" });
}
function codeErr(e) {
  return t(String(e).replace("this PC, or", "this phone, or").replace("this PC's code", "this phone's code"));
}
async function checkOnline() {
  if (!CFG.pub || !CFG.stoplist || !navigator.onLine) return;
  try {
    const sep = CFG.stoplist.includes("?") ? "&" : "?";
    const res = await fetch(CFG.stoplist + sep + "t=" + Date.now(), { cache: "no-store" });
    if (!res.ok) return;
    const r = await pyj("check_stoplist", await res.text(), CFG.pub);
    if (!r.ok) return;
    const local = store.get("aq_stopped", []);
    const mine = LIC.lic && LIC.lic.id;
    if (mine && LIC.lic.remote && r.ids.includes(mine)) {
      store.set("aq_stopped", Array.from(new Set(local.concat([mine]))));
      await licenceCheck();
      route();
      return;
    }
    const keep = local.filter((x) => r.ids.includes(x));       // taken off the list in Licence Builder
    if (keep.length !== local.length) { store.set("aq_stopped", keep); await licenceCheck(); route(); }
  } catch (e) { /* offline: nothing happens */ }
}

/* ------------------------------------------------------------------ router (phone back button works) */
const go = (h) => { if (location.hash !== h) location.hash = h; else route(); };
window.addEventListener("hashchange", () => route());
let BRANDS = null;
const modelCache = {};
async function modelInfo(id) {
  const k = LANG + ":" + id;
  if (!modelCache[k]) modelCache[k] = await pyj("model_info", id);
  return modelCache[k];
}
function setTop(title, back) {
  $("#topTitle").textContent = title || t("Comm Tool · VFD");
  $("#btnBack").hidden = !back;
}
async function route() {
  if (!READY) return;
  if (!LIC.ok) return viewActivate();
  const p = (location.hash || "#/").slice(2).split("/");
  try {
    if (p[0] === "job" && p[1]) {
      if (p[2] === "vfd" && p[3] != null) return await viewDrive(decodeURIComponent(p[1]), +p[3], +(p[4] || 1));
      return await viewJob(decodeURIComponent(p[1]));
    }
    return viewHome();
  } catch (e) {
    view().innerHTML = `<div class="card"><b>Error</b><p class="small">${esc(e.message)}</p></div>`;
  }
}

/* ------------------------------------------------------------------ home */
function viewHome() {
  setTop("", false);
  const recent = jobs();
  const off = [["Modbus tools", "plug"], ["BACnet explorer", "net"], ["Device search", "search"], ["ADFweb gateway", "net"],
    ["BMS sheets", "grid"], ["PLC program → BMS", "ladder"], ["PLC Builder", "ladder"], ["Network settings", "net"]];
  view().innerHTML = `
    ${LIC.warn ? `<div class="okbar err">${esc(LIC.warn)}</div>` : ""}
    <div class="tiles">
      <button class="tile main" id="tVfd"><span class="ti">${ICON.vfd}</span><b>${esc(t("VFD parameters"))}</b>
        <small>${esc(t("Choose the drive and the wiring, get every parameter with keypad steps."))}</small></button>
      <button class="tile" id="tOpen"><span class="ti">${ICON.file}</span><b>${esc(t("Open job file"))}</b>
        <small>${esc(t("From Dropbox / Files (.aqj.json)"))}</small></button>
      ${off.map(([n, i]) => `<button class="tile off" data-off="${esc(n)}"><span class="ti">${ICON[i]}</span><b>${esc(t(n))}</b><small>${esc(t("PC version only"))}</small></button>`).join("")}
    </div>
    ${recent.length ? `<h2>${esc(t("Recent jobs"))}</h2><div class="list">${recent.map((j) => `
      <button class="row" data-job="${esc(j.id)}"><span class="grow"><div class="t1">${esc(j.name)}</div>
      <div class="t2">${esc(j.file || "")} · ${(j.data.drives || []).length} VFD${j.changed ? " · ● " + esc(t("changed on the phone")) : ""}</div></span>${ICON.chev}</button>`).join("")}</div>` : ""}
    ${standalone() ? "" : `<div class="card flat small"><b>${esc(t("Add to Home Screen"))}</b><div class="muted">${esc(t("iPhone: tap Share, then 'Add to Home Screen'.  Android: menu ⋮, then 'Install app'."))}</div>
      ${installEvt ? `<button class="btn or" id="bInstall" style="margin-top:8px">${esc(t("Install"))}</button>` : ""}</div>`}
    <div class="foot">Al Qudrah Comm Tool ${esc(CFG.version)} · ${esc(t("Version"))} ${esc(CFG.build)}${LIC.dev ? " · " + esc(t("Development copy (no activation)")) : ""}</div>`;
  $("#tVfd").onclick = () => go("#/job/" + LOCAL_ID);
  $("#tOpen").onclick = () => $("#filePick").click();
  view().querySelectorAll("[data-off]").forEach((b) => { b.onclick = () => pcOnly(b.dataset.off); });
  view().querySelectorAll("[data-job]").forEach((b) => { b.onclick = () => go("#/job/" + encodeURIComponent(b.dataset.job)); });
  const bi = $("#bInstall"); if (bi) bi.onclick = async () => { installEvt.prompt(); installEvt = null; };
}
function pcOnly(name) {
  sheet(t(name), `<div class="pc-only"><span class="ti">${ICON.pc}</span><div><b>${esc(t("Available in the PC version only"))}</b>
    <div class="muted small">${esc(t("The phone never connects to devices. Use Al Qudrah Comm Tool on the PC for this."))}</div></div></div>`);
}
const standalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
let installEvt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; });

/* ------------------------------------------------------------------ open a job file */
$("#filePick").addEventListener("change", async (ev) => {
  const f = ev.target.files && ev.target.files[0];
  ev.target.value = "";
  if (!f) return;
  let data;
  try { data = JSON.parse(await f.text()); } catch (e) { return toast(t("Not a job file (JSON) - choose the .aqj.json file.")); }
  if (!data || typeof data !== "object" || Array.isArray(data)) return toast(t("Not a job file (JSON) - choose the .aqj.json file."));
  if (!Array.isArray(data.drives)) data.drives = [];
  data.drives = await Promise.all(data.drives.map((d) => pyj("normalise", d)));
  const stem = f.name.replace(/\.(aqj|qct|vfd)\.json$/i, "").replace(/\.json$/i, "");
  const id = "f-" + stem + "-" + Date.now().toString(36);
  const job = { id, name: data.name || stem, file: f.name, data, changed: false, opened: Date.now() };
  putJob(job, false);
  toast(t("Opened") + ": " + job.name);
  if (!data.drives.length) setTimeout(() => toast(t("This file has no VFDs yet - you can add them here.")), 2300);
  go("#/job/" + encodeURIComponent(id));
});

/* ------------------------------------------------------------------ job: list of VFDs */
async function viewJob(id) {
  const job = getJob(id);
  if (!job) return go("#/");
  setTop(job.name, true);
  const drives = job.data.drives || [];
  const states = await Promise.all(drives.map((d) => pyj("drive_state", d)));
  view().innerHTML = `
    <div class="card"><div class="t1" style="font-weight:800;font-size:17px">${esc(job.name)}</div>
      <div class="muted small">${id === LOCAL_ID ? esc(t("Quick VFDs made on the phone (no job file).")) : `<span class="ltr">${esc(job.file)}</span>` + (job.data.number && !String(job.file).includes(job.data.number) ? " · " + esc(job.data.number) : "")}</div>
      ${job.changed && id !== LOCAL_ID ? `<div class="small" style="color:var(--amber);margin-top:6px">● ${esc(t("Unsaved changes on the phone"))} – ${esc(t("Save a copy to send it back to the PC (WhatsApp / Dropbox)."))}</div>` : ""}
    </div>
    <div class="bar"><button class="btn or" id="bNew">${esc(t("+ New VFD"))}</button>
      <button class="btn ghost" id="bSave">${esc(t("Save copy / Share"))}</button>
      ${drives.length ? `<button class="btn ghost" id="bPdfAll">${esc(t("PDF (all VFDs)"))}</button>` : ""}</div>
    ${drives.length ? `<div class="list">${drives.map((d, i) => {
      const s = states[i];
      const badge = s.ok === null || s.ok === undefined ? `<span class="badge n">${esc(t("No model"))}</span>` : s.ok ? '<span class="badge ok">OK</span>' : `<span class="badge err">${s.errors} ${esc(t("error(s)"))}</span>`;
      return `<div class="row"><button class="row" style="padding:0;border:0" data-i="${i}"><span class="grow">
        <div class="t1">${esc(d.tag || "VFD " + (i + 1))}${d.panel ? ` <span class="muted small">· ${esc(d.panel)}</span>` : ""}</div>
        <div class="t2">${esc(s.model === "?" ? t("No model") : s.model)}</div></span>${badge}</button>
        <button class="iconbtn" style="color:var(--muted)" data-more="${i}">${ICON.dots}</button></div>`;
    }).join("")}</div>` : `<div class="card center" style="min-height:160px"><b>${esc(t("No VFD yet."))}</b><span class="muted">${esc(t("Tap '+ New VFD' to add one."))}</span></div>`}
    ${id !== LOCAL_ID ? `<button class="btn ghost block" id="bRemove" style="margin-top:6px">${esc(t("Remove from phone"))}</button>` : ""}`;
  $("#bNew").onclick = async () => {
    const d = await pyj("new_drive", "");
    d.tag = "VFD-" + String(drives.length + 1).padStart(2, "0");
    job.data.drives = drives.concat([d]);
    putJob(job);
    go(`#/job/${encodeURIComponent(id)}/vfd/${drives.length}/1`);
  };
  $("#bSave").onclick = () => saveCopy(job);
  const bpa = $("#bPdfAll");
  if (bpa) bpa.onclick = async () => { toast(t("Making the PDF…")); await sharePdf(await py("pdf_job", JSON.stringify(jobForPdf(job)), pdfUser()), (job.name || "VFD") + " - VFD parameters.pdf"); };
  view().querySelectorAll("[data-i]").forEach((b) => { b.onclick = () => go(`#/job/${encodeURIComponent(id)}/vfd/${b.dataset.i}/4`); });
  view().querySelectorAll("[data-more]").forEach((b) => {
    b.onclick = () => {
      const i = +b.dataset.more;
      sheet(drives[i].tag || "VFD", `<button class="btn ghost block" id="mDup">${esc(t("Duplicate"))}</button>
        <button class="btn block" id="mDel" style="margin-top:8px;background:var(--red)">${esc(t("Delete"))}</button>`, (card, close) => {
        $("#mDup", card).onclick = () => { const c = JSON.parse(JSON.stringify(drives[i])); c.tag = (c.tag || "VFD") + " (2)"; c.done = {}; drives.splice(i + 1, 0, c); job.data.drives = drives; putJob(job); close(); route(); };
        $("#mDel", card).onclick = async () => { if (!(await confirmBox(t("Delete this VFD?")))) return; drives.splice(i, 1); job.data.drives = drives; putJob(job); close(); route(); };
      });
    };
  });
  const br = $("#bRemove");
  if (br) br.onclick = async () => { if (!(await confirmBox(t("Remove this job from the phone? (the file in Dropbox is not touched)")))) return; saveJobs(jobs().filter((j) => j.id !== id)); go("#/"); };
}
async function saveCopy(job) {
  const data = Object.assign({}, job.data);
  data.modified = new Date().toISOString().slice(0, 19);
  data.modified_by = (data.modified_by && !String(data.modified_by).includes("(phone)") ? data.modified_by + " " : "") + "(phone)";
  if (!data.name) data.name = job.name;
  const stem = (job.file || "Phone VFDs").replace(/\.(aqj|qct|vfd)\.json$/i, "").replace(/\.json$/i, "");
  const name = stem.replace(/[^\p{L}\p{N} ._-]/gu, " ").trim() + ".aqj.json";
  const text = JSON.stringify(data, null, 2);
  const file = new File([text], name, { type: "application/json" });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: name });
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }
    job.changed = false; putJob(job, false);
    toast(name);
  } catch (e) { if (e.name !== "AbortError") toast(e.message); }
}

async function sharePdf(b64, name) {
  if (!b64) return toast(t("No VFD with a model yet."));
  const bin = atob(b64); const u8 = new Uint8Array(bin.length);
  for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k);
  const file = new File([u8], name.replace(/[^\p{L}\p{N} ._-]/gu, " ").replace(/\s+/g, " ").trim(), { type: "application/pdf" });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: file.name });
    else { const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  } catch (e) { if (e.name !== "AbortError") toast(e.message); }
}
const pdfUser = () => "phone";
const jobForPdf = (job) => Object.assign({}, job.data, { name: job.data.name || job.name });

/* ------------------------------------------------------------------ manuals: official link, or the user's own copy kept
   on this phone (IndexedDB) - vendor PDFs are never put on the public site */
let MANUALS = null;
async function manualsList() {
  if (!MANUALS) { try { MANUALS = await (await fetch("manuals.json")).json(); } catch (e) { MANUALS = {}; } }
  return MANUALS;
}
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open("aq-manuals", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("pdf");
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function idbDo(mode, fn) {
  const db = await idb();
  return new Promise((res, rej) => {
    const tx = db.transaction("pdf", mode); const st = tx.objectStore("pdf"); const q = fn(st);
    tx.oncomplete = () => res(q && q.result); tx.onerror = () => rej(tx.error);
  });
}
const manualGet = (id) => idbDo("readonly", (st) => st.get(id));
const manualPut = (id, v) => idbDo("readwrite", (st) => st.put(v, id));
const manualDel = (id) => idbDo("readwrite", (st) => st.delete(id));
function openBlob(blob) {
  const url = URL.createObjectURL(blob);
  const w = window.open(url, "_blank");
  if (!w) { const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); }
  setTimeout(() => URL.revokeObjectURL(url), 120000);
}
async function manualSheet(mid, title) {
  const list = await manualsList();
  const info = list[mid] || { link: "", manual: "" };
  let saved = null;
  try { saved = await manualGet(mid); } catch (e) { saved = null; }
  sheet(t("Manual") + " · " + title, `
    <div class="small muted" style="margin-bottom:10px" dir="ltr">${esc(info.manual)}</div>
    ${saved ? `<button class="btn or block" id="mOpenMine">${esc(t("Open my copy on this phone"))}</button>
      <div class="small" style="color:var(--green);margin:6px 2px 10px">✓ ${esc(t("Saved on this phone - opens without internet."))} <span class="ltr">(${esc(saved.name)}, ${(saved.size / 1048576).toFixed(1)} MB)</span></div>` : ""}
    ${info.link ? `<a class="btn ${saved ? "ghost" : "or"} block" style="text-decoration:none;margin-bottom:8px" href="${esc(info.link)}" target="_blank" rel="noopener">${esc(t("Open the official manual (internet)"))}</a>`
      : `<div class="small muted" style="margin-bottom:8px">${esc(t("No official link for this model - save your copy on the phone."))}</div>`}
    <label class="btn ghost block" style="margin-bottom:6px">${esc(t("Save a copy on this phone (choose the PDF)"))}<input type="file" id="mPick" accept="application/pdf,.pdf" hidden></label>
    <div class="small muted">${esc(t("Choose the PDF once from Dropbox / Files; it stays on this phone and opens at site without internet."))}</div>
    ${saved ? `<button class="btn ghost block" id="mDelMine" style="margin-top:10px;color:var(--red)">${esc(t("Remove the copy from this phone"))}</button>` : ""}`, (card, close) => {
    const om = $("#mOpenMine", card); if (om) om.onclick = () => openBlob(saved.blob);
    const dm = $("#mDelMine", card); if (dm) dm.onclick = async () => { await manualDel(mid); close(); manualSheet(mid, title); };
    $("#mPick", card).onchange = async (ev) => {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      const head = new Uint8Array(await f.slice(0, 5).arrayBuffer());
      if (String.fromCharCode(...head) !== "%PDF-") return toast(t("Not a PDF file."));
      if (navigator.storage && navigator.storage.persist) { try { await navigator.storage.persist(); } catch (e) { /* ignore */ } }
      try { await manualPut(mid, { name: f.name, size: f.size, blob: new Blob([await f.arrayBuffer()], { type: "application/pdf" }) }); }
      catch (e) { return toast(t("Phone storage is full - save a copy and remove old jobs.")); }
      toast(t("Saved on this phone - opens without internet."));
      close(); manualSheet(mid, title);
    };
  });
}

/* ------------------------------------------------------------------ one VFD (4 tabs at the top) */
let CUR = null;          // {job, i, d, tab}
function saveDrive() { CUR.job.data.drives[CUR.i] = CUR.d; putJob(CUR.job); }
async function viewDrive(id, i, tab) {
  const job = getJob(id);
  if (!job || !job.data.drives || !job.data.drives[i]) return go("#/job/" + encodeURIComponent(id));
  CUR = { job, i, d: job.data.drives[i], tab };
  setTop((CUR.d.tag || "VFD") + (CUR.d.panel ? " · " + CUR.d.panel : ""), true);
  const tabs = [[1, "Drive"], [2, "Terminals"], [3, "Run & HAND"], [4, "Parameters"]];
  view().innerHTML = `<div class="tabs">${tabs.map(([n, s]) => `<button data-tab="${n}" class="${n === tab ? "on" : ""}"><span class="n">${n}</span>${esc(t(s))}</button>`).join("")}</div><div id="tabBody"></div>`;
  view().querySelectorAll("[data-tab]").forEach((b) => { b.onclick = () => go(`#/job/${encodeURIComponent(id)}/vfd/${i}/${b.dataset.tab}`); });
  const body = $("#tabBody");
  if (!CUR.d.model && tab !== 1) {
    body.innerHTML = `<div class="card center" style="min-height:140px"><b>${esc(t("Choose the drive model first (tab 1)."))}</b>
      <button class="btn or" id="toT1">1 · ${esc(t("Drive"))}</button></div>`;
    $("#toT1").onclick = () => go(`#/job/${encodeURIComponent(id)}/vfd/${i}/1`);
    return;
  }
  if (tab === 1) return tabDrive(body);
  if (tab === 2) return tabTerminals(body);
  if (tab === 3) return tabModes(body);
  return tabParams(body);
}

/* tab 1: drive & motor */
async function tabDrive(body) {
  const d = CUR.d;
  if (!BRANDS) BRANDS = await pyj("brands");
  const info = d.model ? await modelInfo(d.model) : null;
  const brand = CUR.brandPick || (info ? info.brand : "");
  const bm = BRANDS.find((b) => b.brand === brand);
  const f = (k, label, type = "text", obj = d) => `<label class="f"><span>${esc(t(label))}</span><input data-k="${k}" ${obj === d.motor ? 'data-m="1"' : ""} type="${type}" inputmode="${type === "number" ? "decimal" : "text"}" value="${esc(obj[k] || "")}"></label>`;
  body.innerHTML = `
    <div class="card">
      <div class="grid2">${f("tag", "VFD tag")}${f("panel", "Panel")}</div>
      <label class="f"><span>${esc(t("Order code / nameplate"))}</span><div style="display:flex;gap:8px"><input id="code" class="ltr" value="${esc(d.drive_code || "")}" placeholder="VFD110CP43B-21 / ATV212HU75N4">
        <button class="btn" id="bFind" style="flex:none">${esc(t("Find"))}</button></div></label>
      <div id="found"></div>
      <div class="grid2">
        <label class="f"><span>${esc(t("Brand"))}</span><select id="selBrand"><option value="">${esc(t("— choose —"))}</option>${BRANDS.map((b) => `<option ${b.brand === brand ? "selected" : ""}>${esc(b.brand)}</option>`).join("")}</select></label>
        <label class="f"><span>${esc(t("Model"))}</span><select id="selModel"><option value="">${esc(t("— choose —"))}</option>${(bm ? bm.models : []).map((m) => `<option value="${esc(m.id)}" ${m.id === d.model ? "selected" : ""}>${esc(m.name)}</option>`).join("")}</select></label>
      </div>
      ${info ? `<div class="small muted">${esc(t("Manual"))}: ${esc(info.manual)}<br>${esc(t("Keypad"))}: ${esc(info.keypad)}<br>${esc(info.status_text)}</div>
        <button class="btn ghost block" id="bManual" style="margin-top:10px">📘 ${esc(t("Manual"))}</button>` : ""}
    </div>
    ${info && info.presets.length ? `<div class="card"><label class="f"><span>${esc(t("Ready-made schemes from your projects"))}</span>
      <select id="selPreset"><option value="">${esc(t("— choose —"))}</option>${info.presets.map((p) => `<option value="${p.i}" ${d.preset === p.name ? "selected" : ""}>${esc(p.name)} [${p.status === "tested" ? "tested" : "manual"}]</option>`).join("")}</select></label>
      <button class="btn ghost block" id="bPreset">${esc(t("Apply"))}</button></div>` : ""}
    <div class="card">
      <h2 style="margin-top:0">${esc(t("Motor nameplate"))}</h2>
      <label class="f"><span>${esc(t("Supply"))}</span><div class="seg" id="segHz"><button data-hz="50" class="${+d.line_hz !== 60 ? "on" : ""}">50 Hz</button><button data-hz="60" class="${+d.line_hz === 60 ? "on" : ""}">60 Hz</button></div></label>
      <div class="grid2">${f("kw", "Power kW", "number", d.motor)}${f("amps", "Current A", "number", d.motor)}${f("volts", "Voltage V", "number", d.motor)}${f("rpm", "Speed rpm", "number", d.motor)}</div>
      ${f("hz", "Frequency Hz", "number", d.motor)}
      <div class="small muted">${esc(t("Empty frequency = supply frequency. Current is the most important value."))}</div>
      <div class="grid3" style="margin-top:10px">${f("max_hz", "Max frequency Hz", "number")}${f("accel", "Accel s", "number")}${f("decel", "Decel s", "number")}</div>
    </div>
    <div class="card"><h2 style="margin-top:0">${esc(t("Options"))}</h2>
      <label class="check"><input type="checkbox" id="optReset" ${d.opts.reset !== false ? "checked" : ""}><span>${esc(t("Start with a factory reset (recommended)"))}</span></label>
      ${brand.toLowerCase().includes("schneider") ? `<label class="check"><input type="checkbox" id="optPhase" ${d.opts.phase_loss_off ? "checked" : ""}><span>${esc(t("Output phase loss detection OFF (Schneider - as in Amer's sets)"))}</span></label>` : ""}
      <label class="f" style="margin-top:6px"><span>${esc(t("Notes"))}</span><textarea id="notes" rows="2">${esc(d.notes || "")}</textarea></label>
    </div>`;
  body.querySelectorAll("input[data-k]").forEach((inp) => {
    inp.oninput = () => { (inp.dataset.m ? d.motor : d)[inp.dataset.k] = inp.value.trim(); saveDrive(); if (inp.dataset.k === "tag" || inp.dataset.k === "panel") setTop((d.tag || "VFD") + (d.panel ? " · " + d.panel : ""), true); };
  });
  $("#code").oninput = (e) => { d.drive_code = e.target.value.trim(); saveDrive(); };
  const bm2 = $("#bManual"); if (bm2) bm2.onclick = () => manualSheet(d.model, info.name);
  $("#notes").oninput = (e) => { d.notes = e.target.value; saveDrive(); };
  $("#optReset").onchange = (e) => { d.opts.reset = e.target.checked; saveDrive(); };
  const op = $("#optPhase"); if (op) op.onchange = (e) => { d.opts.phase_loss_off = e.target.checked; saveDrive(); };
  body.querySelectorAll("[data-hz]").forEach((b) => { b.onclick = () => { d.line_hz = +b.dataset.hz; saveDrive(); tabDrive(body); }; });
  $("#selBrand").onchange = (e) => {             // the model stays until a model of the new brand is chosen
    CUR.brandPick = e.target.value;
    tabDrive(body).then(() => { const m = $("#selModel"); if (m && (!info || info.brand !== CUR.brandPick)) m.value = ""; });
  };
  $("#selModel").onchange = async (e) => setModel(e.target.value, body);
  $("#bFind").onclick = async () => {
    const r = await pyj("find_model", $("#code").value);
    const box = $("#found");
    if (!r.length) { box.innerHTML = `<div class="small" style="color:var(--red);margin-bottom:8px">${esc(t("No model found for this text."))}</div>`; return; }
    box.innerHTML = r.map((m) => `<button class="radio ${m.id === d.model ? "on" : ""}" data-mid="${esc(m.id)}"><span class="dot"></span><span><b>${esc(m.name)}</b><br><span class="small muted ltr">${esc(m.match)}</span></span></button>`).join("");
    box.querySelectorAll("[data-mid]").forEach((b) => { b.onclick = () => setModel(b.dataset.mid, body); });
  };
  const bp = $("#bPreset");
  if (bp) bp.onclick = async () => {
    const v = $("#selPreset").value;
    if (v === "") return;
    if ((Object.keys(d.terms || {}).length) && !(await confirmBox(t("Apply this scheme? It replaces the terminals and modes.")))) return;
    CUR.d = await pyj("apply_preset", d, v); saveDrive(); toast(t("Apply") + " ✓"); tabDrive(body);
  };
}
async function setModel(mid, body) {
  const d = CUR.d;
  if (mid === d.model) return;
  if (Object.keys(d.terms || {}).length && d.model && !(await confirmBox(t("Changing the model clears the terminals of this VFD. Continue?")))) { tabDrive(body); return; }
  CUR.brandPick = "";
  Object.assign(d, { model: mid, terms: {}, terms2: {}, ai_type: {}, ao_type: {}, preset: "", done: {} });
  CUR.d = await pyj("normalise", d);
  saveDrive();
  tabDrive(body);
}

/* tab 2: terminals */
async function tabTerminals(body) {
  const rows = await pyj("terminal_rows", CUR.d);
  const groups = [["DI", "Digital inputs"], ["AI", "Analog inputs"], ["AO", "Analog outputs"], ["RO", "Relay / digital outputs"]];
  const pwr = rows.filter((r) => r.kind === "PWR").map((r) => r.label);
  body.innerHTML = `<div class="small muted" style="margin:0 4px 10px">${esc(t("Tap a terminal to choose its function (only what the manual allows)."))}</div>
    ${groups.map(([k, name]) => {
      const rs = rows.filter((r) => r.kind === k);
      if (!rs.length) return "";
      return `<div class="tgrp"><div class="h">${esc(t(name))}</div><div class="list">${rs.map((r) => `
        <button class="row term ${r.funcs.length ? "used" : "free"} ${r.funcs.length > 1 ? "combo" : ""}" data-tid="${esc(r.id)}">
          <span class="tid ltr">${esc(r.label)}</span><span class="grow"><div class="fn">${esc(r.funcs.length ? r.text : t("Not used"))}</div>
          ${r.signal ? `<div class="t2 ltr">${esc(r.signal)}</div>` : ""}</span>${ICON.chev}</button>`).join("")}</div></div>`;
    }).join("")}
    ${pwr.length ? `<div class="small muted" style="margin:0 4px">${esc(t("Supply / commons"))}: <span class="ltr">${esc(pwr.join(", "))}</span></div>` : ""}`;
  body.querySelectorAll("[data-tid]").forEach((b) => { b.onclick = () => termSheet(b.dataset.tid, body); });
}
async function termSheet(tid, body) {
  const m = await pyj("term_menu", CUR.d, tid);
  if (!m) return;
  const cur = m.current;
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const opt = (funcs, label, code) => `<button class="radio ${same(cur, funcs) ? "on" : ""}" data-f='${esc(JSON.stringify(funcs))}'><span class="dot"></span><span>${esc(label)}</span>${code !== "" && code != null ? `<span class="code">${esc(t("code"))} ${esc(code)}</span>` : ""}</button>`;
  const html = `<div class="small muted" style="margin-bottom:8px">${esc(m.kind_text)}</div>
    ${opt([], t("Not used"))}
    ${m.options.map((o) => opt([o.f], o.label)).join("")}
    ${m.combos.length ? `<h2>${esc(t("Several functions on this input:"))}</h2>${m.combos.map((c) => opt(c.funcs, c.label, c.code)).join("")}
      ${m.combo_note ? `<div class="small muted">${esc(m.combo_note)}</div>` : ""}` : ""}
    ${m.note ? `<div class="small muted" style="margin-top:8px">${esc(m.note)}</div>` : ""}
    ${m.types.length > 1 && cur.length ? `<h2>${esc(t("Signal"))}</h2><div class="seg">${m.types.map((ty) => `<button data-ty="${esc(ty)}" class="${ty === m.type ? "on" : ""}">${esc(ty)}</button>`).join("")}</div>` : ""}`;
  sheet(m.label, html, (card, close) => {
    card.querySelectorAll("[data-f]").forEach((b) => {
      b.onclick = async () => { CUR.d = await pyj("set_term", CUR.d, tid, b.dataset.f); saveDrive(); close(); tabTerminals(body); };
    });
    card.querySelectorAll("[data-ty]").forEach((b) => {
      b.onclick = async () => { CUR.d = await pyj("set_type", CUR.d, m.type_key, tid, b.dataset.ty); saveDrive(); close(); tabTerminals(body); };
    });
  });
}

/* tab 3: run, speed & HAND */
async function tabModes(body) {
  const d = CUR.d;
  const [mc, info] = await Promise.all([pyj("mode_choices", d), modelInfo(d.model)]);
  const rb = (key, val, label) => {
    const on = String(d[key]) === val;
    if (!on && !mc.ok[key + ":" + val]) return "";
    return `<button class="radio ${on ? "on" : ""}" data-key="${key}" data-val="${val}"><span class="dot"></span><span>${esc(label)}</span></button>`;
  };
  body.innerHTML = `
    <div class="card"><h2 style="margin-top:0">${esc(t("AUTO (normal operation, BMS / DDC)"))}</h2>
      <div class="small muted" style="margin:0 2px 6px">${esc(t("Run / stop from"))}</div>
      ${rb("run_auto", "terminals", t("Terminals (contact)"))}${rb("run_auto", "keypad", t("Drive keypad (RUN key)"))}
      <div class="small muted" style="margin:8px 2px 6px">${esc(t("Speed from"))}</div>
      ${rb("speed_auto", "ai", t("Analog input (set it on tab 2)"))}${rb("speed_auto", "keypad", t("Drive keypad (fixed set speed)"))}
    </div>
    <div class="card"><h2 style="margin-top:0">${esc(t("HAND (selector on the panel door)"))}</h2>
      ${["none", "keypad", "ai", "preset"].map((k) => rb("hand", k, info.hand_all[k])).join("")}
      <div class="small muted" style="margin:8px 2px 6px">${esc(t("HAND run / stop from"))}</div>
      ${rb("hand_run", "terminals", t("Terminals"))}${rb("hand_run", "keypad", t("Drive keypad"))}
      <div class="small muted">${mc.missing.length ? esc(t("Not possible on") + " " + info.name + ": " + mc.missing.join("; ") + ".") : esc(t("Choose the HAND method, then set one input as 'HAND' on tab 2."))}</div>
    </div>
    <div class="card"><h2 style="margin-top:0">${esc(t("Fixed / multi-step speeds (Hz)"))}</h2>
      <div class="grid3">${[0, 1, 2].map((k) => `<label class="f"><span>${esc(t("Speed"))} ${k + 1}</span><input type="number" inputmode="decimal" data-p="${k}" value="${esc(d.presets[k] || "")}"></label>`).join("")}</div>
      <div class="small muted">${esc(t("Speed 1 = HAND fixed speed, or multi-speed bit 1 ON.  Speed 2 = bit 2 ON.  Speed 3 = bit 1 + bit 2 ON."))}</div>
    </div>`;
  body.querySelectorAll("[data-key]").forEach((b) => {
    b.onclick = async () => { CUR.d = await pyj("set_mode", CUR.d, b.dataset.key, b.dataset.val); saveDrive(); tabModes(body); };
  });
  let tmr;
  body.querySelectorAll("[data-p]").forEach((inp) => {
    inp.oninput = () => {
      d.presets[+inp.dataset.p] = inp.value.trim(); saveDrive();
      clearTimeout(tmr); tmr = setTimeout(async () => { const fresh = await pyj("mode_choices", CUR.d); if (JSON.stringify(fresh.ok) !== JSON.stringify(mc.ok)) tabModes(body); }, 700);
    };
  });
}

/* tab 4: parameters */
async function tabParams(body) {
  const d = CUR.d;
  body.innerHTML = `<div class="center" style="min-height:120px"><div class="spin"></div></div>`;
  const [r, lab, info] = await Promise.all([pyj("build", d), pyj("labels"), modelInfo(d.model)]);
  CUR.res = r;
  const L = (k) => lab[k] || k;
  const iss = r.issues.map(([lv, txt]) => `<div class="iss ${lv}"><b>${esc(L({ error: "ERROR: ", warn: "CHECK: ", info: "Note: " }[lv]).trim())}</b><span dir="auto">${esc(txt)}</span></div>`)
    .concat(r.hardware.map((h) => `<div class="iss hw"><b>${esc(L("ON THE DRIVE: ").trim())}</b><span dir="auto">${esc(h)}</span></div>`)).join("");
  body.innerHTML = `
    <div class="okbar ${r.ok ? "ok" : "err"}">${r.ok ? ICON.tick : "!"} ${esc(r.ok ? t("OK - no errors") : t("Fix the errors - the list is not complete yet"))}</div>
    <div class="bar"><button class="btn or" id="bSite" ${r.steps.length ? "" : "disabled"}>${esc(t("SITE MODE"))} ›</button>
      <button class="btn ghost" id="bPdf">${esc(t("PDF"))}</button>
      <button class="btn ghost" id="bMan">📘 ${esc(t("Manual"))}</button>
      <button class="btn ghost" id="bCopy">${esc(t("Copy as text"))}</button></div>
    <label class="check card" style="padding:10px 12px;border:2px solid var(--orange)"><input type="checkbox" id="optReset2" ${d.opts.reset !== false ? "checked" : ""}><b>${esc(t("FACTORY RESET first (then the parameters)"))}</b></label>
    ${iss ? `<div class="issues">${iss}</div>` : ""}
    <div class="small muted" style="margin:0 4px 10px">${esc(t("Keypad"))}: ${esc(r.keypad)} · ${esc(r.status_text)}</div>
    ${info.general_nav && info.general_nav.length ? `<div class="card flat small ltr">${info.general_nav.map(esc).join("<br>")}</div>` : ""}
    ${r.steps.map((s, i) => `<div class="par ${s.warn ? "warn" : ""} ${s.done ? "done" : ""}" data-i="${i}">
      <div class="hd"><span class="num">${i + 1}</span><span class="code ltr">${esc(s.code)}</span><span class="val ltr">${esc(s.value)}</span>
        <button class="tick" data-tick="${i}" aria-label="done">${ICON.tick}</button></div>
      <div class="sec">${esc(s.section_text)}</div>
      <div class="scr">${esc(t("On VFD screen"))}: <span class="ltr">${esc(s.screen)}</span></div>
      ${s.meaning || s.note ? `<div class="mean ltr" style="text-align:start">${esc(s.meaning)}${s.note ? ` <span class="muted">(${esc(s.note)})</span>` : ""}</div>` : ""}
      ${s.warn ? `<div class="w ltr">${esc(s.warn)}</div>` : ""}
      ${s.nav.length ? `<div class="nav">${s.nav.map(esc).join("  ›  ")}</div>` : ""}
    </div>`).join("")}
    ${r.steps.some((s) => s.done) ? `<button class="btn ghost block" id="bClear">${esc(t("Clear 'done' marks"))}</button>` : ""}`;
  $("#optReset2").onchange = (e) => { d.opts.reset = e.target.checked; saveDrive(); tabParams(body); };
  $("#bSite").onclick = () => siteMode(0);
  $("#bCopy").onclick = () => copyText(r);
  $("#bMan").onclick = () => manualSheet(d.model, info.name);
  $("#bPdf").onclick = async () => { toast(t("Making the PDF…")); await sharePdf(await py("pdf_drive", JSON.stringify(jobForPdf(CUR.job)), JSON.stringify(d), pdfUser()), [d.panel, d.tag || "VFD"].filter(Boolean).join(" ") + " - parameters.pdf"); };
  body.querySelectorAll("[data-tick]").forEach((b) => {
    b.onclick = (e) => {
      e.stopPropagation();
      const s = r.steps[+b.dataset.tick];
      s.done = !s.done;
      if (s.done) d.done[s.key] = true; else delete d.done[s.key];
      saveDrive();
      b.closest(".par").classList.toggle("done", s.done);
    };
  });
  body.querySelectorAll(".par").forEach((p) => { p.onclick = () => siteMode(+p.dataset.i); });
  const bc = $("#bClear"); if (bc) bc.onclick = () => { d.done = {}; saveDrive(); tabParams(body); };
}
function copyText(r) {
  const d = CUR.d;
  const lines = [`${d.tag || "VFD"}${d.panel ? " / " + d.panel : ""} - ${d.model}`, ""];
  r.steps.forEach((s, i) => lines.push(`${i + 1}. ${s.code} = ${s.value}   ${s.meaning || ""}`.trim()));
  const txt = lines.join("\n");
  (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast(t("Copied")), () => {
    sheet(t("Copy as text"), `<textarea rows="14" class="ltr">${esc(txt)}</textarea>`);
  });
}

/* site mode: one parameter per screen, big text, buttons at the top AND the bottom */
function siteMode(start) {
  const r = CUR.res, d = CUR.d;
  if (!r || !r.steps.length) return;
  let i = Math.max(0, Math.min(start, r.steps.length - 1));
  const el = document.createElement("div");
  el.className = "site";
  document.body.appendChild(el);
  history.pushState({ site: 1 }, "");
  const close = () => { el.remove(); window.removeEventListener("popstate", onPop); tabParams($("#tabBody")); };
  const onPop = () => close();
  window.addEventListener("popstate", onPop);
  const draw = () => {
    const s = r.steps[i];
    const n = r.steps.length;
    el.innerHTML = `
      <div class="sbar"><button class="btn ghost" data-a="close">${esc(t("Close"))}</button>
        <div class="prog"><i style="width:${((i + 1) / n) * 100}%"></i></div><b class="ltr">${i + 1} / ${n}</b></div>
      <div class="sbar" style="margin-top:8px"><button class="btn ghost" data-a="prev" ${i ? "" : "disabled"} style="flex:1">‹ ${esc(t("Previous"))}</button>
        <button class="btn or" data-a="done" style="flex:1.4">${esc(t("Done ✓"))} ›</button></div>
      <div class="big">
        <div class="small muted">${esc(s.section_text)}</div>
        <div class="c ltr">${esc(s.code)}</div>
        <div class="v ltr">${esc(s.value)}</div>
        <div class="muted">${esc(t("On VFD screen"))}: <b class="ltr">${esc(s.screen)}</b></div>
        ${s.meaning ? `<div class="ltr">${esc(s.meaning)}${s.note ? ` <span class="muted">(${esc(s.note)})</span>` : ""}</div>` : ""}
        ${s.warn ? `<div class="ltr" style="color:var(--amber)">${esc(s.warn)}</div>` : ""}
        ${s.nav.length ? `<div class="nav">${s.nav.map(esc).join("<br>› ")}</div>` : ""}
        ${s.done ? `<div class="badge ok" style="align-self:center">✓</div>` : ""}
      </div>
      <div class="sbar"><button class="btn ghost" data-a="prev" ${i ? "" : "disabled"} style="flex:1">‹ ${esc(t("Previous"))}</button>
        <button class="btn ghost" data-a="next" ${i < n - 1 ? "" : "disabled"} style="flex:1">${esc(t("Next"))} ›</button></div>`;
    el.querySelectorAll("[data-a]").forEach((b) => {
      b.onclick = () => {
        const a = b.dataset.a;
        if (a === "close") return history.back();
        if (a === "prev" && i > 0) i--;
        if (a === "next" && i < n - 1) i++;
        if (a === "done") {
          s.done = true; d.done[s.key] = true; saveDrive();
          if (i < n - 1) i++; else { toast(t("All parameters done.")); return history.back(); }
        }
        draw();
      };
    });
  };
  draw();
}

/* ------------------------------------------------------------------ activation screen */
function viewActivate() {
  setTop(t("Activation"), false);
  const L = LIC.lic;
  view().innerHTML = `
    <div class="card" style="text-align:center">
      <img src="icons/icon-192.png" alt="" style="width:64px;height:64px;border-radius:50%">
      <h2 style="margin:8px 0 4px">${esc(t("Activation"))}</h2>
      <div style="color:var(--red);font-weight:600">${esc(LIC.why)}</div>
    </div>
    ${LIC.fatal ? "" : `<div class="card">
      <div class="small muted" style="margin-bottom:6px">${esc(t("Phone code"))}</div>
      <div class="code-box">${esc(LIC.pcode)}</div>
      <div class="small muted" style="margin:8px 0">${esc(t("Send this code to Al Qudrah, then type the activation code you get back."))}</div>
      <div class="bar"><button class="btn ghost" id="bCopyPc">${esc(t("Copy"))}</button>
        <a class="btn" style="text-decoration:none;background:#1E9E58" target="_blank" rel="noopener"
          href="https://wa.me/971547830208?text=${encodeURIComponent("Al Qudrah Comm Tool (phone) - " + t("Phone code") + ": " + LIC.pcode)}">${esc(t("Send by WhatsApp"))}</a></div>
      <label class="f"><span>${esc(t("Activation code"))}</span><textarea id="actCode" rows="4" class="ltr" spellcheck="false" autocapitalize="characters"></textarea></label>
      <div class="bar"><button class="btn ghost" id="bPaste">${esc(t("Paste"))}</button><button class="btn or" id="bAct">${esc(t("Activate"))}</button></div>
      <div class="small muted">${esc(t("Clearing the browser data of this site needs a new phone code."))}</div>
    </div>`}
    <div class="foot">Al Qudrah Switchgear Ind. L.L.C · +971 6 536 0602 · info@QSGind.com${L ? " · " + esc(t("Code no.")) + " " + esc(L.id) : ""}</div>`;
  if (LIC.fatal) return;
  $("#bCopyPc").onclick = () => navigator.clipboard && navigator.clipboard.writeText(LIC.pcode).then(() => toast(t("Copied")));
  $("#bPaste").onclick = async () => { try { $("#actCode").value = await navigator.clipboard.readText(); } catch (e) { $("#actCode").focus(); } };
  $("#bAct").onclick = async () => {
    const code = $("#actCode").value.trim();
    if (!code) return;
    $("#bAct").disabled = true; $("#bAct").textContent = t("Checking…");
    const r = await pyj("check_code", code, LIC.pcode, CFG.pub);
    if (r.ok && r.vfd) {
      store.set("aq_code", code);
      const stopped = store.get("aq_stopped", []).filter((x) => x !== r.lic.id);   // a re-issued code with the same number stays stopped by the list
      store.set("aq_stopped", stopped);
      await licenceCheck();
      if (LIC.ok) { toast(t("Activated")); checkOnline(); return go("#/"); }
    } else {
      LIC.why = r.ok ? t("This code does not open VFD parameters.") : codeErr(r.error);
    }
    viewActivate();
  };
}

/* ------------------------------------------------------------------ top menu */
$("#btnBack").onclick = () => history.length > 1 ? history.back() : go("#/");
$("#btnLang").onclick = async () => setLang(LANG === "ar" ? "en" : "ar");
async function setLang(l) {
  LANG = l; store.set("aq_lang", l);
  document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
  $("#btnLang").textContent = l === "ar" ? "English" : "عربي";
  if (READY) { await py("set_lang", l); route(); }
}
$("#btnMenu").onclick = () => {
  const L = LIC.lic;
  sheet("Al Qudrah Comm Tool", `
    <div class="list">
      <button class="row" id="mLang"><span class="grow">${esc(t("Language"))}</span><b>${LANG === "ar" ? "العربية" : "English"}</b></button>
      <button class="row" id="mLic"><span class="grow">${esc(t("Licence"))}</span>${ICON.chev}</button>
      <button class="row" id="mUpd"><span class="grow">${esc(t("Update the program"))}</span>${ICON.chev}</button>
      <a class="row" style="color:inherit;text-decoration:none" href="tel:+97165360602"><span class="grow">${esc(t("Contact Al Qudrah"))}<div class="t2">+971 6 536 0602 · info@QSGind.com</div></span>${ICON.chev}</a>
    </div>
    <div class="card flat small"><b>${esc(t("About"))}</b><br>Al Qudrah Comm Tool ${esc(CFG.version)} – ${esc(t("VFD parameters"))} (${esc(t("Version"))} ${esc(CFG.build)})<br>
      Al Qudrah Switchgear Ind. L.L.C – Emirates Industrial City, Sharjah – P.O. Box 26432<br>Tel +971 6 536 0602 · Fax +971 6 536 0650 · Mob +971 54 7830208 · info@QSGind.com</div>`, (card, close) => {
    $("#mLang", card).onclick = () => { close(); setLang(LANG === "ar" ? "en" : "ar"); };
    $("#mUpd", card).onclick = async () => { close(); const reg = await navigator.serviceWorker?.getRegistration(); if (reg) await reg.update(); location.reload(); };
    $("#mLic", card).onclick = () => {
      close();
      sheet(t("Licence"), LIC.dev ? `<div class="card">${esc(t("Development copy (no activation)"))}</div>` : `
        <div class="card small">${L ? `${esc(t("Customer"))}: <b>${esc(L.customer)}</b><br>${esc(t("Valid until"))}: ${esc(L.end || t("no end date"))}<br>${esc(t("Code no."))}: ${esc(L.id)}<br>` : ""}
          ${esc(t("Phone code"))}: <span class="ltr">${esc(LIC.pcode)}</span></div>
        <button class="btn ghost block" id="mNew">${esc(t("Enter a new code"))}</button>`, (c2, close2) => {
        const b = $("#mNew", c2);
        if (b) b.onclick = () => { close2(); LIC.ok = false; LIC.why = ""; viewActivate(); };
      });
    };
  });
};

/* ------------------------------------------------------------------ start */
let READY = false;
async function boot() {
  await setLang(LANG);
  view().innerHTML = `<div class="center"><div class="spin"></div><b>${esc(t("Loading the program…"))}</b>
    <div class="muted small" id="prog">${esc(t("First time only: about 15 MB are downloaded, then it works without internet."))}</div></div>`;
  onProgress = (p) => {
    const el = $("#prog");
    if (p.startsWith("fatal:")) {
      view().innerHTML = `<div class="center"><b>${esc(t("The program could not start"))}</b><div class="small muted ltr">${esc(p.slice(6))}</div>
        <button class="btn or" onclick="location.reload()">${esc(t("Try again"))}</button></div>`;
      return;
    }
    if (el && p === "python") el.textContent = t("Starting Python…");
    if (el && p === "code") el.textContent = t("Loading the VFD data…");
  };
  startWorker();
  await py("set_lang", LANG);
  await licenceCheck();
  READY = true;
  route();
  checkOnline();
  setInterval(checkOnline, 6 * 3600 * 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkOnline(); });
}
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").then((reg) => {
    reg.addEventListener("updatefound", () => {
      const nw = reg.installing;
      nw && nw.addEventListener("statechange", () => {
        if (nw.state === "installed" && navigator.serviceWorker.controller) toast(t("A new version is ready.") + " " + t("Update the program") + " ⋮");
      });
    });
  }).catch(() => {});
}
boot();
