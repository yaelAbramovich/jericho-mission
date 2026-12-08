// שלב "מפה" בשיעורי הגיאוגרפיה: מפת ישראל אינטראקטיבית.
//   mode 'explore' – לוחצים על כל פריט ומקבלים כרטיס מידע (נפתח להמשך אחרי שגילו את כולם).
//   mode 'locate'  – "לחצו על ..." בלי תוויות: צריך להצביע על המקום במפה.
//   mode 'name'    – פריט מהבהב במפה ובוחרים את השם הנכון מתוך ארבע אפשרויות.
// step: { mode, title, text, active:[ids], targets?:[ids], rounds? }. לבדיקות: __solve() פותר את השלב.
import { h, shuffle } from '../../ui.js';
import { sfx } from '../../audio.js';
import { celebrate } from '../../react.js';
import { ITEMS, buildSVG } from './israelmap.js';

const bold = s => { const f = document.createDocumentFragment(); String(s).split('**').forEach((p, i) => { if (p) f.append(i % 2 ? h('b', {}, p) : p); }); return f; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const TYPE_NAME = { country: 'מדינה שכנה', water: 'מים', region: 'אזור משנה' };

export function map(step, api) {
  const mode = step.mode || 'explore', active = step.active;
  const box = h('div', { class: 'imap-box', html: buildSVG({ active, labels: mode === 'explore' ? active : [] }) });
  const svg = box.querySelector('svg'), grp = id => svg.querySelector(`.mp[data-id="${id}"]`), lab = id => svg.querySelector(`.lab[data-lab="${id}"]`);
  const info = h('div', { class: 'imap-info' });
  const head = h('div', { class: 'imap-head' });
  const el = h('div', { class: 'step map-step' }, step.title && h('h3', {}, step.title), step.text && h('p', { class: 'say' }, bold(step.text)), head, box, info);
  const fire = (id, fn) => { const g = grp(id); if (!g) return; g.addEventListener('click', e => { e.stopPropagation(); fn(id); }); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(id); } }); };
  const flash = (id, cls, ms = 700) => { const g = grp(id); if (!g) return; g.classList.add(cls); setTimeout(() => g.classList.remove(cls), ms); };
  let finished = false;
  const finish = () => { if (finished) return; finished = true; api.done(); };

  // ---------- חקר ----------
  if (mode === 'explore') {
    const seen = new Set();
    head.append(h('p', { class: 'imap-prog' }, `לחצו על כל פריט במפה (${active.length})`));
    info.append(h('p', { class: 'imap-hint' }, '👆 לחצו על פריט מסומן במפה כדי ללמוד עליו.'));
    const show = id => {
      const it = ITEMS[id]; sfx.pick(); seen.add(id);
      svg.querySelectorAll('.mp.sel').forEach(x => x.classList.remove('sel')); grp(id).classList.add('sel', 'seen');
      info.replaceChildren(h('div', { class: 'imap-card' }, h('small', {}, TYPE_NAME[it.type] + ' · ' + it.dir), h('h4', {}, it.name), h('ul', {}, it.facts.map(f => h('li', {}, bold(f))))));
      head.firstChild.textContent = seen.size >= active.length ? '✅ גיליתם את כולם!' : `גיליתם ${seen.size} מתוך ${active.length}`;
      if (seen.size >= active.length) finish();
    };
    active.forEach(id => fire(id, show));
    el.__solve = async () => { active.forEach(id => grp(id).dispatchEvent(new Event('click'))); };
    return el;
  }

  // ---------- איתור: לחצו על ... ----------
  if (mode === 'locate') {
    const targets = shuffle([...(step.targets || active)]).slice(0, step.rounds || 99); let i = 0, misses = 0;
    const prompt = h('div', { class: 'imap-ask' }), prog = h('p', { class: 'imap-prog' });
    head.append(prog, prompt);
    const ask = () => {
      if (i >= targets.length) { prompt.replaceChildren(h('b', {}, '🎉 מצאתם הכול!')); prog.textContent = ''; info.replaceChildren(); finish(); celebrate(api.host, 20, false); return; }
      misses = 0; prog.textContent = `${i + 1} מתוך ${targets.length}`;
      prompt.replaceChildren('איפה נמצא/ת: ', h('b', {}, ITEMS[targets[i]].name), '?');
      info.replaceChildren(h('p', { class: 'imap-hint' }, 'לחצו במקום הנכון על המפה.'));
    };
    const tap = id => {
      if (finished || i >= targets.length) return;
      const want = targets[i];
      if (id === want) {
        sfx.correct(); flash(id, 'ok', 900); grp(id).classList.add('found'); lab(id) && lab(id).classList.add('show');
        info.replaceChildren(h('p', { class: 'imap-fb good' }, bold(`נכון! **${ITEMS[id].name}** – ${ITEMS[id].dir}.`)));
        i++; setTimeout(() => { if (!finished) ask(); }, 850);
      } else {
        sfx.wrong(); api.lose(); misses++; flash(id, 'bad', 600);
        info.replaceChildren(h('p', { class: 'imap-fb bad' }, bold(`לא בדיוק – זה **${ITEMS[id].name}**. נסו שוב למצוא את ${ITEMS[want].name}.`)), misses >= 2 ? h('p', { class: 'imap-fb hint' }, bold('💡 רמז: ' + ITEMS[want].hint)) : null);
        if (misses >= 3) flash(want, 'pulse', 1600);
      }
    };
    active.forEach(id => fire(id, tap));
    ask();
    el.__solve = async () => { while (i < targets.length) { const k = i; grp(targets[i]).dispatchEvent(new Event('click')); await wait(20); if (i === k) break; await wait(900); } };
    return el;
  }

  // ---------- שם: מה מהבהב? ----------
  const targets = shuffle([...(step.targets || active)]).slice(0, step.rounds || 5); let i = 0;
  const prompt = h('div', { class: 'imap-ask' }), prog = h('p', { class: 'imap-prog' }), opts = h('div', { class: 'imap-opts' });
  head.append(prog, prompt); info.append(opts);
  const next = () => {
    svg.querySelectorAll('.mp.pulse').forEach(x => x.classList.remove('pulse'));
    if (i >= targets.length) { prompt.replaceChildren(h('b', {}, '🎉 זיהיתם הכול!')); prog.textContent = ''; opts.replaceChildren(); finish(); celebrate(api.host, 20, false); return; }
    const id = targets[i], it = ITEMS[id]; prog.textContent = `${i + 1} מתוך ${targets.length}`;
    grp(id).classList.add('pulse'); prompt.replaceChildren('מה מסומן בהבהוב במפה?');
    const same = active.filter(x => x !== id && ITEMS[x].type === it.type), pool = same.length >= 3 ? same : active.filter(x => x !== id);
    const choices = shuffle([id, ...shuffle(pool).slice(0, 3)]);
    opts.replaceChildren(...choices.map(c => h('button', { class: 'qz-opt', 'data-id': c, onclick: ev => pick(c, ev.currentTarget) }, ITEMS[c].name)));
  };
  const pick = (c, b) => {
    if (finished) return;
    if (c === targets[i]) { sfx.correct(); b.classList.add('right'); opts.querySelectorAll('button').forEach(x => x.disabled = true); grp(c).classList.add('found'); lab(c) && lab(c).classList.add('show'); i++; setTimeout(() => { if (!finished) next(); }, 750); }
    else { sfx.wrong(); api.lose(); b.classList.add('no'); b.disabled = true; }
  };
  next();
  el.__solve = async () => { while (i < targets.length) { const k = i; const b = opts.querySelector(`button[data-id="${targets[i]}"]`); b && b.click(); await wait(20); if (i === k) break; await wait(800); } };
  return el;
}

// ---------- מקרא המפה הפיזית: צבע ↔ גובה (עמ' 21) ----------
export const LEGEND = [
  { id: 'l1', color: '#8a4b1f', range: '1,300 מ׳ ויותר', name: 'חום כהה', kind: 'above' },
  { id: 'l2', color: '#b0702f', range: '900 עד 1,300 מ׳', name: 'חום', kind: 'above' },
  { id: 'l3', color: '#d09a4f', range: '600 עד 900 מ׳', name: 'כתום-חום בהיר', kind: 'above' },
  { id: 'l4', color: '#e6d16a', range: '300 עד 600 מ׳', name: 'צהוב', kind: 'above' },
  { id: 'l5', color: '#a8d36f', range: '100 עד 300 מ׳', name: 'ירוק בהיר', kind: 'above' },
  { id: 'l6', color: '#5aa23c', range: '0 עד 100 מ׳', name: 'ירוק כהה', kind: 'above' },
  { id: 'l7', color: '#b8b6c8', range: '0 עד 300 מ׳ מתחת לפני הים', name: 'אפור בהיר', kind: 'below' },
  { id: 'l8', color: '#7d78a0', range: '300 מ׳ ויותר מתחת לפני הים', name: 'אפור-סגול כהה', kind: 'below' },
];
// mode 'learn': מקרא עם לחיצה לגילוי; mode 'ask': מראים צבע ובוחרים את טווח הגובה.
export function legend(step, api) {
  const mode = step.mode || 'learn';
  const el = h('div', { class: 'step legend-step' }, step.title && h('h3', {}, step.title), step.text && h('p', { class: 'say' }, bold(step.text)));
  if (mode === 'learn') {
    const seen = new Set(), cap = h('p', { class: 'imap-prog' }, `לחצו על כל צבע (${LEGEND.length})`);
    const rows = LEGEND.map(c => { const r = h('button', { class: 'lg-row', onclick: () => { sfx.pick(); r.classList.add('seen'); r.querySelector('i').textContent = c.range; seen.add(c.id); cap.textContent = seen.size >= LEGEND.length ? '✅ גיליתם את כל הצבעים!' : `גיליתם ${seen.size} מתוך ${LEGEND.length}`; if (seen.size >= LEGEND.length) api.done(); } }, h('b', { style: { background: c.color } }), h('span', {}, c.name), h('i', {}, '?')); r.dataset.id = c.id; return r; });
    el.append(cap, h('div', { class: 'lg-list' }, rows));
    el.__solve = async () => rows.forEach(r => r.click());
    return el;
  }
  const picks = shuffle([...LEGEND]).slice(0, step.rounds || 5); let i = 0;
  const sw = h('div', { class: 'lg-swatch' }), prog = h('p', { class: 'imap-prog' }), opts = h('div', { class: 'imap-opts' });
  el.append(prog, h('div', { class: 'imap-ask' }, 'מה הגובה של האזור בצבע הזה?'), sw, opts);
  const next = () => {
    if (i >= picks.length) { sw.style.background = 'transparent'; opts.replaceChildren(); prog.textContent = '🎉 מצוין!'; api.done(); celebrate(api.host, 18, false); return; }
    const c = picks[i], same = LEGEND.filter(x => x !== c && x.kind === c.kind), pool = same.length >= 3 ? same : LEGEND.filter(x => x !== c);
    prog.textContent = `${i + 1} מתוך ${picks.length}`; sw.style.background = c.color;
    opts.replaceChildren(...shuffle([c, ...shuffle(pool).slice(0, 3)]).map(o => h('button', { class: 'qz-opt', 'data-id': o.id, onclick: ev => pick(o, ev.currentTarget) }, o.range)));
  };
  const pick = (o, b) => {
    if (o === picks[i]) { sfx.correct(); b.classList.add('right'); opts.querySelectorAll('button').forEach(x => x.disabled = true); i++; setTimeout(next, 700); }
    else { sfx.wrong(); api.lose(); b.classList.add('no'); b.disabled = true; }
  };
  next();
  el.__solve = async () => { while (i < picks.length) { const k = i; const b = opts.querySelector(`button[data-id="${picks[i].id}"]`); b && b.click(); await wait(20); if (i === k) break; await wait(750); } };
  return el;
}

// ---------- דיאגרמת הגבהים בישראל (עמ' 22) ----------
export const HEIGHTS = [
  { id: 'hermon', name: 'החרמון (הפסגה הישראלית)', v: 2236 }, { id: 'shlagim', name: 'מצפה שלגים', v: 2224 }, { id: 'dov', name: 'הר דב', v: 1529 },
  { id: 'meron', name: 'הר מירון', v: 1208 }, { id: 'ramon', name: 'הר רמון', v: 1037 }, { id: 'kenaan', name: 'הר כנען', v: 955 }, { id: 'tzofim', name: 'הר הצופים', v: 828 },
  { id: 'carmel', name: 'הר הכרמל', v: 520 }, { id: 'nazrat', name: 'נצרת עילית', v: 430 }, { id: 'karmiel', name: 'כרמיאל', v: 262 }, { id: 'netanya', name: 'נתניה', v: 35 },
  { id: 'kinneret', name: 'חוף הכינרת', v: -200 }, { id: 'eingedi', name: 'עין גדי', v: -300 }, { id: 'deadsea', name: 'חוף ים המלח', v: -428 },
];
const fmt = v => (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en');
const MIN = -500, MAX = 2400, ZERO = (0 - MIN) / (MAX - MIN) * 100;
// mode 'explore': לוחצים על שורות וקוראים את הגובה. mode 'find': שאלות "לחצו על ..." עם תשובה אחת בדיאגרמה (asks:[{q,a}]).
export function heights(step, api) {
  const mode = step.mode || 'explore';
  const rows = HEIGHTS.map(x => {
    const w = Math.abs(x.v) / (MAX - MIN) * 100, left = x.v >= 0 ? ZERO : ZERO - w;
    return h('button', { class: 'ht-row ' + (x.v < 0 ? 'below' : 'above'), 'data-id': x.id },
      h('span', { class: 'ht-name' }, x.name),
      h('span', { class: 'ht-track' }, h('i', { class: 'ht-zero', style: { left: ZERO + '%' } }), h('b', { class: 'ht-bar', style: { left: left + '%', width: w + '%' } })),
      h('span', { class: 'ht-val', dir: 'ltr' }, mode === 'explore' ? fmt(x.v) : '?'));
  });
  const info = h('div', { class: 'imap-info' }), head = h('div', { class: 'imap-head' });
  const chart = h('div', { class: 'ht-chart' }, h('div', { class: 'ht-sea' }, h('span', {}, '〰️ גובה פני הים = 0')), ...rows);
  const el = h('div', { class: 'step heights-step' }, step.title && h('h3', {}, step.title), step.text && h('p', { class: 'say' }, bold(step.text)), head, chart, info);
  const row = id => rows.find(r => r.dataset.id === id);
  if (mode === 'explore') {
    const seen = new Set(), need = step.need || 6;
    head.append(h('p', { class: 'imap-prog' }, `לחצו על שורות וקראו את הגובה (לפחות ${need})`));
    rows.forEach((r, i) => r.addEventListener('click', () => {
      const x = HEIGHTS[i]; sfx.pick(); seen.add(x.id); rows.forEach(z => z.classList.remove('sel')); r.classList.add('sel');
      info.replaceChildren(h('p', { class: 'imap-fb ' + (x.v < 0 ? 'bad' : 'good') }, bold(x.v < 0 ? `**${x.name}**: ${fmt(Math.abs(x.v))} מ׳ **מתחת** לפני הים (גובה ${fmt(x.v)}).` : `**${x.name}**: ${fmt(x.v)} מ׳ **מעל** פני הים.`)));
      if (seen.size >= need) api.done();
    }));
    el.__solve = async () => rows.slice(0, need).forEach(r => r.click());
    return el;
  }
  const asks = shuffle([...step.asks]); let i = 0, misses = 0;
  const prompt = h('div', { class: 'imap-ask' }), prog = h('p', { class: 'imap-prog' }); head.append(prog, prompt);
  const ask = () => {
    if (i >= asks.length) { prompt.replaceChildren(h('b', {}, '🎉 קראתם את הדיאגרמה נכון!')); prog.textContent = ''; info.replaceChildren(); api.done(); celebrate(api.host, 18, false); return; }
    misses = 0; prog.textContent = `${i + 1} מתוך ${asks.length}`; prompt.replaceChildren(asks[i].q);
  };
  rows.forEach((r, k) => r.addEventListener('click', () => {
    if (i >= asks.length) return; const x = HEIGHTS[k];
    if (x.id === asks[i].a) { sfx.correct(); r.classList.add('found'); r.querySelector('.ht-val').textContent = fmt(x.v); info.replaceChildren(h('p', { class: 'imap-fb good' }, bold(`נכון! **${x.name}**: ${fmt(x.v)} מ׳.`))); i++; setTimeout(ask, 900); }
    else { sfx.wrong(); api.lose(); misses++; r.classList.add('bad'); setTimeout(() => r.classList.remove('bad'), 500); info.replaceChildren(h('p', { class: 'imap-fb bad' }, bold(misses >= 2 ? '💡 רמז: ' + (asks[i].hint || 'הסתכלו שוב על הבר: מי הכי ארוך?') : 'לא בדיוק. נסו שוב.'))); }
  }));
  ask();
  el.__solve = async () => { while (i < asks.length) { const k = i; const r = row(asks[i].a); r && r.click(); await wait(20); if (i === k) break; await wait(950); } };
  return el;
}
