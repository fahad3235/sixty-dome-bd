# Sixty Dome BD 🕌

Offline bilingual (English / বাংলা) visitor guide to the **Sixty Dome Mosque (ষাট গম্বুজ মসজিদ)** in Bagerhat, Bangladesh — the 15th-century centrepiece of the UNESCO World Heritage Mosque City of Bagerhat. History, nearby sites, a trip-cost planner, a one-day itinerary, visitor tips, a checklist and a quiz. No account, no network, no server: everything runs in the browser and all personal data stays in `localStorage`.

> Factory run **#547** — 2026-12-05, 18:00 slot. Status: **PUBLISHED_AND_VERIFIED** (repo + live Pages site, see below).

- **Live site:** https://fahad3235.github.io/sixty-dome-bd/ (Pages, verified 2026-12-05 ~18:52 +06 — HTTP 200, live index.html + js/data.js served)
- **Repo:** https://github.com/fahad3235/sixty-dome-bd

## The mosque, in brief

- Built **1442–1459** by **Khan Jahan Ali (Ulugh Khan Jahan)**, governor of the Sundarbans under Sultan Nasiruddin Mahmud Shah, in the planned city of **Khalifatabad** (modern Bagerhat).
- **81 domes** in total — 77 low domes in seven rows of eleven, plus one on each of the four corner towers. The name "Sixty" counts the **60 slender stone pillars** of the prayer hall, not the domes.
- **49 × 33 m** (160 × 108 ft), 7 aisles × 11 bays, 11 arched doorways on the east, 7 each on the north and south. Tughlaq style, Bengal Sultanate.
- Inscribed on the **UNESCO World Heritage List in 1985** (criterion iv, reference 321) as the Historic Mosque City of Bagerhat.
- About **4.8 km from Bagerhat town**; still a working mosque, and also served as a madrasa and assembly hall.
- **Hours (museum):** summer (Apr–Sep) 10:00 AM – 6:00 PM; winter (Oct–Mar) 9:00 AM – 5:00 PM. **Closed Sundays**, Monday opens in the afternoon, Friday closed 12:30–2:30 pm for Jummah. Courtyard 6:00 AM – 6:00 PM.
- **Tickets (typical — confirm at the gate):** Bangladeshi adult ৳30, student ৳10, SAARC ৳200, other foreign ৳500, under-10 free. One ticket covers the mosque and the museum.

## Features

1. **Guide** — the "why Sixty?" explainer, at-a-glance facts (81 domes, 60 pillars, 1442–1459, UNESCO 1985), live open-now status from the real clock, today's hours, fees and best months (Oct–Mar).
2. **Timeline** — 6 verified events from Timur's sack of Delhi (1398) through the 1895 survey, the 1903–08 restorations and the 1985 UNESCO inscription.
3. **Nearby sites** — 9 places of the Mosque City (Nine Dome, Singair, Bibi Begni, Ronvijoypur and Chunakhola mosques; the Tomb of Khan Jahan Ali; Bagerhat Museum; Ghoradighi and Dargadighi) with live search, category filters and favourites (★, persisted).
4. **Trip planner** — from Dhaka / Khulna / Jashore, travellers, editable bus fare (Dhaka–Bagerhat non-AC is usually ৳600–800), local transport, nights + hotel rate, entry tickets by category (adult / student / foreign) → itemised total and per-person cost. Default 2-person day trip: **৳3,060** (৳1,530 each).
5. **How to get there** — 3 routes (Dhaka bus via the Padma Bridge, Khulna, Bagerhat town) with time and cost, plus a 6-step one-day plan and 8 visitor tips.
6. **Quiz** — 8 questions about the mosque (domes, pillars, builder, dates, UNESCO, size, Khalifatabad, entry fee), per-answer facts and a persisted best score.
7. **My Visit** — favourite sites, a 10-item visit checklist with progress, personal notes, JSON export / strict import, typed-`DELETE` erase-all.
8. **EN / বাংলা toggle** — persisted, with Bengali digits throughout.

## Stack

- Plain HTML + CSS + JavaScript, no build step, no dependencies, no network requests.
- Data and pure logic in `js/data.js` (`window.SixtyDomeData`); UI in `js/app.js` (classic scripts — `file://` cannot load ES modules).
- Tests: `node tests/test.mjs` (unit, loads `data.js` in a `vm` context) and `node tests/smoke.mjs [1280|390]` (headless-Chrome smoke via raw CDP, no npm deps).

## Run it

```sh
# open in a browser (double-click index.html, or serve it)
python3 -m http.server 8000
# then visit http://localhost:8000

# tests
node tests/test.mjs            # 51 unit tests
node tests/smoke.mjs 1280      # 46 headless-Chrome checks @ 1280x800
node tests/smoke.mjs 390       # 46 headless-Chrome checks @ 390x844
```

## Sources (verified 2026-12-05)

- Wikipedia, "Sixty Dome Mosque" — 1442–1459, 81 domes / 60 pillars, 49 × 33 m, UNESCO 1985, 4.8 km from Bagerhat town.
- heritage.world, "Historic Mosque City of Bagerhat" — Khalifatabad, 360-mosque tradition, spring fair at the tomb, UNESCO 1985.
- telltrips.com, "Sixty Dome Mosque" (checked Nov 2026, citing bagerhat.gov.bd + Rising BD 23 Sep 2026) — entry ৳30 / student ৳10 / foreign ৳200–500, museum hours, Sunday closure, Monday half-day, Friday prayer break, leave after Maghrib.
- unseenbangladesh.com, "Bagerhat and Karamjal in One Day" (Nov 2026) — Dhaka–Bagerhat bus ৳600–800, 3.5–5 h via Padma Bridge, one-day plan timings.
- beautifulbangladesh.gov.bd — mosque description and how to get there.

**Known conflict, handled honestly:** entry-fee guides disagree — ৳10 (trekfeed), ৳20 (unseenbangladesh, allofbd) and ৳30 (telltrips, citing the Department of Archaeology via Rising BD, Sep–Nov 2026). The app uses ৳30 and labels every price "typical — confirm at the gate". One Wikipedia line says the site was inscribed in 1983; the infobox, heritage.world and wikibangla all say 1985, so the app uses 1985 (1983 was the year UNESCO drew up a master plan for the area).

## Limitations

- Unofficial visitor guide, not a government service. Hours, fees and bus fares change — confirm before travelling.
- All prices are planning estimates; the planner's fares are editable for exactly that reason.
- The app is fully offline: it cannot check live hours, closures or fares.

## Status

- **PUBLISHED_AND_VERIFIED** — repo public, all 10 files pushed in 4 commits and SHA-verified byte-identical (Bengali intact), Pages enabled (main/root) with a successful 42-second deploy, live site verified HTTP 200 on 2026-12-05 ~18:52 +06.
