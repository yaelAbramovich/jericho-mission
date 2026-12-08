// חבילת המקצוע "גיאוגרפיה": חוקרים ארץ, יחידה 1 – ישראל: מיקום, גבולות וחלוקה לאזורים.
import * as C from './content.js';
import { MAP } from './map.js';
import { LESSONS } from './lessons.js';
import { hebNum } from '../../hebrew.js';

export default {
  id: 'geography', name: 'גיאוגרפיה', icon: '🗺️', appTitle: 'מבצע חוקרים ארץ',
  testDate: C.TEST_DATE,
  units: C.UNITS, overview: null, glossary: C.GLOSSARY,
  topics: C.TOPICS, duels: C.DUELS, duelUnits: { ge1: [1, 2, 3, 4], ge2: [5, 6, 7] },
  statements: C.STATEMENTS, sequences: C.SEQUENCES, boss: null, quotes: [], who: {}, refText: () => '',
  lessons: LESSONS, lessonKit: 'geography/kit.js',
  map: MAP,
  games: { hunter: { modes: ['trivia'] }, swipe: {}, order: {}, duel: {} },
  labels: {
    unit: n => `נושא ${hebNum(n)}׳`, unitShort: n => hebNum(n) + '׳', nodeLabel: n => hebNum(n),
    zoneHead: n => `אזור ${hebNum(n)}׳ · נושא ${hebNum(n)}`, allUnits: 'כל הנושאים', pickUnit: 'איזה נושא?', unitsWord: 'נושאים',
    briefing: { name: 'תדריך משימה', desc: 'הסבר קצר על הנושא' },
    overviewCard: null,
    triviaDesc: 'שאלות על ישראל: מיקום, גבולות ואזורים – עונים נכון וכובשים',
    studyHint: 'בכל נושא יש שיעור אינטראקטיבי עם מיון וחידונים, ואחריו סיכום. מתחילים מהשיעור 🎬',
  },
};
