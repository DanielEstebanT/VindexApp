/* VINDEX – código compartido (almacenamiento local + plantilla 1) */
const DEFAULT_SETTINGS = { colors: { v: '#e11d1d', n: '#1d4ed8', a: '#15803d', p: '#7e22ce' }, logo: null };
let WAIT_MS = 3000;
let ANNOUNCE_MS = 1900;                 // duración del anuncio de etapa (ms)
let LEAVE_MS = 220;                     // duración de la salida suave entre oraciones (ms)                       // espera entre una oración y la siguiente (ms)
/* Sección interactiva (etapa 4) */
let QUESTIONS = 10;          // preguntas por sección (se eligen al azar entre las oraciones que tengan pregunta)
let ANSWER_SECONDS = 10;     // segundos para responder (cuentan desde que termina el audio de la pregunta)
let FEEDBACK_MS = 1000;      // pausa tras responder, antes de mostrar la respuesta
let ANSWER_MS = 3000;        // cuánto se ve la respuesta
let HOLD_MS = 1000;          // pausa tras la oración repetida, antes de la pregunta
const AUDIO = new Audio();                // UN solo audio para toda la lección: nunca suenan dos a la vez
function stopAllAudio() { AUDIO.onended = AUDIO.ontimeupdate = AUDIO.onloadedmetadata = AUDIO.onerror = null; AUDIO.pause(); }
const BRAND = 'VINDEX', TAGLINE = 'Learn German fast & effectively';   // fijos
const BUILT_STAGES = 3;   // etapas de oraciones; la sección interactiva (etapa 4) va aparte
const STAGE_TEMPLATE = { 1: 't1', 2: 't1', 3: 't2' };
const STAGE_NAMES = {
  1: 'Etapa 1 · Plantilla 1 · Subtítulos y audio en ambos idiomas',
  2: 'Etapa 2 · Plantilla 1 · Subtítulos en ambos idiomas, audio del idioma que se aprende',
  3: 'Etapa 3 · Plantilla 2 · Imagen propia, subtítulo y audio del idioma que se aprende',
  4: 'Sección interactiva · Plantillas 3 y 4 · Pregunta sí/no con 10 segundos para responder',
  5: 'Ejercicios · 15 micro-ejercicios al azar con el vocabulario y las oraciones de la lección'
};
const I18N = {
  es: { start: '▶ Comenzar lección', stageWord: 'ETAPA', lessonBtn: 'Lección', exBtn: 'Ejercicios', menu: '☰ Menú', exStep: (i, n) => `Ejercicios · ${i} de ${n}`, exMatch: 'Conecta cada palabra con su significado', exComplete: 'Completa la oración', exTranslate: 'Traduce la oración', exListen: '¿Qué palabra escuchas?', check: 'Comprobar', exDone: 'Ejercicios completados', exAgain: '↻ Repetir los ejercicios', exNone: 'Esta lección aún no tiene ejercicios.', pron: 'Pronombres', interactive: 'SECCIÓN INTERACTIVA', qStep: (i, n) => `Sección interactiva · ${i} de ${n}`, points: 'Puntos', ok: 'Correcto', bad: 'Incorrecto', timeout: 'Tiempo agotado', intDone: 'Sección interactiva completada', finalScore: (a, b) => `Puntaje: ${a} de ${b}`, intAgain: '↻ Repetir la sección interactiva', back: '⏮ Regresar', pause: '⏸ Pausar', resume: '▶ Continuar', fwd: 'Avanzar ⏭', startNext: '▶ Siguiente oración', startStage: st => `▶ Comenzar etapa ${st}`,
        repeat: '↻ Repetir audio', next: 'Continuar ›', level: 'NIVEL',
        step: (st, i, n) => `Etapa ${st} · Oración ${i} de ${n}`,
        verbs: 'Verbos', nouns: 'Sustantivos', adjs: 'Adjetivos',
        imgTitle: 'IMAGEN', imgSub: 'Esta oración aún no tiene imagen',
        doneTitle: st => `Etapa ${st} completada`, doneText: 'La siguiente etapa se construye más adelante.', again: '↻ Volver a empezar' },
  us: { start: '▶ Start lesson', stageWord: 'STAGE', lessonBtn: 'Lesson', exBtn: 'Exercises', menu: '☰ Menu', exStep: (i, n) => `Exercises · ${i} of ${n}`, exMatch: 'Match each word with its meaning', exComplete: 'Complete the sentence', exTranslate: 'Translate the sentence', exListen: 'Which word do you hear?', check: 'Check', exDone: 'Exercises complete', exAgain: '↻ Repeat the exercises', exNone: 'This lesson has no exercises yet.', pron: 'Pronouns', interactive: 'INTERACTIVE SECTION', qStep: (i, n) => `Interactive section · ${i} of ${n}`, points: 'Points', ok: 'Correct', bad: 'Wrong', timeout: 'Time is up', intDone: 'Interactive section complete', finalScore: (a, b) => `Score: ${a} of ${b}`, intAgain: '↻ Repeat the interactive section', back: '⏮ Back', pause: '⏸ Pause', resume: '▶ Resume', fwd: 'Forward ⏭', startNext: '▶ Next sentence', startStage: st => `▶ Start stage ${st}`,
        repeat: '↻ Repeat audio', next: 'Continue ›', level: 'LEVEL',
        step: (st, i, n) => `Stage ${st} · Sentence ${i} of ${n}`,
        verbs: 'Verbs', nouns: 'Nouns', adjs: 'Adjectives',
        imgTitle: 'IMAGE', imgSub: 'No image for this sentence yet',
        doneTitle: st => `Stage ${st} complete`, doneText: 'The next stage is coming later.', again: '↻ Start over' },
  de: { start: '▶ Lektion starten', stageWord: 'STUFE', lessonBtn: 'Lektion', exBtn: 'Übungen', menu: '☰ Menü', exStep: (i, n) => `Übungen · ${i} von ${n}`, exMatch: 'Verbinde jedes Wort mit seiner Bedeutung', exComplete: 'Vervollständige den Satz', exTranslate: 'Übersetze den Satz', exListen: 'Welches Wort hörst du?', check: 'Prüfen', exDone: 'Übungen abgeschlossen', exAgain: '↻ Übungen wiederholen', exNone: 'Diese Lektion hat noch keine Übungen.', pron: 'Pronomen', interactive: 'INTERAKTIVER BEREICH', qStep: (i, n) => `Interaktiver Bereich · ${i} von ${n}`, points: 'Punkte', ok: 'Richtig', bad: 'Falsch', timeout: 'Zeit abgelaufen', intDone: 'Interaktiver Bereich abgeschlossen', finalScore: (a, b) => `Punktestand: ${a} von ${b}`, intAgain: '↻ Interaktiven Bereich wiederholen', back: '⏮ Zurück', pause: '⏸ Pause', resume: '▶ Weiter', fwd: 'Vor ⏭', startNext: '▶ Nächster Satz', startStage: st => `▶ Stufe ${st} starten`,
        repeat: '↻ Audio wiederholen', next: 'Weiter ›', level: 'NIVEAU',
        step: (st, i, n) => `Stufe ${st} · Satz ${i} von ${n}`,
        verbs: 'Verben', nouns: 'Nomen', adjs: 'Adjektive',
        imgTitle: 'BILD', imgSub: 'Noch kein Bild für diesen Satz',
        doneTitle: st => `Stufe ${st} abgeschlossen`, doneText: 'Die nächste Stufe folgt später.', again: '↻ Von vorn beginnen' },
  fr: { start: '▶ Commencer la leçon', stageWord: 'ÉTAPE', lessonBtn: 'Leçon', exBtn: 'Exercices', menu: '☰ Menu', exStep: (i, n) => `Exercices · ${i} sur ${n}`, exMatch: 'Relie chaque mot à son sens', exComplete: 'Complète la phrase', exTranslate: 'Traduis la phrase', exListen: 'Quel mot entends-tu ?', check: 'Vérifier', exDone: 'Exercices terminés', exAgain: '↻ Refaire les exercices', exNone: "Cette leçon n'a pas encore d'exercices.", pron: 'Pronoms', interactive: 'SECTION INTERACTIVE', qStep: (i, n) => `Section interactive · ${i} sur ${n}`, points: 'Points', ok: 'Correct', bad: 'Incorrect', timeout: 'Temps écoulé', intDone: 'Section interactive terminée', finalScore: (a, b) => `Score : ${a} sur ${b}`, intAgain: '↻ Refaire la section interactive', back: '⏮ Retour', pause: '⏸ Pause', resume: '▶ Reprendre', fwd: 'Avancer ⏭', startNext: '▶ Phrase suivante', startStage: st => `▶ Commencer l’étape ${st}`,
        repeat: '↻ Répéter l’audio', next: 'Continuer ›', level: 'NIVEAU',
        step: (st, i, n) => `Étape ${st} · Phrase ${i} sur ${n}`,
        verbs: 'Verbes', nouns: 'Noms', adjs: 'Adjectifs',
        imgTitle: 'IMAGE', imgSub: 'Pas encore d’image pour cette phrase',
        doneTitle: st => `Étape ${st} terminée`, doneText: 'L’étape suivante arrive plus tard.', again: '↻ Recommencer' }
};
const tr = (code, key, ...a) => { const v = (I18N[code] || I18N.es)[key]; return typeof v === 'function' ? v(...a) : v; };
const FLAGS = { es: 'Español', us: 'Inglés (EE. UU.)', de: 'Alemán', fr: 'Francés' };

/* ---------- IndexedDB (guarda lecciones con audios e imágenes) ---------- */
let _db;
function openDB() {
  if (_db) return Promise.resolve(_db);
  return new Promise((res, rej) => {
    const r = indexedDB.open('vindex', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('lessons', { keyPath: 'id' });
      r.result.createObjectStore('settings');
    };
    r.onsuccess = () => { _db = r.result; res(_db); };
    r.onerror = () => rej(r.error);
  });
}
async function run(store, mode, fn) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const req = fn(db.transaction(store, mode).objectStore(store));
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}
function normalizeLesson(l) {   // formatos antiguos (stages / exercises / plano) -> lesson.sentences
  if (!l.sentences) {
    let st = l.stages;
    if (!st) st = [l.exercises || [{ flag1: l.flag1, flag2: l.flag2, text1: l.text1, text2: l.text2, img: l.img, audio1: l.audio1, audio2: l.audio2 }], [], [], []];
    const base = (st[0] && st[0].length) ? st[0] : (st.find(a => a && a.length) || []);
    const s3 = st[2] || [];
    l.sentences = base.map((e, i) => ({
      id: e.id || newSentence().id, flag1: e.flag1 || 'de', flag2: e.flag2 || 'es', text1: e.text1 || '', text2: e.text2 || '',
      img: e.img || null, img3: (s3[i] && s3[i].img) || null, audio1: e.audio1 || null, audio2: e.audio2 || null }));
    if (!l.sentences.length) l.sentences = [newSentence()];
    ['stages', 'exercises', 'flag1', 'flag2', 'text1', 'text2', 'img', 'audio1', 'audio2', 'brand', 'tagline'].forEach(k => delete l[k]);
  }
  return l;
}
/* ---------- Capa de datos: Supabase si config.js está completo; si no, solo este navegador ---------- */
const CFG = window.VINDEX_CONFIG || {};
const REMOTE = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);
const sb = REMOTE ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY) : null;
const BUCKET = CFG.BUCKET || 'vindex-media';

const fromRow = r => normalizeLesson({ id: r.id, order: r.position, title: r.title, level: r.level, sentences: r.sentences || [] });
async function listLessons() {
  if (!REMOTE) return (await run('lessons', 'readonly', s => s.getAll())).map(normalizeLesson).sort((a, b) => a.order - b.order);
  const { data, error } = await sb.from('lessons').select('*').order('position', { ascending: true });
  if (error) throw error;
  return data.map(fromRow);
}
async function saveLesson(l) {
  if (!REMOTE) return run('lessons', 'readwrite', s => s.put(l));
  const row = { id: l.id, position: l.order || 0, title: l.title, level: l.level, sentences: l.sentences, updated_at: new Date().toISOString() };
  const { error } = await sb.from('lessons').upsert(row);
  if (error) throw error;
}
async function deleteLesson(id) {
  if (!REMOTE) return run('lessons', 'readwrite', s => s.delete(id));
  const { error } = await sb.from('lessons').delete().eq('id', id);
  if (error) throw error;
}
async function getSettings() {
  let s;
  if (!REMOTE) s = await run('settings', 'readonly', st => st.get('main'));
  else { const { data } = await sb.from('settings').select('*').eq('id', 'main').maybeSingle(); s = data; }
  return { ...DEFAULT_SETTINGS, ...(s || {}), colors: { ...DEFAULT_SETTINGS.colors, ...((s || {}).colors || {}) } };
}
async function saveSettings(s) {
  if (!REMOTE) return run('settings', 'readwrite', st => st.put(s, 'main'));
  const { error } = await sb.from('settings').upsert({ id: 'main', colors: s.colors, logo: typeof s.logo === 'string' ? s.logo : null, updated_at: new Date().toISOString() });
  if (error) throw error;
}
/* Sube un archivo: en Supabase devuelve su URL pública; en modo local devuelve el mismo archivo */
async function uploadMedia(file, folder) {
  if (!REMOTE) return file;
  const ext = ((file.name || '').split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type || undefined, cacheControl: '31536000' });
  if (error) throw error;
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
/* URL utilizable de un recurso: texto (URL de Supabase) o archivo local */
const mediaUrl = v => (!v ? null : typeof v === 'string' ? v : URL.createObjectURL(v));

function newSentence() {
  return { id: 's' + Date.now() + Math.floor(Math.random() * 1000), flag1: 'de', flag2: 'es',
    text1: '', text2: '', img: null, img3: null, audio1: null, audio2: null,
    q1: '', q2: '', qans: '', qa: '', qaudio: null,
    vocab: '', noAuto: false };   // vocabulario para los ejercicios: una pareja por línea "palabra = significado"   // sección interactiva (opcional)
}
function newLesson(order = 0) {
  return { id: 'l' + Date.now(), order, title: 'Lección nueva', level: 'A1', sentences: [newSentence()] };
}
/* Adapta una oración a una etapa: qué plantilla, qué audios y qué imagen usa */
function exerciseFor(sn, stageNo) {
  const base = { flag1: sn.flag1, flag2: sn.flag2, text1: sn.text1, text2: sn.text2, audio1: sn.audio1, audio2: sn.audio2, img: sn.img, template: STAGE_TEMPLATE[stageNo] };
  if (stageNo === 2) return { ...base, audio2: null };                         // un solo audio: el del idioma que se aprende
  if (stageNo === 3) return { ...base, audio2: null, text2: '', img: sn.img3 };  // plantilla 2: imagen propia, un solo subtítulo
  return base;
}

/* ---------- Texto con colores: [v|corre] [n|casa] [a|bonita] ---------- */
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const fmt = s => esc(s).replace(/\[([vnap])\|([^\]]+)\]/g, (m, c, w) => `<span class="w-${c}">${w}</span>`);
function parseLines(txt) {
  return (txt || '').split('\n').map(s => s.trim()).filter(Boolean).map(l => {
    const m = l.match(/^@(\d+(?:\.\d+)?)\s*/);
    const raw = m ? l.slice(m[0].length) : l;
    return { t: m ? parseFloat(m[1]) : null, len: raw.length, html: fmt(raw) };
  });
}

/* ---------- Plantilla 1 ---------- */
function headerHTML(lesson, settings, L, stageNo, info, score) {
  const logo = settings.logo ? `<img src="${mediaUrl(settings.logo)}" alt="">` : `<span class="logo-fallback">🦅</span>`;
  return `<header class="glass top">
      <div class="logo">${logo}</div>
      <div class="brand"><h1>${BRAND}</h1><p>${TAGLINE}</p></div>
      <div class="stage-info">${score != null ? `<span class="score">⭐ ${L('points')}: ${score}</span>` : ''}<span class="step-dots">${[1, 2, 3, 4].map(n => `<i class="${n === stageNo ? 'on' : ''}"></i>`).join('')}</span><b>${info}</b></div>
      <div class="level"><b>${esc((lesson.level || 'A1').split(' ')[0])}</b><small>${L('level')}</small></div>
    </header>`;
}
function legendFooterHTML(L) {
  return `<footer class="glass legend">
      <div><span class="ico r">🏃</span><p class="w-v">${L('verbs')}</p></div><hr>
      <div><span class="ico b">🧊</span><p class="w-n">${L('nouns')}</p></div><hr>
      <div><span class="ico g">🏷️</span><p class="w-a">${L('adjs')}</p></div><hr>
      <div><span class="ico p">👤</span><p class="w-p">${L('pron')}</p></div>
    </footer>`;
}
function stageHTML(ex, lesson, settings, stageNo, index, total, showStart) {
  const L = (k, ...a) => tr(ex.flag2, k, ...a);   // la interfaz va en el idioma nativo
  const t2 = ex.template === 't2';                // plantilla 2: un solo subtítulo y leyenda lateral
  return `
  <div class="stage${t2 ? ' t2' : ''}">
    ${headerHTML(lesson, settings, L, stageNo, stageNo === 4 ? L('qStep', index + 1, total) : L('step', stageNo, index + 1, total), ex._score)}
    <section class="glass panel p1"><div class="ribbon f-${ex.flag1}"></div><div class="txt" data-p="1"></div></section>
    ${t2 ? '' : `<section class="glass panel p2"><div class="ribbon f-${ex.flag2}"></div><div class="txt" data-p="2"></div></section>`}
    <section class="imgbox">
      <div class="imgframe">${ex._imgUrl ? `<img src="${ex._imgUrl}" alt="">` :
        `<div class="ph"><svg width="150" height="130" viewBox="0 0 150 130"><rect x="4" y="4" width="142" height="122" rx="14" fill="#cfe4ff" stroke="#1d4ed8" stroke-width="6"/><circle cx="108" cy="36" r="12" fill="#6aa7f7"/><path d="M14 112 52 62l26 32 20-22 38 40z" fill="#8bb9f5"/></svg><b>${L('imgTitle')}</b><span>${L('imgSub')}</span></div>`}</div>

    </section>
    <div class="controls"${showStart ? ' hidden' : ''}>
      <button class="btn ghost" data-act="back">${L('back')}</button>
      <button class="btn" data-act="toggle">${L('pause')}</button>
      <button class="btn ghost" data-act="fwd"><span class="lbl">${L('fwd')}</span><span class="cd" hidden></span></button>
    </div>
    ${t2 ? `<aside class="glass side">
      <div><span class="ico r">🏃</span><p class="w-v">${L('verbs')}</p></div><hr>
      <div><span class="ico b">🧊</span><p class="w-n">${L('nouns')}</p></div><hr>
      <div><span class="ico g">🏷️</span><p class="w-a">${L('adjs')}</p></div><hr>
      <div><span class="ico p">👤</span><p class="w-p">${L('pron')}</p></div>
    </aside>` : `<footer class="glass legend">
      <div><span class="ico r">🏃</span><p class="w-v">${L('verbs')}</p></div><hr>
      <div><span class="ico b">🧊</span><p class="w-n">${L('nouns')}</p></div><hr>
      <div><span class="ico g">🏷️</span><p class="w-a">${L('adjs')}</p></div><hr>
      <div><span class="ico p">👤</span><p class="w-p">${L('pron')}</p></div>
    </footer>`}
    ${showStart ? `<div class="start"><button class="btn big" data-act="start">${L('start')}</button></div>` : ''}
  </div>`;
}

/* Qué audios suena cada oración según la etapa, y qué subtítulos van con cada audio */
function segmentsFor(ex, stage) {
  if (ex.template === 't2') return [{ blob: ex.audio1, panels: [1] }];                  // etapa 3
  if (stage === 2) return [{ blob: ex.audio1, panels: [1, 2] }];                         // etapa 2
  return [{ blob: ex.audio1, panels: [1] }, { blob: ex.audio2, panels: [2] }];           // etapa 1
}

/* Reproductor: recorre `items` solo, con espera entre oraciones y controles Regresar / Pausar / Avanzar.
   items = [{ ex, stage, k, total }]  ·  onFinish() se llama al terminar el último. */
function mountPlayer(host, items, { lesson, settings, showStart = true, onFinish, waitMs = null } = {}) {
  stopAllAudio();
  host.classList.add('fit');
  host.style.setProperty('--cv', settings.colors.v);
  host.style.setProperty('--cn', settings.colors.n);
  host.style.setProperty('--ca', settings.colors.a);
  host.style.setProperty('--cp', settings.colors.p);

  let stageEl = null, rendered = -1, imgUrl = null;
  let token = 0, pending = null, paused = false, phase = 'idle';
  let waitTimer = null, waitRemain = 0, waitStartedAt = 0, resumeWait = null, cdTimer = null;
  let cur = { i: 0, s: 0 }, begun = false;
  const urlCache = new WeakMap();
  const urlFor = b => { if (typeof b === 'string') return b; if (!urlCache.has(b)) urlCache.set(b, URL.createObjectURL(b)); return urlCache.get(b); };
  const $ = q => host.querySelector(q);
  const L = k => tr(items[cur.i].ex.flag2, k);

  const scale = () => { if (stageEl) stageEl.style.transform = `scale(${host.clientWidth / 1920})`; };
  if (host._ro) host._ro.disconnect();
  host._ro = new ResizeObserver(scale); host._ro.observe(host);

  function render(i, overlay, animate = false) {
    const it = items[i];
    if (imgUrl && imgUrl.startsWith('blob:')) URL.revokeObjectURL(imgUrl);
    imgUrl = mediaUrl(it.ex.img);
    cur.i = i;
    host.innerHTML = stageHTML({ ...it.ex, _imgUrl: imgUrl, _score: it.score }, lesson, settings, it.stage, it.k, it.total, overlay);
    stageEl = $('.stage'); rendered = i; scale();
    if (animate) stageEl.classList.add('enter');
  }
  /* Panel de subtítulos: líneas ocultas que aparecen con su audio */
  function prepPanel(n, single) {
    const el = $(`.txt[data-p="${n}"]`); if (!el) return null;
    const lines = parseLines(items[cur.i].ex['text' + n]);
    const chars = lines.reduce((a, l) => a + l.len, 0);
    el.style.fontSize = single ? (chars < 70 ? '44px' : chars < 140 ? '36px' : '28px') : (chars < 120 ? '46px' : chars < 220 ? '38px' : '30px');
    el.innerHTML = '';
    const nodes = lines.map(l => { const p = document.createElement('p'); p.innerHTML = l.html; el.appendChild(p); return p; });
    let times = [];
    return {
      nodes,
      showAll: () => nodes.forEach(p => p.classList.add('on')),
      setTimes(dur) { let cum = 0; times = lines.map(l => { const t = (cum / (chars || 1)) * dur; cum += l.len; return l.t ?? t; }); },
      reveal(t) { nodes.forEach((p, i) => { if (times[i] !== undefined && t >= times[i]) p.classList.add('on'); }); }
    };
  }
  /* Precarga lo de la siguiente oración para que arranque sin demora */
  const warmed = new Set();
  function prefetch(n) {
    const it = items[n]; if (!it) return;
    [it.ex.audio1, it.ex.audio2].forEach(b => { if (typeof b === 'string' && !warmed.has(b)) { warmed.add(b); const a = new Audio(); a.preload = 'auto'; a.src = b; } });
    if (typeof it.ex.img === 'string' && !warmed.has(it.ex.img)) { warmed.add(it.ex.img); new Image().src = it.ex.img; }
  }
  function setToggle() { const b = $('[data-act="toggle"]'); if (b) b.textContent = paused ? L('resume') : L('pause'); }

  function playSeg(seg, panels, tok) {
    return new Promise(resolve => {
      phase = 'audio';
      const finish = ok => { AUDIO.onended = AUDIO.ontimeupdate = AUDIO.onloadedmetadata = AUDIO.onerror = null; resolve(ok); };
      const done = () => { panels.forEach(p => p.showAll()); finish(true); };
      pending = finish;
      if (!seg.blob) {                                     // sin audio: se muestra el texto y se sigue
        panels.forEach(p => p.showAll());
        const t = setTimeout(() => finish(true), 600);
        pending = ok => { clearTimeout(t); finish(ok); };
        return;
      }
      AUDIO.onloadedmetadata = () => panels.forEach(p => p.setTimes(AUDIO.duration));
      AUDIO.ontimeupdate = () => { if (tok === token) panels.forEach(p => p.reveal(AUDIO.currentTime)); };
      AUDIO.onended = done; AUDIO.onerror = done;
      AUDIO.src = urlFor(seg.blob);
      AUDIO.play().catch(e => { if (tok === token && e.name !== 'AbortError') done(); });
      panels.forEach(p => p.nodes[0] && p.nodes[0].classList.add('on'));
    });
  }
  /* Contador del botón Avanzar: muestra los segundos que faltan para cambiar de oración */
  function resetCd() {
    clearInterval(cdTimer);
    const fb = $('[data-act="fwd"]'); if (!fb) return;
    fb.style.removeProperty('--p'); const cd = fb.querySelector('.cd'); if (cd) cd.hidden = true;
  }
  function waitFor(ms) {
    return new Promise(resolve => {
      phase = 'wait'; waitRemain = ms;
      const fb = $('[data-act="fwd"]'), cd = fb && fb.querySelector('.cd');
      const paint = () => {
        const left = Math.max(0, waitRemain - (paused ? 0 : Date.now() - waitStartedAt));
        if (cd) { cd.hidden = false; cd.textContent = Math.ceil(left / 1000); }
        if (fb) fb.style.setProperty('--p', (100 * (1 - left / ms)).toFixed(1) + '%');
      };
      clearInterval(cdTimer); cdTimer = setInterval(paint, 100);
      pending = ok => { clearTimeout(waitTimer); clearInterval(cdTimer); resolve(ok); };
      resumeWait = () => { waitStartedAt = Date.now(); waitTimer = setTimeout(() => { clearInterval(cdTimer); resolve(true); }, waitRemain); };
      resumeWait(); paint();
    });
  }
  /* Anuncio al cambiar de etapa */
  function showAnnounce(small, big) {
    const el = document.createElement('div');
    el.className = 'announce';
    el.innerHTML = `<small>${small}</small><b>${big}</b>`;
    stageEl.appendChild(el);
    setTimeout(() => el.remove(), ANNOUNCE_MS);
  }

  /* Va a la oración i, empezando en el audio s (0 = primero). Si cambia de oración, hace una transición corta */
  function go(i, s = 0) {
    token++; const tok = token;
    if (pending) { pending(false); pending = null; }
    clearTimeout(waitTimer); resetCd(); stopAllAudio(); phase = 'idle';
    if (i >= items.length) { phase = 'done'; if (onFinish) onFinish(); return; }
    if (rendered !== i && rendered !== -1 && stageEl && stageEl.isConnected) {
      stageEl.classList.add('leave'); cur = { i, s };                 // se desvanece la oración actual…
      setTimeout(() => { if (tok === token) begin(i, s, tok, true); }, LEAVE_MS);   // …y entra la siguiente
    } else begin(i, s, tok, false);
  }
  function begin(i, s, tok, animate) {
    const changed = rendered !== i;
    if (changed) render(i, false, animate);
    cur = { i, s };
    const st = $('.start'); if (st) st.remove();
    const ct = $('.controls'); if (ct) ct.hidden = false;
    const it = items[i], segs = segmentsFor(it.ex, it.stage), single = it.ex.template === 't2';
    const P = { 1: prepPanel(1, single), 2: prepPanel(2, single) };
    segs.slice(0, s).forEach(sg => sg.panels.forEach(n => P[n] && P[n].showAll()));   // lo ya escuchado queda visible
    paused = false; setToggle(); resetCd();
    prefetch(i + 1);
    const run = async () => {
      for (let k = s; k < segs.length; k++) {
        cur.s = k;
        const ok = await playSeg(segs[k], segs[k].panels.map(n => P[n]).filter(Boolean), tok);
        if (tok !== token || !ok) return;
      }
      const ok = await waitFor(waitMs == null ? WAIT_MS : waitMs);   // pausa antes de la siguiente oración
      if (tok !== token || !ok) return;
      go(i + 1, 0);
    };
    // al entrar a una etapa nueva (o a la sección interactiva) se anuncia y luego arranca el audio
    const first = !begun; begun = true;
    const stageChange = changed && s === 0 && it.k === 0 && i > 0 && items[i - 1].stage !== it.stage;
    if (it.announce && first && s === 0) {
      showAnnounce(L('interactive'), '?');
      setTimeout(() => { if (tok === token) run(); }, ANNOUNCE_MS);
    } else if (stageChange) {
      showAnnounce(L('stageWord'), it.stage);
      setTimeout(() => { if (tok === token) run(); }, ANNOUNCE_MS);
    } else run();
  }

  /* Avanzar: pasa al siguiente audio; si ya es el último de la oración (o está en la espera), pasa a la siguiente oración */
  function fwd() {
    const it = items[cur.i], segs = segmentsFor(it.ex, it.stage);
    if (phase !== 'wait' && cur.s < segs.length - 1) return go(cur.i, cur.s + 1);
    go(cur.i + 1, 0);
  }
  /* Regresar: un toque reinicia el audio actual; dos toques seguidos vuelven al audio anterior */
  let lastBack = 0;
  function back() {
    const now = Date.now(), twice = now - lastBack < 700;
    lastBack = twice ? 0 : now;
    if (!twice) return go(cur.i, cur.s);
    if (cur.s > 0) return go(cur.i, cur.s - 1);                       // audio anterior de la misma oración
    if (cur.i > 0) {                                                  // último audio de la oración anterior
      const pi = items[cur.i - 1];
      return go(cur.i - 1, segmentsFor(pi.ex, pi.stage).length - 1);
    }
    go(0, 0);                                                         // ya es el primero: se reinicia
  }
  function toggle() {
    if (phase === 'audio') { paused = !paused; if (paused) AUDIO.pause(); else AUDIO.play().catch(() => {}); }
    else if (phase === 'wait') {
      paused = !paused;
      if (paused) { clearTimeout(waitTimer); waitRemain -= Date.now() - waitStartedAt; } else resumeWait();
    }
    setToggle();
  }

  if (host._h) host.removeEventListener('click', host._h);   // evita clics acumulados de montajes anteriores
  host._h = e => {
    FX.unlock();
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'start') go(0, 0);
    else if (act === 'back') back();
    else if (act === 'fwd') fwd();
    else if (act === 'toggle') toggle();
  };
  host.addEventListener('click', host._h);

  render(0, showStart);
  if (!showStart) go(0, 0);
  return {
    stop() { token++; if (pending) { pending(false); pending = null; } clearTimeout(waitTimer); clearInterval(cdTimer); stopAllAudio(); },
    destroy() { this.stop(); if (host._ro) host._ro.disconnect(); host.removeEventListener('click', host._h); }
  };
}


/* ===================== Sección interactiva (etapa 4) ===================== */
const YESNO = { es: ['Sí', 'No'], us: ['Yes', 'No'], de: ['Ja', 'Nein'], fr: ['Oui', 'Non'] };
const hasQuestion = sn => !!(sn.q1 && sn.q1.trim() && (sn.qans === 'yes' || sn.qans === 'no'));
/* Elige hasta QUESTIONS oraciones con pregunta, al azar y en orden aleatorio */
function pickQuestions(sentences, n = QUESTIONS) {
  const pool = sentences.filter(hasQuestion);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, n);
}
/* Sonido de reloj (se genera con Web Audio: no necesita archivos) */
const FX = {
  ctx: null,
  unlock() { if (typeof TTS !== 'undefined') TTS.unlock(); try { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); } catch (e) {} },
  tick(high) {
    if (!this.ctx) return;
    try {
      const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'square'; o.frequency.value = high ? 1500 : 1000;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.06);
    } catch (e) {}
  }
};
function fitStage(host) {
  const scale = () => { const st = host.querySelector('.stage'); if (st) st.style.transform = `scale(${host.clientWidth / 1920})`; };
  if (host._ro) host._ro.disconnect();
  host._ro = new ResizeObserver(scale); host._ro.observe(host); scale();
}
const qLines = t => (t || '').split('\n').map(x => x.trim()).filter(Boolean).map(x => `<p class="on">${fmt(x)}</p>`).join('');
const qSize = t => { const n = (t || '').length; return n < 60 ? 54 : n < 120 ? 44 : 34; };

/* Plantilla 3: pregunta en ambos idiomas, Sí / No y contador */
function questionHTML(sn, lesson, settings, i, total, score) {
  const L = (k, ...a) => tr(sn.flag2, k, ...a), w = YESNO[sn.flag1] || YESNO.es;
  return `<div class="stage t3">
    ${headerHTML(lesson, settings, L, 4, L('qStep', i + 1, total), score)}
    <section class="glass panel q1"><div class="ribbon f-${sn.flag1}"></div><div class="txt" style="font-size:${qSize(sn.q1)}px">${qLines(sn.q1)}</div></section>
    <section class="glass panel q2"><div class="ribbon f-${sn.flag2}"></div><div class="txt" style="font-size:${qSize(sn.q2)}px">${qLines(sn.q2)}</div></section>
    <button class="glass ansbtn yes" data-ans="yes">${esc(w[0])}</button>
    <button class="glass ansbtn no" data-ans="no">${esc(w[1])}</button>
    <div class="glass count"><b>${ANSWER_SECONDS}</b></div>
    ${legendFooterHTML(L)}
  </div>`;
}
/* Plantilla 4: la respuesta en el idioma que se aprende */
function answerHTML(sn, lesson, settings, i, total, score, verdict) {
  const L = (k, ...a) => tr(sn.flag2, k, ...a), w = YESNO[sn.flag1] || YESNO.es;
  const word = sn.qans === 'yes' ? w[0] : w[1], extra = (sn.qa || '').trim();
  const vt = verdict === 'ok' ? '✓ ' + L('ok') : verdict === 'bad' ? '✗ ' + L('bad') : '⏱ ' + L('timeout');
  return `<div class="stage t4">
    ${headerHTML(lesson, settings, L, 4, L('qStep', i + 1, total), score)}
    <section class="glass panel ap"><div class="ribbon f-${sn.flag1}"></div><div class="txt"><p class="on big">${esc(word)}</p>${extra ? `<p class="on sub">${fmt(extra)}</p>` : ''}</div></section>
    <div class="verdict ${verdict}">${vt}</div>
    ${legendFooterHTML(L)}
  </div>`;
}

/* Recorre las oraciones elegidas: repite la etapa 3 → pregunta (10 s) → respuesta → siguiente */
function mountInteractive(host, sentences, { lesson, settings, showStart = false, announce = true, onRestart, onMenu } = {}) {
  const total = sentences.length;
  let token = 0, timers = [], tickTimer = null, player = null, score = 0;
  const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
  const clearAll = () => { timers.forEach(clearTimeout); timers = []; clearInterval(tickTimer); };
  function paint(html) {
    if (player) { player.destroy(); player = null; }
    host.classList.add('fit');
    host.style.setProperty('--cv', settings.colors.v); host.style.setProperty('--cn', settings.colors.n); host.style.setProperty('--ca', settings.colors.a); host.style.setProperty('--cp', settings.colors.p);
    host.innerHTML = html; fitStage(host);
  }
  function present(i) {
    const tok = ++token; clearAll(); stopAllAudio();
    if (i >= total) return finish();
    if (typeof sentences[i].qaudio === 'string') { const pre = new Audio(); pre.preload = 'auto'; pre.src = sentences[i].qaudio; }
    if (player) player.destroy();
    player = mountPlayer(host, [{ ex: exerciseFor(sentences[i], 3), stage: 4, k: i, total, score: i > 0 ? score : null, announce: i === 0 && announce }],
      { lesson, settings, showStart: showStart && i === 0, waitMs: HOLD_MS, onFinish: () => { if (tok === token) ask(i); } });
  }
  function ask(i) {
    const tok = ++token; clearAll(); stopAllAudio();
    const sn = sentences[i];
    paint(questionHTML(sn, lesson, settings, i, total, i > 0 ? score : null));
    let remaining = ANSWER_SECONDS, done = false, counting = false;
    const box = host.querySelector('.count'), cnt = box.querySelector('b');
    const show = () => { cnt.textContent = remaining; box.classList.toggle('low', remaining <= 2); box.classList.remove('pulse'); void box.offsetWidth; box.classList.add('pulse'); };
    const finishAsk = chosen => {                       // chosen: 'yes' | 'no' | null (se acabó el tiempo)
      if (done) return; done = true; clearInterval(tickTimer); stopAllAudio();
      const ok = chosen === sn.qans; if (ok) score++;
      host.querySelectorAll('[data-ans]').forEach(b => { b.disabled = true; if (b.dataset.ans === sn.qans) b.classList.add('right'); else if (b.dataset.ans === chosen) b.classList.add('wrong'); });
      later(() => { if (tok === token) reveal(i, chosen === null ? 'timeout' : ok ? 'ok' : 'bad'); }, FEEDBACK_MS);
    };
    const startCount = () => {                          // la cuenta regresiva arranca al terminar el audio de la pregunta
      if (done || counting || tok !== token) return; counting = true;
      box.classList.remove('listening'); show(); FX.tick(true);
      tickTimer = setInterval(() => {
        remaining--;
        if (remaining <= 0) { cnt.textContent = 0; finishAsk(null); } else { show(); FX.tick(remaining % 2 === 0); }
      }, 1000);
    };
    if (sn.qaudio) {
      box.classList.add('listening');
      AUDIO.onended = startCount; AUDIO.onerror = startCount;
      AUDIO.src = typeof sn.qaudio === 'string' ? sn.qaudio : mediaUrl(sn.qaudio);
      AUDIO.play().catch(e => { if (e.name !== 'AbortError') startCount(); });
    } else startCount();
    if (host._h) host.removeEventListener('click', host._h);
    host._h = e => { FX.unlock(); const b = e.target.closest('[data-ans]'); if (b && tok === token) finishAsk(b.dataset.ans); };
    host.addEventListener('click', host._h);
  }
  function reveal(i, verdict) {
    const tok = ++token; clearAll();
    paint(answerHTML(sentences[i], lesson, settings, i, total, i > 0 ? score : null, verdict));
    later(() => { if (tok === token) present(i + 1); }, ANSWER_MS);
  }
  function finish() {
    clearAll(); if (player) { player.destroy(); player = null; }
    const L = (k, ...a) => tr(sentences[0].flag2, k, ...a);
    host.classList.remove('fit'); if (host._ro) host._ro.disconnect();
    host.innerHTML = `<div class="next-stage"><div><h2>${L('intDone')}</h2><p style="font-size:34px;margin:12px 0 18px">${L('finalScore', score, total)}</p>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><button class="btn" data-end="inter">${L('intAgain')}</button><button class="btn ghost" data-end="lesson">${L('again')}</button>${onMenu ? `<button class="btn ghost" data-end="menu">${L('menu')}</button>` : ''}</div></div></div>`;
    if (host._h) host.removeEventListener('click', host._h);
    host._h = e => { FX.unlock(); const b = e.target.closest('[data-end]'); if (!b) return; if (b.dataset.end === 'menu') { if (onMenu) onMenu(); } else if (onRestart) onRestart(b.dataset.end); };
    host.addEventListener('click', host._h);
  }
  present(0);
  return { destroy() { token++; clearAll(); if (player) player.destroy(); stopAllAudio(); if (host._h) host.removeEventListener('click', host._h); if (host._ro) host._ro.disconnect(); } };
}


/* ===================== Ejercicios (micro-ejercicios estilo Duolingo) ===================== */
let EX_COUNT = 15;           // micro-ejercicios por sesión
let EX_TIME_SCALE = 1;       // multiplica todos los contadores (1 = normal)
let EX_OK_MS = 1500;         // cuánto se ve el resultado si acertó
let EX_BAD_MS = 3200;        // ...si falló o se acabó el tiempo (para alcanzar a leer la respuesta)

const TAG_RE = '\\[([vnap])\\|([^\\]]+)\\]';
const tagRe = () => new RegExp(TAG_RE, 'g');
const plainText = t => (t || '').replace(tagRe(), '$2');
const normTok = t => t.toLowerCase().replace(/[.,;:!?¡¿"'“”«»()]/g, '');
const tokensOf = t => plainText(t).replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
const shuffled = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const cycler = arr => { let q = []; return () => { if (!q.length) q = shuffled(arr); return q.pop(); }; };
/* Vocabulario: una pareja por línea, "palabra = significado" (también vale -> o :) */
function parseVocab(text) {
  return (text || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const m = l.match(/^(.+?)\s*(?:=|->|→|:)\s*(.+)$/);
    return m ? { w: plainText(m[1]).trim(), m: plainText(m[2]).trim() } : null;
  }).filter(p => p && p.w && p.m);
}

/* Voz gratuita del propio navegador (Web Speech API): sin claves ni costo, pero las voces dependen del dispositivo */
const TTS = {
  voices: [], unlocked: false,
  prefix: { es: 'es', us: 'en', de: 'de', fr: 'fr' },
  tag: { es: 'es-ES', us: 'en-US', de: 'de-DE', fr: 'fr-FR' },
  supported() { return 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'; },
  load() { try { this.voices = speechSynthesis.getVoices() || []; } catch (e) { this.voices = []; } },
  ready() {                                            // en Chrome las voces cargan de forma asíncrona
    return new Promise(res => {
      if (!this.supported()) return res();
      this.load(); if (this.voices.length) return res();
      const done = () => { this.load(); res(); };
      try { speechSynthesis.addEventListener('voiceschanged', done, { once: true }); } catch (e) {}
      setTimeout(done, 1500);
    });
  },
  pick(code) {
    const p = this.prefix[code] || code;
    const list = this.voices.filter(v => (v.lang || '').replace('_', '-').toLowerCase().startsWith(p));
    const score = v => (/natural|neural/i.test(v.name) ? 3 : 0) + (/google/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1);
    return list.sort((a, b) => score(b) - score(a))[0] || null;
  },
  canSpeak(code) { return this.supported() && !!this.pick(code); },
  unlock() {                                           // iOS exige activar la voz dentro de un toque
    if (this.unlocked || !this.supported()) return; this.unlocked = true;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
  },
  speak(text, code) {
    if (!this.supported()) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text), v = this.pick(code);
      u.lang = (v && v.lang) || this.tag[code] || 'de-DE';
      if (v) { try { u.voice = v; } catch (e) {} }
      u.rate = 0.85; speechSynthesis.speak(u);
    } catch (e) {}
  },
  stop() { try { if (this.supported()) speechSynthesis.cancel(); } catch (e) {} }
};

/* Banco de palabras comunes (alemán → español, nivel A1): completa el vocabulario cuando la lección tiene pocas palabras */
const COMMON_WORDS = {
  'de>es': `ich = yo
du = tú
er = él
wir = nosotros
ihr = vosotros
sein = ser o estar
haben = tener
gehen = ir
kommen = venir
machen = hacer
essen = comer
trinken = beber
sprechen = hablar
lesen = leer
schreiben = escribir
lernen = aprender
wohnen = vivir
arbeiten = trabajar
spielen = jugar
laufen = correr
schlafen = dormir
sehen = ver
hören = escuchar
kaufen = comprar
kochen = cocinar
fahren = conducir
helfen = ayudar
fragen = preguntar
antworten = responder
heißen = llamarse
brauchen = necesitar
wollen = querer
können = poder
öffnen = abrir
schließen = cerrar
singen = cantar
tanzen = bailar
warten = esperar
das Haus = la casa
der Hund = el perro
die Katze = el gato
das Buch = el libro
der Tisch = la mesa
der Stuhl = la silla
das Wasser = el agua
das Brot = el pan
der Apfel = la manzana
die Milch = la leche
der Kaffee = el café
das Auto = el coche
die Schule = la escuela
der Freund = el amigo
die Freundin = la amiga
der Mann = el hombre
die Frau = la mujer
das Kind = el niño
die Mutter = la madre
der Vater = el padre
der Bruder = el hermano
die Schwester = la hermana
die Familie = la familia
der Tag = el día
die Nacht = la noche
die Stadt = la ciudad
das Land = el país
der Park = el parque
der Garten = el jardín
das Zimmer = la habitación
die Tür = la puerta
das Fenster = la ventana
die Uhr = el reloj
das Geld = el dinero
die Arbeit = el trabajo
die Zeit = el tiempo
das Essen = la comida
der Name = el nombre
die Hand = la mano
das Jahr = el año
der Morgen = la mañana
der Abend = la tarde
das Bett = la cama
der Baum = el árbol
die Blume = la flor
der Vogel = el pájaro
die Straße = la calle
die Sonne = el sol
der Regen = la lluvia
groß = grande
klein = pequeño
gut = bueno
schlecht = malo
neu = nuevo
alt = viejo
schön = bonito
heiß = caliente
kalt = frío
schnell = rápido
langsam = lento
rot = rojo
blau = azul
grün = verde
gelb = amarillo
schwarz = negro
weiß = blanco
jung = joven
lang = largo
kurz = corto
viel = mucho
wenig = poco
müde = cansado
hungrig = hambriento
ja = sí
nein = no
danke = gracias
bitte = por favor
hallo = hola
tschüss = adiós
heute = hoy
morgen = mañana
gestern = ayer
hier = aquí
dort = allí
und = y
oder = o
aber = pero
sehr = muy
mit = con
ohne = sin
wo = dónde
wer = quién
was = qué
wie = cómo
warum = por qué
wann = cuándo
eins = uno
zwei = dos
drei = tres
vier = cuatro
fünf = cinco
sechs = seis
sieben = siete
acht = ocho
neun = nueve
zehn = diez`
};
let COMMON_FILL_TO = 8;      // si la lección tiene menos palabras que esto, se completa con palabras comunes
const _commonCache = {};
const commonWords = key => (_commonCache[key] = _commonCache[key] || parseVocab(COMMON_WORDS[key] || ''));

/* Vocabulario automático: une las palabras de color de las dos frases por tipo y orden
   (verbo con verbo, sustantivo con sustantivo...) si hay la misma cantidad de cada tipo en ambos textos */
const TYPE_NAMES = { v: 'verbos', n: 'sustantivos', a: 'adjetivos', p: 'pronombres' };
function autoVocabReport(sn) {
  const by = text => { const m = {}; for (const x of (text || '').matchAll(tagRe())) (m[x[1]] = m[x[1]] || []).push(x[2]); return m; };
  const A = by(sn.text1), B = by(sn.text2), pairs = [], skipped = [];
  const low = (str, keepCap) => (!keepCap && /^[A-ZÁÉÍÓÚÑÜ][a-záéíóúñüß'’-]+$/.test(str) ? str[0].toLowerCase() + str.slice(1) : str);
  for (const t of 'vnap') {
    const a = A[t] || [], b = B[t] || [];
    if (!a.length && !b.length) continue;
    if (a.length && a.length === b.length) a.forEach((w, i) => pairs.push({ w: low(w, t === 'n'), m: low(b[i], false) }));   // en alemán los sustantivos van con mayúscula
    else skipped.push(`${TYPE_NAMES[t]} (${a.length} en el texto que se aprende y ${b.length} en el nativo)`);
  }
  return { pairs, skipped };
}
const autoVocab = sn => autoVocabReport(sn).pairs;

/* Material de la lección: vocabulario (escrito + automático + comunes), palabras de color y oraciones utilizables */
function buildExPool(lesson) {
  const sents = lesson.sentences || [], seen = new Set(), own = [], tagged = [], tseen = new Set();
  let manual = 0, auto = 0;
  sents.forEach(sn => {
    const add = (p, isAuto) => { const k = p.w.toLowerCase(); if (seen.has(k)) return; seen.add(k); own.push({ ...p, auto: isAuto }); if (isAuto) auto++; else manual++; };
    parseVocab(sn.vocab).forEach(p => add(p, false));
    if (!sn.noAuto) autoVocab(sn).forEach(p => add(p, true));
  });
  sents.forEach(sn => { for (const m of (sn.text1 || '').matchAll(tagRe())) { const k = m[2].toLowerCase(); if (!tseen.has(k)) { tseen.add(k); tagged.push({ w: m[2], t: m[1] }); } } });
  const first = sents[0] || {}, bank = commonWords(`${first.flag1}>${first.flag2}`), fill = [];
  if (bank.length && own.length < COMMON_FILL_TO) {
    const haveW = new Set(own.map(p => p.w.toLowerCase())), haveM = new Set(own.map(p => p.m.toLowerCase()));
    for (const p of shuffled(bank)) {
      if (own.length + fill.length >= COMMON_FILL_TO) break;
      if (haveW.has(p.w.toLowerCase()) || haveM.has(p.m.toLowerCase())) continue;
      fill.push({ ...p, common: true });
    }
  }
  const pairs = [...own, ...fill];
  const completeSents = sents.filter(sn => new RegExp(TAG_RE).test(sn.text1 || ''));
  const transSents = sents.filter(sn => { const n = tokensOf(sn.text2).length; return (sn.text1 || '').trim() && n >= 3 && n <= 14; });
  const meanings = new Set(pairs.map(p => p.m.toLowerCase())).size;
  return { sents, own, fill, pairs, manual, auto, tagged, completeSents, transSents, meanings };
}
/* Tiempo del contador según la dificultad de cada micro-ejercicio (en segundos) */
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function exTime(kind, d) {
  let s;
  if (kind === 'match') s = 8 + 5 * d.n + 0.3 * d.chars;                      // más parejas y palabras largas = más tiempo
  else if (kind === 'complete') s = 8 + 1.2 * d.words + 2 * (d.options - 3);   // según el largo de la oración
  else if (kind === 'translate') s = 10 + 3 * d.n + d.distractors;             // una palabra más = 3 s más
  else s = 8 + 0.5 * Math.max(0, d.len - 5) + d.options;                       // escuchar: palabras largas = más tiempo
  return Math.max(5, Math.round(clamp(s, 10, 90) * EX_TIME_SCALE));
}
/* Qué tipos de ejercicio se pueden armar con la lección y, si no, qué falta */
function exKindsStatus(P, lang1) {
  const voice = TTS.canSpeak(lang1);
  return [
    { kind: 'match', name: 'Conectar palabras', ok: P.pairs.length >= 3 && P.meanings >= 3,
      why: `falta vocabulario: hay ${P.pairs.length} palabra(s) y ${P.meanings} significado(s) distinto(s); se necesitan 3` },
    { kind: 'complete', name: 'Completar la oración', ok: P.completeSents.length > 0 && P.tagged.length >= 3,
      why: `faltan palabras de color en los textos: hay ${P.tagged.length}; se necesitan 3 distintas` },
    { kind: 'translate', name: 'Traducir la oración', ok: P.transSents.length > 0,
      why: 'ninguna oración tiene entre 3 y 14 palabras en el texto del idioma nativo' },
    { kind: 'listen', name: 'Escuchar la palabra', ok: P.pairs.length >= 3 && voice,
      why: P.pairs.length < 3 ? `falta vocabulario: hay ${P.pairs.length} palabra(s); se necesitan 3` : 'este dispositivo no tiene una voz para el idioma que se aprende (en otros dispositivos puede funcionar)' }
  ];
}
function exerciseStatus(lesson) {
  const P = buildExPool(lesson), first = P.sents[0] || {};
  return exKindsStatus(P, first.flag1 || 'de');
}
/* Arma los 15 micro-ejercicios: repartidos parejo entre los tipos disponibles y en orden aleatorio */
function planExercises(lesson, n = EX_COUNT) {
  const P = buildExPool(lesson), first = P.sents[0] || {}, lang1 = first.flag1 || 'de';
  const avail = exKindsStatus(P, lang1).filter(x => x.ok).map(x => x.kind);
  if (!avail.length) return { specs: [], avail };
  const base = Math.floor(n / avail.length), counts = {};
  avail.forEach(k => { counts[k] = base; });
  shuffled(avail).slice(0, n - base * avail.length).forEach(k => { counts[k]++; });
  const kinds = shuffled(avail.flatMap(k => Array(counts[k]).fill(k)));
  const nextComplete = cycler(P.completeSents), nextTrans = cycler(P.transSents), nextWord = cycler(P.own.length >= 3 ? P.own : P.pairs);
  const make = {
    match() {
      const pick = [], used = new Set();
      const cands = P.own.length >= 4 ? shuffled(P.own) : [...shuffled(P.own), ...shuffled(P.fill)];   // primero las palabras de la lección
      for (const p of cands) { const k = p.m.toLowerCase(); if (used.has(k)) continue; used.add(k); pick.push(p); if (pick.length === 4) break; }
      const pairs = pick.map((p, i) => ({ ...p, id: i }));
      return { kind: 'match', pairs, right: shuffled(pairs.map(p => p.id)), time: exTime('match', { n: pairs.length, chars: pairs.reduce((a, p) => a + p.w.length, 0) }) };
    },
    complete() {
      const sn = nextComplete(), ms = [...sn.text1.matchAll(tagRe())], m = ms[Math.floor(Math.random() * ms.length)];
      const answer = m[2], type = m[1];
      const marked = sn.text1.slice(0, m.index) + '\u0001' + sn.text1.slice(m.index + m[0].length);
      const html = fmt(marked).replace('\u0001', '<span class="blank"></span>').replace(/\n/g, '<br>');
      const others = P.tagged.filter(t => t.w.toLowerCase() !== answer.toLowerCase());
      const distr = [...shuffled(others.filter(t => t.t === type)), ...shuffled(others.filter(t => t.t !== type))].slice(0, 3).map(t => t.w);
      const options = shuffled([answer, ...distr]);
      return { kind: 'complete', sn, html, answer, options, time: exTime('complete', { words: tokensOf(sn.text1).length, options: options.length }) };
    },
    translate() {
      const sn = nextTrans(), target = tokensOf(sn.text2), tset = new Set(target.map(normTok)), pool = [];
      P.sents.forEach(s2 => { if (s2 !== sn) tokensOf(s2.text2).forEach(t => { if (!tset.has(normTok(t))) pool.push(t); }); });
      const uniq = [...new Map(pool.map(t => [normTok(t), t])).values()];
      const distr = shuffled(uniq).slice(0, Math.min(uniq.length, target.length >= 6 ? 3 : 2));
      const bank = shuffled([...target.map(t => ({ t })), ...distr.map(t => ({ t }))]).map((b, i) => ({ ...b, id: i }));
      return { kind: 'translate', sn, target, bank, time: exTime('translate', { n: target.length, distractors: distr.length }) };
    },
    listen() {
      const p = nextWord(), others = P.pairs.filter(q => q.w.toLowerCase() !== p.w.toLowerCase());
      const near = shuffled(others).sort((a, b) => Math.abs(a.w.length - p.w.length) - Math.abs(b.w.length - p.w.length)).slice(0, 6);
      const options = shuffled([p, ...shuffled(near).slice(0, 3)]).map(q => q.w);
      return { kind: 'listen', word: p.w, meaning: p.m, options, time: exTime('listen', { len: p.w.length, options: options.length }) };
    }
  };
  return { specs: kinds.map(k => make[k]()), avail };
}

function exerciseHTML(spec, lesson, settings, i, total, score, lang1, lang2) {
  const L = (k, ...a) => tr(lang2, k, ...a);
  const prompt = { match: 'exMatch', complete: 'exComplete', translate: 'exTranslate', listen: 'exListen' }[spec.kind];
  let body = '';
  if (spec.kind === 'match') {
    body = `<div class="ex-match">${spec.pairs.map((p, r) => `<button class="glass optbtn" data-side="l" data-id="${p.id}">${esc(p.w)}</button>` +
      `<button class="glass optbtn" data-side="r" data-id="${spec.right[r]}">${esc(spec.pairs[spec.right[r]].m)}</button>`).join('')}</div>`;
  } else if (spec.kind === 'complete') {
    body = `<div class="glass ex-panel"><div class="ribbon f-${lang1}"></div><div class="ex-text">${spec.html}</div></div>
      <div class="glass ex-panel"><div class="ribbon f-${lang2}"></div><div class="ex-text sub">${fmt(spec.sn.text2).replace(/\n/g, ' ')}</div></div>
      <div class="ex-opts" style="--n:${spec.options.length}">${spec.options.map((o, k) => `<button class="glass optbtn" data-opt="${k}">${esc(o)}</button>`).join('')}</div>`;
  } else if (spec.kind === 'translate') {
    body = `<div class="glass ex-panel"><div class="ribbon f-${lang1}"></div><div class="ex-text">${fmt(spec.sn.text1).replace(/\n/g, ' ')}</div><button class="soundbtn" data-act="say" data-keep="1">🔊</button></div>
      <div class="glass ex-panel ex-answer"><div class="ribbon f-${lang2}"></div><div class="ex-chips" id="exAns"></div></div>
      <div class="ex-chips ex-bank" id="exBank">${spec.bank.map(b => `<button class="tok" data-bank="${b.id}">${esc(b.t)}</button>`).join('')}</div>
      <div class="ex-check"><button class="btn" data-act="check" disabled>${L('check')}</button></div>`;
  } else {
    body = `<div class="ex-listen"><button class="glass soundbig" data-act="say" data-keep="1">🔊</button></div>
      <div class="ex-opts" style="--n:${spec.options.length}">${spec.options.map((o, k) => `<button class="glass optbtn" data-opt="${k}">${esc(o)}</button>`).join('')}</div>`;
  }
  return `<div class="stage t5">
    ${headerHTML(lesson, settings, L, 0, L('exStep', i + 1, total), score)}
    <div class="ex-main">
      <div class="ex-top"><div class="glass ex-prompt">${L(prompt)}</div><div class="glass ex-time"><b>${spec.time}</b></div></div>
      <div class="ex-bar"><i></i></div>
      ${body}
    </div>
    <div class="ex-fb" hidden></div>
    ${legendFooterHTML(L)}
  </div>`;
}

/* Corre los micro-ejercicios uno tras otro, cada uno con su contador */
function mountExercises(host, lesson, settings, { onMenu } = {}) {
  const first = (lesson.sentences || [])[0] || {}, lang1 = first.flag1 || 'de', lang2 = first.flag2 || 'es';
  const L = (k, ...a) => tr(lang2, k, ...a);
  let token = 0, timer = null, later = null, specs = [], score = 0;
  const clearAll = () => { clearInterval(timer); clearTimeout(later); };
  const setHandler = fn => { if (host._h) host.removeEventListener('click', host._h); host._h = fn; host.addEventListener('click', fn); };
  const card = inner => { host.classList.remove('fit'); if (host._ro) host._ro.disconnect(); host.innerHTML = `<div class="next-stage"><div>${inner}</div></div>`; };
  const menuBtn = onMenu ? `<button class="btn ghost" data-end="menu">${L('menu')}</button>` : '';
  const endHandler = e => { FX.unlock(); const b = e.target.closest('[data-end]'); if (!b) return; if (b.dataset.end === 'menu') { if (onMenu) onMenu(); } else start(); };

  function answerHTML(spec) {
    if (spec.kind === 'match') return spec.pairs.map(p => `${esc(p.w)} = ${esc(p.m)}`).join(' · ');
    if (spec.kind === 'complete') return fmt(spec.sn.text1).replace(/\n/g, ' ');
    if (spec.kind === 'translate') return esc(spec.target.join(' '));
    return esc(spec.word) + ' — ' + esc(spec.meaning);
  }
  function run(i) {
    const tok = ++token; clearAll(); TTS.stop(); stopAllAudio();
    if (i >= specs.length) return results();
    const spec = specs[i];
    host.classList.add('fit');
    host.style.setProperty('--cv', settings.colors.v); host.style.setProperty('--cn', settings.colors.n); host.style.setProperty('--ca', settings.colors.a); host.style.setProperty('--cp', settings.colors.p);
    host.innerHTML = exerciseHTML(spec, lesson, settings, i, specs.length, i > 0 ? score : null, lang1, lang2); fitStage(host);
    const bar = host.querySelector('.ex-bar'), fill = bar.querySelector('i'), num = host.querySelector('.ex-time b'), main = host.querySelector('.ex-main');
    const total = spec.time * 1000, t0 = Date.now(); let done = false;

    const finish = verdict => {                         // 'ok' | 'bad' | 'timeout'
      if (done) return; done = true; clearAll(); TTS.stop(); stopAllAudio();
      const ok = verdict === 'ok'; if (ok) score++;
      main.classList.add('done');
      host.querySelectorAll('button').forEach(b => { if (!b.dataset.keep) b.disabled = true; });
      const fb = host.querySelector('.ex-fb'); fb.hidden = false; fb.className = 'ex-fb ' + verdict;
      const head = ok ? '✓ ' + L('ok') : verdict === 'bad' ? '✗ ' + L('bad') : '⏱ ' + L('timeout');
      fb.innerHTML = `<b>${head}</b>${ok ? '' : `<span>${answerHTML(spec)}</span>`}`;
      if (spec.kind === 'complete' || spec.kind === 'listen') {
        const right = spec.kind === 'complete' ? spec.answer : spec.word;
        host.querySelectorAll('[data-opt]').forEach(b => { if (spec.options[+b.dataset.opt].toLowerCase() === right.toLowerCase()) b.classList.add('right'); });
        const bl = host.querySelector('.blank'); if (bl) { bl.textContent = spec.answer; bl.classList.add('filled'); }
      }
      later = setTimeout(() => { if (tok === token) run(i + 1); }, ok ? EX_OK_MS : EX_BAD_MS);
    };
    timer = setInterval(() => {
      const left = Math.max(0, total - (Date.now() - t0));
      fill.style.width = (100 * left / total) + '%'; num.textContent = Math.ceil(left / 1000);
      bar.classList.toggle('low', left <= 5000);
      if (left <= 0) finish('timeout');
    }, 100);

    const say = () => {
      stopAllAudio(); TTS.stop();
      if (spec.kind === 'translate' && spec.sn.audio1) { AUDIO.src = typeof spec.sn.audio1 === 'string' ? spec.sn.audio1 : mediaUrl(spec.sn.audio1); AUDIO.play().catch(() => {}); }
      else TTS.speak(spec.kind === 'listen' ? spec.word : plainText(spec.sn.text1), lang1);
    };
    if (spec.kind === 'listen') later = setTimeout(say, 400);

    let selL = null, selR = null, matched = 0; const placed = [];
    setHandler(e => {
      FX.unlock(); if (done) return;
      if (e.target.closest('[data-act="say"]')) return say();
      if (spec.kind === 'match') {
        const b = e.target.closest('.optbtn'); if (!b || b.disabled) return;
        if (b.dataset.side === 'l') { if (selL) selL.classList.remove('sel'); selL = b; } else { if (selR) selR.classList.remove('sel'); selR = b; }
        b.classList.add('sel');
        if (selL && selR) {
          const a = selL, c = selR, okp = a.dataset.id === c.dataset.id; selL = selR = null;
          [a, c].forEach(x => x.classList.remove('sel'));
          if (okp) { [a, c].forEach(x => { x.classList.add('right'); x.disabled = true; }); if (++matched === spec.pairs.length) finish('ok'); }
          else { [a, c].forEach(x => x.classList.add('wrong')); setTimeout(() => [a, c].forEach(x => x.classList.remove('wrong')), 500); }
        }
      } else if (spec.kind === 'complete' || spec.kind === 'listen') {
        const b = e.target.closest('[data-opt]'); if (!b) return;
        const chosen = spec.options[+b.dataset.opt], right = spec.kind === 'complete' ? spec.answer : spec.word, ok = chosen.toLowerCase() === right.toLowerCase();
        b.classList.add(ok ? 'right' : 'wrong'); finish(ok ? 'ok' : 'bad');
      } else {
        const chip = e.target.closest('.tok');
        if (chip) {
          const id = +chip.dataset.bank, inAns = chip.parentElement.id === 'exAns';
          if (inAns) { host.querySelector('#exBank').appendChild(chip); placed.splice(placed.indexOf(id), 1); }
          else { host.querySelector('#exAns').appendChild(chip); placed.push(id); }
          host.querySelector('[data-act="check"]').disabled = !placed.length; return;
        }
        if (e.target.closest('[data-act="check"]')) {
          const seq = placed.map(id => normTok(spec.bank[id].t)).join(' ');
          const ok = seq === spec.target.map(normTok).join(' ');
          host.querySelector('.ex-answer').classList.add(ok ? 'ok' : 'bad'); finish(ok ? 'ok' : 'bad');
        }
      }
    });
  }
  function results() {
    clearAll(); TTS.stop();
    card(`<h2>${L('exDone')}</h2><p style="font-size:34px;margin:12px 0 18px">${L('finalScore', score, specs.length)}</p>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><button class="btn" data-end="again">${L('exAgain')}</button>${menuBtn}</div>`);
    setHandler(endHandler);
  }
  async function start() {
    const tok = ++token; clearAll(); TTS.unlock(); FX.unlock();
    await TTS.ready(); if (tok !== token) return;
    specs = planExercises(lesson).specs; score = 0;
    if (!specs.length) { card(`<h2>${L('exNone')}</h2><div style="margin-top:18px">${menuBtn}</div>`); setHandler(endHandler); return; }
    run(0);
  }
  start();
  return { destroy() { token++; clearAll(); TTS.stop(); stopAllAudio(); if (host._h) host.removeEventListener('click', host._h); if (host._ro) host._ro.disconnect(); } };
}

/* Menú de la lección: entrar a la lección o a sus ejercicios */
function mountMenu(host, lesson, settings, { onLesson, onExercises } = {}) {
  const first = (lesson.sentences || [])[0] || {};
  const L = (k, ...a) => tr(first.flag2 || 'es', k, ...a);
  host.classList.add('fit');
  host.style.setProperty('--cv', settings.colors.v); host.style.setProperty('--cn', settings.colors.n); host.style.setProperty('--ca', settings.colors.a); host.style.setProperty('--cp', settings.colors.p);
  host.innerHTML = `<div class="stage t5 menu">
    ${headerHTML(lesson, settings, L, 0, esc(lesson.title), null)}
    <button class="glass menubtn m1" data-go="lesson"><span class="mi">📖</span>${L('lessonBtn')}</button>
    <button class="glass menubtn m2" data-go="exercises"><span class="mi">🧩</span>${L('exBtn')}</button>
    ${legendFooterHTML(L)}
  </div>`;
  fitStage(host);
  if (host._h) host.removeEventListener('click', host._h);
  host._h = e => {
    FX.unlock(); TTS.unlock();
    const b = e.target.closest('[data-go]'); if (!b) return;
    if (b.dataset.go === 'lesson') { if (onLesson) onLesson(); } else if (onExercises) onExercises();
  };
  host.addEventListener('click', host._h);
  return { destroy() { if (host._h) host.removeEventListener('click', host._h); if (host._ro) host._ro.disconnect(); } };
}
