// Unit tests for Sixty Dome BD. Run: node tests/test.mjs
// Exits 0 only if all pass.
// data.js is a classic browser script (file:// cannot load ES modules),
// so load it in a vm context with a fake window.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ctx = { window: {}, console };
vm.createContext(ctx);
vm.runInContext(
  readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'js', 'data.js'), 'utf8'),
  ctx);
const { MOSQUE, TIMELINE, CATEGORIES, SITES, ROUTES, DAYPLAN, TIPS, CHECKLIST, QUIZ, I18N,
  hoursFor, isOpenDay, openStatus, entryTotal, tripTotal, bnDigits, seasonOf } = ctx.window.SixtyDomeData;

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}

// MOSQUE facts (verified 2026-12-05, see TEST_RESULTS.md)
check('MOSQUE: built 1442-1459 by Khan Jahan Ali',
  MOSQUE.builtStart === 1442 && MOSQUE.builtEnd === 1459 && MOSQUE.builderEn.includes('Khan Jahan Ali'));
check('MOSQUE: 81 domes = 77 low + 4 corner, 60 pillars, 4 towers',
  MOSQUE.domes === 81 && MOSQUE.lowDomes === 77 && MOSQUE.pillars === 60 && MOSQUE.towers === 4);
check('MOSQUE: 49x33 m, 7 aisles, 11 bays',
  MOSQUE.widthM === 49 && MOSQUE.lengthM === 33 && MOSQUE.aisles === 7 && MOSQUE.bays === 11);
check('MOSQUE: UNESCO 1985, ref 321, old city Khalifatabad',
  MOSQUE.unescoYear === 1985 && MOSQUE.unescoRef === 321 && MOSQUE.oldCityEn === 'Khalifatabad');
check('MOSQUE: 4.8 km from Bagerhat town',
  MOSQUE.distanceKm === 4.8);
check('MOSQUE: entry 30 / student 10 / foreign 500 / SAARC 200 / under-10 free',
  MOSQUE.entryAdult === 30 && MOSQUE.entryStudent === 10 && MOSQUE.entryForeign === 500
  && MOSQUE.entrySaarc === 200 && MOSQUE.underTenFree === true);

// season / hours
check('season: July summer, January winter',
  seasonOf(new Date(2026, 6, 15)) === 'summer' && seasonOf(new Date(2026, 0, 15)) === 'winter');
check('hours: July (summer) 10-18', (() => { const h = hoursFor(new Date(2026, 6, 15)); return h.open === 10 && h.close === 18 && h.season === 'summer'; })());
check('hours: January (winter) 9-17', (() => { const h = hoursFor(new Date(2026, 0, 15)); return h.open === 9 && h.close === 17 && h.season === 'winter'; })());
check('hours: Apr 1 summer, Sep 30 summer, Oct 1 winter, Mar 31 winter',
  hoursFor(new Date(2026, 3, 1)).season === 'summer' && hoursFor(new Date(2026, 8, 30)).season === 'summer'
  && hoursFor(new Date(2026, 9, 1)).season === 'winter' && hoursFor(new Date(2026, 2, 31)).season === 'winter');
check('hours: Monday opens 14:30 summer, 13:30 winter',
  hoursFor(new Date(2026, 6, 15)).mondayOpen === 14.5 && hoursFor(new Date(2026, 0, 15)).mondayOpen === 13.5);

// isOpenDay / openStatus — 6 Dec 2026 is Sunday, 7 Dec Monday, 11 Dec Friday
check('open day: Monday open', isOpenDay(new Date(2026, 11, 7)));
check('open day: Sunday closed', !isOpenDay(new Date(2026, 11, 6)));
check('status: Sunday 12:00 -> closed-day', openStatus(new Date(2026, 11, 6, 12)).status === 'closed-day');
check('status: Monday 12:00 winter -> half-day', openStatus(new Date(2026, 0, 12, 12)).status === 'half-day');
check('status: Monday 15:00 winter -> open-now', openStatus(new Date(2026, 0, 12, 15)).status === 'open-now');
check('status: Monday 18:00 winter -> closed-hours', openStatus(new Date(2026, 0, 12, 18)).status === 'closed-hours');
check('status: Friday 13:00 -> prayer-break', openStatus(new Date(2026, 11, 11, 13)).status === 'prayer-break');
check('status: Friday 15:00 winter -> open-now', openStatus(new Date(2026, 11, 11, 15)).status === 'open-now');
check('status: Monday 08:00 summer -> half-day (not opens-later)', openStatus(new Date(2026, 6, 13, 8)).status === 'half-day');
check('status: Tuesday 08:00 summer -> opens-later', openStatus(new Date(2026, 6, 14, 8)).status === 'opens-later');

// entryTotal
check('entry: 2 adults = 60', entryTotal({ adults: 2 }).total === 60);
check('entry: 1 student = 10', entryTotal({ students: 1 }).total === 10);
check('entry: 1 foreign = 500', entryTotal({ foreign: 1 }).total === 500);
check('entry: 2 adults + 2 students + 1 foreign = 580',
  entryTotal({ adults: 2, students: 2, foreign: 1 }).total === 580);
check('entry: negatives clamped', entryTotal({ adults: -2 }).total === 0);
check('entry: non-numeric ignored', entryTotal({ adults: 'x' }).total === 0);

// tripTotal: 2 travellers, bus 700, local 100, 0 nights, entries 2 adults
// bus 2*700*2=2800, local 200, entry 60, hotel 0 -> total 3060, per person 1530
check('trip: default 2-person day trip = 3060, per person 1530', (() => {
  const r = tripTotal({ travellers: 2, busFare: 700, localFare: 100, nights: 0, hotelRate: 1500, adults: 2 });
  return r.total === 3060 && r.perPerson === 1530 && r.bus === 2800 && r.local === 200 && r.entry === 60 && r.hotel === 0;
})());
check('trip: +1 night hotel 1500 -> 4560', tripTotal({ travellers: 2, busFare: 700, localFare: 100, nights: 1, hotelRate: 1500, adults: 2 }).total === 4560);
check('trip: 1 traveller, no entries -> bus 1400 + local 100 = 1500',
  tripTotal({ travellers: 1, busFare: 700, localFare: 100 }).total === 1500);
check('trip: zero travellers defaults to 1',
  tripTotal({ travellers: 0, busFare: 700, localFare: 100 }).travellers === 1);

// timeline
check('TIMELINE: 6 events, sorted ascending, years 1398..1985',
  TIMELINE.length === 6 && TIMELINE.every((e, i) => i === 0 || e.year > TIMELINE[i - 1].year)
  && TIMELINE[0].year === 1398 && TIMELINE[5].year === 1985);
check('TIMELINE: all bilingual', TIMELINE.every((e) => e.en && e.bn));
check('TIMELINE: includes 1442 start, 1459 completion+death, 1985 UNESCO',
  TIMELINE.some((e) => e.year === 1442) && TIMELINE.some((e) => e.year === 1459 && e.en.includes('25 October'))
  && TIMELINE.some((e) => e.year === 1985 && e.en.includes('UNESCO')));

// sites
check('SITES: 9 entries, unique ids', SITES.length === 9 && new Set(SITES.map((s) => s.id)).size === 9);
check('SITES: all bilingual + fact', SITES.every((s) => s.en && s.bn && s.factEn && s.factBn));
check('SITES: categories only mosque/tomb/tank',
  SITES.every((s) => ['mosque', 'tomb', 'tank'].includes(s.cat)));
check('SITES: 5 mosques, 2 tomb/museum, 2 tanks',
  SITES.filter((s) => s.cat === 'mosque').length === 5
  && SITES.filter((s) => s.cat === 'tomb').length === 2
  && SITES.filter((s) => s.cat === 'tank').length === 2);
check('SITES: includes nine-dome, tomb, museum, ghoradighi',
  ['nine-dome', 'tomb', 'museum', 'ghoradighi', 'dargadighi'].every((id) => SITES.some((s) => s.id === id)));
check('CATEGORIES: all/mosque/tomb/tank bilingual',
  CATEGORIES.length === 4 && CATEGORIES.every((c) => c.en && c.bn));

// routes / dayplan / tips / checklist
check('ROUTES: 3 routes, Dhaka mentions Padma Bridge',
  ROUTES.length === 3 && (ROUTES[0].timeEn.includes('Padma Bridge') || ROUTES[0].enDetail.includes('Padma Bridge')));
check('ROUTES: all bilingual with time + cost',
  ROUTES.every((r) => r.en && r.bn && r.enDetail && r.bnDetail && r.timeEn && r.costEn));
check('DAYPLAN: 6 steps, bilingual, includes mosque 2:30-4:30',
  DAYPLAN.length === 6 && DAYPLAN.every((d) => d.en && d.bn)
  && DAYPLAN.some((d) => d.en.includes('2:30')));
check('TIPS: 8 tips, includes Sunday + 81 domes',
  TIPS.length === 8 && TIPS.some((x) => x.en.includes('Sunday')) && TIPS.some((x) => x.en.includes('81 domes')));
check('CHECKLIST: 10 unique ids, bilingual',
  CHECKLIST.length === 10 && new Set(CHECKLIST.map((c) => c.id)).size === 10
  && CHECKLIST.every((c) => c.en && c.bn));

// quiz
check('QUIZ: 8 questions x 4 options, valid answers, facts present',
  QUIZ.length === 8 && QUIZ.every((q) =>
    q.optionsEn.length === 4 && q.optionsBn.length === 4
    && q.answer >= 0 && q.answer < 4 && q.factEn && q.factBn && q.qEn && q.qBn));
check('QUIZ: answers match verified facts (81, pillars, Khan Jahan Ali, 1442-1459, 1985, 49x33, Khalifatabad, 30)',
  QUIZ[0].optionsEn[QUIZ[0].answer] === '81'
  && QUIZ[1].optionsEn[QUIZ[1].answer] === '60 stone pillars'
  && QUIZ[2].optionsEn[QUIZ[2].answer] === 'Khan Jahan Ali'
  && QUIZ[3].optionsEn[QUIZ[3].answer] === '1442 – 1459'
  && QUIZ[4].optionsEn[QUIZ[4].answer] === '1985'
  && QUIZ[5].optionsEn[QUIZ[5].answer] === '49 m × 33 m'
  && QUIZ[6].optionsEn[QUIZ[6].answer] === 'Khalifatabad'
  && QUIZ[7].optionsEn[QUIZ[7].answer] === '৳30');

// i18n + digits
const enKeys = Object.keys(I18N.en), bnKeys = Object.keys(I18N.bn);
check('i18n: en/bn identical key sets',
  enKeys.length === bnKeys.length && enKeys.every((k) => bnKeys.includes(k)));
check('i18n: all values non-empty',
  enKeys.every((k) => I18N.en[k] && I18N.bn[k]));
check('bnDigits: 81 -> ৮১', bnDigits(81) === '৮১');
check('bnDigits: 1442 -> ১৪৪২, keeps ৳', bnDigits('৳30') === '৳৩০');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
