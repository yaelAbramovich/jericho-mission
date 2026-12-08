// מנהל המקצועות. כל מקצוע/מבחן הוא "חבילה" (pack) בתיקייה משלו: js/subjects/<id>/pack.js.
// החבילה הפעילה נקבעת לפי מה ששמור בהתקדמות (state.subject, ברירת מחדל joshua). החלפת מקצוע = שמירה + טעינה מחדש של הדף,
// ולכן שאר הקוד יכול לקרוא את PACK כקבוע (top-level await).
// להוספת מקצוע חדש: תיקייה חדשה + pack.js, ורישום ב-REGISTRY (וב-sw.js, ראו README). hidden: true = לא מופיע בבורר.
export const REGISTRY = [
  { id: 'joshua', name: 'תנ״ך', icon: '📖', desc: 'יהושע א׳–ה׳' },
  { id: 'science', name: 'מדעים', icon: '🔬', desc: 'מערכות טכנולוגיות' },
  { id: 'history', name: 'היסטוריה', icon: '🏛️', desc: 'יוון העתיקה' },
  { id: 'geography', name: 'גיאוגרפיה', icon: '🗺️', desc: 'ישראל: מיקום, גבולות ואזורים' },
  { id: 'math', name: 'מתמטיקה', icon: '🧮', desc: 'מספרים עשרוניים, אחוזים וחקר נתונים', hidden: true },
  { id: 'geometry', name: 'גיאומטריה', icon: '📐', desc: 'פאון, פירמידה ומנסרה', hidden: true },
  { id: 'fractions', name: 'שברים', icon: '🍕', desc: 'כפל שלם בשבר ובמספר מעורב', hidden: true },   // hidden: true מסתיר מקצוע מהבורר (למשל כשהתוכן עוד לא מוכן)
];
const KEY = 'jericho.v1';
function readSubject() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    // מתג פיתוח: ‎?subject=science‎ בכתובת מחליף מקצוע (גם מקצוע מוסתר) ושומר אותו. ‎?subject=joshua‎ חוזר ליהושע.
    const q = new URLSearchParams(location.search).get('subject');
    if (q && REGISTRY.some(r => r.id === q)) { s.subject = q; localStorage.setItem(KEY, JSON.stringify(s)); return q; }
    return REGISTRY.some(r => r.id === s.subject) ? s.subject : REGISTRY[0].id;
  } catch (e) { return REGISTRY[0].id; }
}
export const SUBJECT_ID = readSubject();
export const PACK = (await import(`./${SUBJECT_ID}/pack.js`)).default;

// עזרים כלליים שנגזרים מהחבילה
export const UNITS = PACK.units;                       // היחידות (פרקים / נושאים): n, zone, title, story?
export const UNIT_NUMS = UNITS.map(u => u.n);
export const N_UNITS = UNITS.length;
export const unitLabel = n => PACK.labels.unit(n);     // "פרק ב׳"
export const unitZone = n => (UNITS.find(u => u.n === n) || {}).zone || '';
export const hasGame = (key, mode) => !!PACK.games[key] && (!mode || !PACK.games[key].modes || PACK.games[key].modes.includes(mode));
// משחק שמתאים רק לחלק מהיחידות מצהיר על כך בחבילה: games: { point: { units: [1, 2] } }. בלי units – מתאים לכל היחידות.
export const gameInUnit = (key, n) => hasGame(key) && (!PACK.games[key].units || PACK.games[key].units.includes(n));
