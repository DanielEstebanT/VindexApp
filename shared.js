/* VINDEX – código compartido (almacenamiento local + plantilla 1) */
const DEFAULT_SETTINGS = { colors: { v: '#e11d1d', n: '#1d4ed8', a: '#15803d' }, logo: null };
let WAIT_MS = 8000;
const ANNOUNCE_MS = 1900;                 // duración del anuncio de etapa (ms)
const LEAVE_MS = 220;                     // duración de la salida suave entre oraciones (ms)                       // espera entre una oración y la siguiente (ms)
const AUDIO = new Audio();                // UN solo audio para toda la lección: nunca suenan dos a la vez
function stopAllAudio() { AUDIO.onended = AUDIO.ontimeupdate = AUDIO.onloadedmetadata = AUDIO.onerror = null; AUDIO.pause(); }
const BRAND = 'VINDEX', TAGLINE = 'Learn German fast & effectively';   // fijos
const BUILT_STAGES = 3;   // etapas ya construidas (la 4 vendrá después)
const STAGE_TEMPLATE = { 1: 't1', 2: 't1', 3: 't2' };
const STAGE_NAMES = {
  1: 'Etapa 1 · Plantilla 1 · Subtítulos y audio en ambos idiomas',
  2: 'Etapa 2 · Plantilla 1 · Subtítulos en ambos idiomas, audio del idioma que se aprende',
  3: 'Etapa 3 · Plantilla 2 · Imagen propia, subtítulo y audio del idioma que se aprende'
};
const I18N = {
  es: { start: '▶ Comenzar lección', stageWord: 'ETAPA', back: '⏮ Regresar', pause: '⏸ Pausar', resume: '▶ Continuar', fwd: 'Avanzar ⏭', startNext: '▶ Siguiente oración', startStage: st => `▶ Comenzar etapa ${st}`,
        repeat: '↻ Repetir audio', next: 'Continuar ›', level: 'NIVEL',
        step: (st, i, n) => `Etapa ${st} · Oración ${i} de ${n}`,
        red: 'PALABRAS ROJAS', verbs: 'Verbos', blue: 'PALABRAS AZULES', nouns: 'Sustantivos', green: 'PALABRAS VERDES', adjs: 'Adjetivos',
        imgTitle: 'IMAGEN', imgSub: 'Esta oración aún no tiene imagen',
        doneTitle: st => `Etapa ${st} completada`, doneText: 'La siguiente etapa se construye más adelante.', again: '↻ Volver a empezar' },
  us: { start: '▶ Start lesson', stageWord: 'STAGE', back: '⏮ Back', pause: '⏸ Pause', resume: '▶ Resume', fwd: 'Forward ⏭', startNext: '▶ Next sentence', startStage: st => `▶ Start stage ${st}`,
        repeat: '↻ Repeat audio', next: 'Continue ›', level: 'LEVEL',
        step: (st, i, n) => `Stage ${st} · Sentence ${i} of ${n}`,
        red: 'RED WORDS', verbs: 'Verbs', blue: 'BLUE WORDS', nouns: 'Nouns', green: 'GREEN WORDS', adjs: 'Adjectives',
        imgTitle: 'IMAGE', imgSub: 'No image for this sentence yet',
        doneTitle: st => `Stage ${st} complete`, doneText: 'The next stage is coming later.', again: '↻ Start over' },
  de: { start: '▶ Lektion starten', stageWord: 'STUFE', back: '⏮ Zurück', pause: '⏸ Pause', resume: '▶ Weiter', fwd: 'Vor ⏭', startNext: '▶ Nächster Satz', startStage: st => `▶ Stufe ${st} starten`,
        repeat: '↻ Audio wiederholen', next: 'Weiter ›', level: 'NIVEAU',
        step: (st, i, n) => `Stufe ${st} · Satz ${i} von ${n}`,
        red: 'ROTE WÖRTER', verbs: 'Verben', blue: 'BLAUE WÖRTER', nouns: 'Nomen', green: 'GRÜNE WÖRTER', adjs: 'Adjektive',
        imgTitle: 'BILD', imgSub: 'Noch kein Bild für diesen Satz',
        doneTitle: st => `Stufe ${st} abgeschlossen`, doneText: 'Die nächste Stufe folgt später.', again: '↻ Von vorn beginnen' },
  fr: { start: '▶ Commencer la leçon', stageWord: 'ÉTAPE', back: '⏮ Retour', pause: '⏸ Pause', resume: '▶ Reprendre', fwd: 'Avancer ⏭', startNext: '▶ Phrase suivante', startStage: st => `▶ Commencer l’étape ${st}`,
        repeat: '↻ Répéter l’audio', next: 'Continuer ›', level: 'NIVEAU',
        step: (st, i, n) => `Étape ${st} · Phrase ${i} sur ${n}`,
        red: 'MOTS ROUGES', verbs: 'Verbes', blue: 'MOTS BLEUS', nouns: 'Noms', green: 'MOTS VERTS', adjs: 'Adjectifs',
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
    text1: '', text2: '', img: null, img3: null, audio1: null, audio2: null };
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
const fmt = s => esc(s).replace(/\[([vna])\|([^\]]+)\]/g, (m, c, w) => `<span class="w-${c}">${w}</span>`);
function parseLines(txt) {
  return (txt || '').split('\n').map(s => s.trim()).filter(Boolean).map(l => {
    const m = l.match(/^@(\d+(?:\.\d+)?)\s*/);
    const raw = m ? l.slice(m[0].length) : l;
    return { t: m ? parseFloat(m[1]) : null, len: raw.length, html: fmt(raw) };
  });
}

/* ---------- Plantilla 1 ---------- */
function stageHTML(ex, lesson, settings, stageNo, index, total, showStart) {
  const logo = settings.logo
    ? `<img src="${mediaUrl(settings.logo)}" alt="">`
    : `<span class="logo-fallback">🦅</span>`;
  const L = (k, ...a) => tr(ex.flag2, k, ...a);   // la interfaz va en el idioma nativo
  const t2 = ex.template === 't2';                // plantilla 2: un solo subtítulo y leyenda lateral
  return `
  <div class="stage${t2 ? ' t2' : ''}">
    <header class="glass top">
      <div class="logo">${logo}</div>
      <div class="brand"><h1>${BRAND}</h1><p>${TAGLINE}</p></div>
      <div class="stage-info"><span class="step-dots">${[1, 2, 3, 4].map(n => `<i class="${n === stageNo ? 'on' : ''}"></i>`).join('')}</span><b>${L('step', stageNo, index + 1, total)}</b></div>
      <div class="level"><b>${esc((lesson.level || 'A1').split(' ')[0])}</b><small>${L('level')}</small></div>
    </header>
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
      <div><span class="ico r">🏃</span><p class="w-v"><b>${L('red')}</b><br>${L('verbs')}</p></div><hr>
      <div><span class="ico b">🧊</span><p class="w-n"><b>${L('blue')}</b><br>${L('nouns')}</p></div><hr>
      <div><span class="ico g">🏷️</span><p class="w-a"><b>${L('green')}</b><br>${L('adjs')}</p></div>
    </aside>` : `<footer class="glass legend">
      <div><span class="ico r">🏃</span><p class="w-v"><b>${L('red')}</b><br>${L('verbs')}</p></div><hr>
      <div><span class="ico b">🧊</span><p class="w-n"><b>${L('blue')}</b><br>${L('nouns')}</p></div><hr>
      <div><span class="ico g">🏷️</span><p class="w-a"><b>${L('green')}</b><br>${L('adjs')}</p></div>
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
function mountPlayer(host, items, { lesson, settings, showStart = true, onFinish } = {}) {
  stopAllAudio();
  host.classList.add('fit');
  host.style.setProperty('--cv', settings.colors.v);
  host.style.setProperty('--cn', settings.colors.n);
  host.style.setProperty('--ca', settings.colors.a);

  let stageEl = null, rendered = -1, imgUrl = null;
  let token = 0, pending = null, paused = false, phase = 'idle';
  let waitTimer = null, waitRemain = 0, waitStartedAt = 0, resumeWait = null, cdTimer = null;
  let cur = { i: 0, s: 0 };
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
    host.innerHTML = stageHTML({ ...it.ex, _imgUrl: imgUrl }, lesson, settings, it.stage, it.k, it.total, overlay);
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
  function showAnnounce(stage) {
    const el = document.createElement('div');
    el.className = 'announce';
    el.innerHTML = `<small>${L('stageWord')}</small><b>${stage}</b>`;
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
      const ok = await waitFor(WAIT_MS);                 // pausa antes de la siguiente oración
      if (tok !== token || !ok) return;
      go(i + 1, 0);
    };
    // al entrar a una etapa nueva se anuncia el número y luego arranca el audio
    if (changed && s === 0 && it.k === 0 && i > 0 && items[i - 1].stage !== it.stage) {
      showAnnounce(it.stage);
      setTimeout(() => { if (tok === token) run(); }, ANNOUNCE_MS);
    } else run();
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
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'start') go(0, 0);
    else if (act === 'back') back();
    else if (act === 'fwd') go(cur.i + 1, 0);                // salta a la siguiente oración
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
