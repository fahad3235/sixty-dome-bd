# TEST_RESULTS.md — Sixty Dome BD (run #547, 2026-12-05)

## Ground truth (verified 2026-12-05 by web search)

| Fact | Source |
|---|---|
| Built 1442–1459 by Khan Jahan Ali (Ulugh Khan Jahan), governor of the Sundarbans, reign of Sultan Nasiruddin Mahmud Shah | en.wikipedia.org/wiki/Sixty_Dome_Mosque; heritage.world; beautifulbangladesh.gov.bd |
| 81 domes (77 low in 7 rows of 11 + 4 corner towers); 60 stone pillars; 4 towers | Wikipedia infobox + article; heritage.world ("81 domes carried on sixty pillars") |
| 49 × 33 m (160 × 108 ft); 7 aisles, 11 bays; 11 doorways east, 7 north/south | Wikipedia |
| UNESCO World Heritage Site 1985 (9th session), criterion iv, ref 321, as Mosque City of Bagerhat | Wikipedia infobox; heritage.world; wikibangla.org |
| Old city Khalifatabad; ~4.8 km from Bagerhat town; largest Sultanate-period mosque in Bangladesh | Wikipedia; heritage.world |
| Khan Jahan Ali died 25 October 1459; tomb inscription gives the date; spring fair at the tomb | heritage.world; Wikipedia |
| Surveyed 1895 by Archaeological Survey of British India; restoration 1903–04; roof + 28 domes restored 1907–08 | Wikipedia (Mosque City article) |
| Museum hours: summer (Apr–Sep) 10:00–18:00, winter (Oct–Mar) 9:00–17:00; closed Sunday; Monday opens afternoon; Friday closed 12:30–14:30; courtyard 6:00–18:00 | telltrips.com (Nov 2026, citing Dept of Archaeology + Rising BD 23 Sep 2026) |
| Entry: Bangladeshi adult ৳30, student ৳10, SAARC ৳200, other foreign ৳500; under-10 free; ticket covers museum | telltrips.com (Nov 2026) |
| Dhaka–Bagerhat bus ৳600–800 non-AC, 3.5–5 h via Padma Bridge; ~200 km | unseenbangladesh.com (Nov 2026) |
| Khulna ~30 km west of Bagerhat; Bagerhat town → mosque 15–20 min by auto/CNG | travelcostcalculator.org; telltrips.com |
| Nine Dome / Singair / Bibi Begni / Ronvijoypur / Chunakhola are 15th-century Khan Jahan-style mosques; Ghoradighi + Dargadighi are the two surviving tanks | Wikipedia (Mosque City); heritage.world |

**Known conflicts, handled honestly:** entry fee guides disagree — ৳10 (trekfeed), ৳20 (unseenbangladesh, allofbd), ৳30 (telltrips, citing Dept of Archaeology via Rising BD, Sep–Nov 2026). App uses ৳30 and labels all prices "typical — confirm at the gate". One Wikipedia line says inscription 1983; infobox + heritage.world + wikibangla say 1985 (1983 was the UNESCO master-plan year) — app uses 1985. Bus-fare defaults for Khulna (৳150) and Jashore (৳350) are editable planning estimates, not sourced quotes; only the Dhaka range (৳600–800) is sourced.

## Unit tests — `node tests/test.mjs`

**51/51 PASS**, 0 failures:
- MOSQUE facts: 1442–1459 / Khan Jahan Ali, 81 = 77 + 4 / 60 pillars / 4 towers, 49×33 m / 7 aisles / 11 bays, UNESCO 1985 ref 321 / Khalifatabad, 4.8 km, entry 30/10/500/200 / under-10 free
- seasonOf / hoursFor: July summer 10–18, January winter 9–17, all four season boundaries (Apr 1, Sep 30, Oct 1, Mar 31), Monday opens 14:30 summer / 13:30 winter
- isOpenDay / openStatus: Monday open, Sunday closed, Sunday 12:00 closed-day, Monday 12:00 winter half-day, Monday 15:00 open-now, Monday 18:00 closed-hours, Friday 13:00 prayer-break, Friday 15:00 open-now, Monday 08:00 summer half-day, Tuesday 08:00 summer opens-later
- entryTotal: 2 adults = 60; 1 student = 10; 1 foreign = 500; 2+2+1 = 580; negatives clamped; non-numeric ignored
- tripTotal: default 2-person day trip = ৳3,060 (bus 2800 + local 200 + entry 60 + hotel 0), per person ৳1,530; +1 night = ৳4,560; 1 traveller = ৳1,500; zero travellers defaults to 1
- TIMELINE: 6 events, sorted ascending 1398–1985, all bilingual, includes 1442 / 1459 + 25 Oct / 1985 UNESCO
- SITES: 9 entries, unique ids, all bilingual + fact, cats mosque/tomb/tank only, 5 mosques / 2 tomb-museum / 2 tanks, includes nine-dome/tomb/museum/ghoradighi/dargadighi; CATEGORIES 4 bilingual
- ROUTES: 3 routes, Dhaka mentions Padma Bridge, all bilingual with time + cost; DAYPLAN 6 steps bilingual, includes 2:30 mosque slot; TIPS 8, includes Sunday + 81 domes; CHECKLIST 10 unique ids bilingual
- QUIZ: 8 questions × 4 options, valid answers, facts present; every answer matches a verified fact (81, 60 stone pillars, Khan Jahan Ali, 1442–1459, 1985, 49 m × 33 m, Khalifatabad, ৳30)
- i18n: en/bn identical key sets, all non-empty; bnDigits (81→৮১, ৳30→৳৩০)

## Headless-Chrome smoke — `node tests/smoke.mjs`

**46/46 PASS @ 1280×800 and 46/46 @ 390×844** (raw CDP, headless_shell-1187, file://), 0 console/page errors, 0 failed requests, 0 network requests:
- Page title / h1 / tagline / stats (81 / 60 / 1442–1459 / 1985); tab + export/import/erase buttons labelled
- Guide: why-sixty mentions 60 pillars; open badge shows a real status; December hours are winter 9:00 – 5:00; summer/winter lines; fee note ৳30
- Timeline: 6 events, mentions 1442, 1459, 1985
- Sites: 9 cards (Nine Dome, Tomb of Khan Jahan Ali, Ghoradighi present); search "nine" → 1 card; Mosques filter → 5 cards; favourite ★ toggles and shows as 1 in My Visit
- Plan: default calc ৳3,060 total / ৳1,530 per person; 1 night → ৳4,560; 3 routes (Padma Bridge); 6-step day plan; 8 tips
- Quiz: 4 options; correct answer → "Correct!" with the 81-domes fact; advances to Question 2 of 8
- Checklist: 10 items, tick 2 → 2/10, persists across reload; favourite survives reload
- Erase-all (prompt auto-answered DELETE): saved favs + checklist cleared, count resets to 0/10
- BN toggle: Bengali tagline, Bengali digits in counts, button flips to "English"
- No horizontal overflow at either width; zero console errors / failed / network requests at end

## Repairs

1. **Test bug — ROUTES expectation checked the wrong field:** expected "Padma Bridge" in `ROUTES[0].enDetail`, but it lives in `timeEn` ("3.5 – 5 hours via the Padma Bridge"). Fixed the expectation; app was right.
2. **App bug — quiz question label:** rendered "Question 2 / 8"; smoke check (and the zoo precedent) expects "Question 2 of 8". Changed the English label to "of"; Bangla keeps "প্রশ্ন ২ / ৮".
