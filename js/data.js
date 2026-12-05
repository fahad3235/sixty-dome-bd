// Data + pure logic for Sixty Dome BD — Sixty Dome Mosque (Shat Gombuj Masjid),
// Bagerhat, Bangladesh. Facts verified by web search 2026-12-05 (see TEST_RESULTS.md).
// Entry fee ৳30 is the majority / most-recently-checked figure (telltrips, Nov 2026,
// citing bagerhat.gov.bd + Rising BD 23 Sep 2026); other guides list ৳10 / ৳20,
// so the app labels all prices "typical — confirm at the gate".
(function () {
  'use strict';

  var MOSQUE = {
    nameEn: 'Sixty Dome Mosque',
    nameBn: 'ষাট গম্বুজ মসজিদ',
    alsoEn: 'Shat Gombuj Masjid',
    alsoBn: 'শাট গম্বুজ মসজিদ',
    locationEn: 'Bagerhat, Khulna Division',
    locationBn: 'বাগেরহাট, খুলনা বিভাগ',
    builtStart: 1442,
    builtEnd: 1459,
    builderEn: 'Khan Jahan Ali (Ulugh Khan Jahan)',
    builderBn: 'খান জাহান আলী (উলুগ খান জাহান)',
    domes: 81,
    lowDomes: 77,
    pillars: 60,
    towers: 4,
    widthM: 49,
    lengthM: 33,
    aisles: 7,
    bays: 11,
    unescoYear: 1985,
    unescoRef: 321,
    oldCityEn: 'Khalifatabad',
    oldCityBn: 'খলিফাতাবাদ',
    distanceKm: 4.8,
    entryAdult: 30,
    entryStudent: 10,
    entryForeign: 500,
    entrySaarc: 200,
    underTenFree: true,
    bestMonthsEn: 'October – March',
    bestMonthsBn: 'অক্টোবর – মার্চ'
  };

  // Museum (ticketed) hours — Department of Archaeology via telltrips, Nov 2026:
  // summer (1 Apr – 30 Sep) 10:00–18:00, winter (1 Oct – 31 Mar) 9:00–17:00;
  // closed Sunday; Monday opens in the afternoon; Friday closed 12:30–14:30 (Jummah);
  // 1:00–1:30 pm lunch break. Courtyard itself is open 6:00–18:00.
  function seasonOf(date) {
    var m = date.getMonth() + 1;
    return (m >= 4 && m <= 9) ? 'summer' : 'winter';
  }
  function hoursFor(date) {
    var season = seasonOf(date);
    if (season === 'summer') return { season: 'summer', open: 10, close: 18, mondayOpen: 14.5, label: '10:00 AM – 6:00 PM' };
    return { season: 'winter', open: 9, close: 17, mondayOpen: 13.5, label: '9:00 AM – 5:00 PM' };
  }
  function isOpenDay(date) {
    return date.getDay() !== 0; // museum closed every Sunday
  }
  // date: Date (local). Returns {status, detail} where status is one of
  // closed-day | half-day | prayer-break | open-now | opens-later | closed-hours
  function openStatus(date) {
    var day = date.getDay();
    var h = hoursFor(date);
    var now = date.getHours() + date.getMinutes() / 60;
    if (day === 0) return { status: 'closed-day', detail: 'Closed today (Sunday)' };
    if (day === 1 && now < h.mondayOpen) return { status: 'half-day', detail: 'Opens this afternoon' };
    if (day === 5 && now >= 12.5 && now < 14.5) return { status: 'prayer-break', detail: 'Closed for Jummah prayers' };
    var open = (day === 1) ? h.mondayOpen : h.open;
    if (now < open) return { status: 'opens-later', detail: 'Opens today' };
    if (now >= h.close) return { status: 'closed-hours', detail: 'Closed for today' };
    return { status: 'open-now', detail: 'Open now' };
  }

  function num(v) {
    var n = Number(v);
    return (isFinite(n) && n > 0) ? Math.floor(n) : 0;
  }
  function entryTotal(o) {
    o = o || {};
    var adults = num(o.adults), students = num(o.students), foreign = num(o.foreign);
    var total = adults * MOSQUE.entryAdult + students * MOSQUE.entryStudent + foreign * MOSQUE.entryForeign;
    return { adults: adults, students: students, foreign: foreign, total: total };
  }
  // One-way bus fare is per person; return = 2x. hotelRate is per night for the group.
  function tripTotal(o) {
    o = o || {};
    var travellers = num(o.travellers) || 1;
    var busFare = num(o.busFare);
    var localFare = num(o.localFare);
    var nights = num(o.nights);
    var hotelRate = num(o.hotelRate);
    var entry = entryTotal(o);
    var bus = 2 * busFare * travellers;
    var local = localFare * travellers;
    var hotel = nights * hotelRate;
    return {
      travellers: travellers, bus: bus, local: local, hotel: hotel,
      entry: entry.total, total: bus + local + hotel + entry.total,
      perPerson: Math.round((bus + local + hotel + entry.total) / travellers)
    };
  }

  var TIMELINE = [
    { year: 1398, en: 'Timur sacks Delhi. Ulugh Khan Jahan — later Khan Jahan Ali — soon after comes to Bengal and receives the Sundarbans as a fief.', bn: 'তৈমুর দিল্লি লুণ্ঠন করেন। এর কিছুদিন পর উলুগ খান জাহান — পরবর্তীতে খান জাহান আলী — বাংলায় আসেন এবং সুন্দরবন জায়গির হিসেবে পান।' },
    { year: 1442, en: 'Construction of the Sixty Dome Mosque begins, in the reign of Sultan Nasiruddin Mahmud Shah of the Bengal Sultanate.', bn: 'বাংলা সুলতানি আমলের সুলতান নাসিরউদ্দিন মাহমুদ শাহের শাসনকালে ষাট গম্বুজ মসজিদের নির্মাণ শুরু হয়।' },
    { year: 1459, en: 'The mosque is completed. Khan Jahan Ali dies on 25 October 1459 and is buried in the tomb he had built near the mosque.', bn: 'মসজিদের নির্মাণ শেষ হয়। ১৪৫৯ সালের ২৫ অক্টোবর খান জাহান আলী মারা যান এবং মসজিদের পাশে নিজের তৈরি করা সমাধিতে তাঁকে দাফন করা হয়।' },
    { year: 1895, en: 'The Archaeological Survey of British India surveys the mosque city, after centuries under forest and vegetation.', bn: 'ব্রিটিশ ভারতের প্রত্নতাত্ত্বিক জরিপ মসজিদের শহরটি জরিপ করে, বহু শতাব্দী বনজঙ্গলের আড়ালে থাকার পর।' },
    { year: 1904, en: 'Restoration is put into effect (1903–04); in 1907–08 part of the roof and 28 domes are restored.', bn: 'সংস্কারকাজ শুরু হয় (১৯০৩–০৪); ১৯০৭–০৮ সালে ছাদের একাংশ ও ২৮টি গম্বুজ পুনরুদ্ধার করা হয়।' },
    { year: 1985, en: 'The Historic Mosque City of Bagerhat is inscribed on the UNESCO World Heritage List (criterion iv, reference 321).', bn: 'বাগেরহাটের ঐতিহাসিক মসজিদের শহর ইউনেস্কো বিশ্ব ঐতিহ্য তালিকায় অন্তর্ভুক্ত হয় (মানদণ্ড iv, রেফারেন্স ৩২১)।' }
  ];

  var CATEGORIES = [
    { id: 'all', en: 'All sites', bn: 'সব স্থান' },
    { id: 'mosque', en: 'Mosques', bn: 'মসজিদ' },
    { id: 'tomb', en: 'Tomb & Museum', bn: 'সমাধি ও জাদুঘর' },
    { id: 'tank', en: 'Tanks (Dighi)', bn: 'দিঘি' }
  ];

  var SITES = [
    { id: 'nine-dome', cat: 'mosque', en: 'Nine Dome Mosque', bn: 'নয় গম্বুজ মসজিদ',
      factEn: 'A 15th-century mosque with nine domes, built in the Khan Jahan style near the tomb of Khan Jahan Ali.',
      factBn: 'খান জাহান আলীর সমাধির কাছে অবস্থিত ১৫শ শতাব্দীর নয় গম্বুজবিশিষ্ট মসজিদ।' },
    { id: 'singair', cat: 'mosque', en: 'Singair Mosque', bn: 'সিঙ্গাইর মসজিদ',
      factEn: 'A single-domed 15th-century mosque with very thick walls and round corner towers, typical of the Khan Jahan style.',
      factBn: 'খান জাহান ধাঁচের এক গম্বুজবিশিষ্ট ১৫শ শতাব্দীর মসজিদ — দেয়াল খুব পুরু, কোণায় গোলাকার টাওয়ার।' },
    { id: 'bibi-begni', cat: 'mosque', en: 'Bibi Begni Mosque', bn: 'বিবি বেগনি মসজিদ',
      factEn: 'A single-domed 15th-century mosque; tradition says it is named for a wife of Khan Jahan Ali.',
      factBn: 'এক গম্বুজবিশিষ্ট ১৫শ শতাব্দীর মসজিদ; লোককথায় এটি খান জাহান আলীর স্ত্রীর নামে নামকরণ করা।' },
    { id: 'ronvijoypur', cat: 'mosque', en: 'Ronvijoypur Mosque', bn: 'রণবিজয়পুর মসজিদ',
      factEn: 'A large single-domed mosque of the Mosque City, one of the biggest single-domed Sultanate mosques in Bangladesh.',
      factBn: 'মসজিদের শহরের একটি বড় এক গম্বুজবিশিষ্ট মসজিদ — বাংলাদেশের সুলতানি আমলের বৃহত্তম এক গম্বুজ মসজিদগুলোর একটি।' },
    { id: 'chunakhola', cat: 'mosque', en: 'Chunakhola Mosque', bn: 'চুনাখোলা মসজিদ',
      factEn: 'A single-domed 15th-century mosque of the Mosque City, with terracotta ornament and round corner towers.',
      factBn: 'মসজিদের শহরের এক গম্বুজবিশিষ্ট ১৫শ শতাব্দীর মসজিদ — টেরাকোটা অলংকরণ ও গোলাকার কোণার টাওয়ারসহ।' },
    { id: 'tomb', cat: 'tomb', en: 'Tomb of Khan Jahan Ali', bn: 'খান জাহান আলীর সমাধি',
      factEn: 'The tomb of the founder, dated by its inscription to his death on 25 October 1459. A working shrine — a large fair is held here every spring.',
      factBn: 'প্রতিষ্ঠাতার সমাধি — শিলালিপি অনুযায়ী তিনি ১৪৫৯ সালের ২৫ অক্টোবর মারা যান। এটি একটি জীবন্ত দরগা — প্রতি বসন্তে এখানে বড় মেলা বসে।' },
    { id: 'museum', cat: 'tomb', en: 'Bagerhat Museum', bn: 'বাগেরহাট জাদুঘর',
      factEn: 'A small museum in the Sixty Dome Mosque compound holding finds from the area. Entry is included in the mosque ticket.',
      factBn: 'ষাট গম্বুজ মসজিদ চত্বরে অবস্থিত ছোট জাদুঘর — এলাকার প্রত্ননিদর্শন সংরক্ষিত আছে। মসজিদের টিকিটেই প্রবেশ করা যায়।' },
    { id: 'ghoradighi', cat: 'tank', en: 'Ghoradighi', bn: 'ঘোড়াদিঘি',
      factEn: 'One of the two great excavated tanks of Khalifatabad that still survive — the planned city stored its fresh water in such dighis.',
      factBn: 'খলিফাতাবাদের দুটি বড় খননকৃত দিঘির একটি যা এখনো টিকে আছে — পরিকল্পিত শহরটি এভাবেই মিঠা পানি সংরক্ষণ করত।' },
    { id: 'dargadighi', cat: 'tank', en: 'Dargadighi (Khanjeli Dighi)', bn: 'দরগাদিঘি (খানজেলি দিঘি)',
      factEn: 'The great tank beside the tomb of Khan Jahan Ali — the second of the two surviving tanks of the old planned city.',
      factBn: 'খান জাহান আলীর সমাধির পাশের বড় দিঘি — পুরোনো পরিকল্পিত শহরের টিকে থাকা দুটি দিঘির দ্বিতীয়টি।' }
  ];

  var ROUTES = [
    { id: 'dhaka-bus', en: 'Dhaka → Bagerhat by bus', bn: 'ঢাকা → বাগেরহাট বাসে',
      timeEn: '3.5 – 5 hours via the Padma Bridge', timeBn: 'পদ্মা সেতু হয়ে ৩.৫ – ৫ ঘণ্টা',
      costEn: 'About ৳600 – 800 (non-AC)', costBn: 'প্রায় ৳৬০০ – ৮০০ (নন-এসি)',
      enDetail: 'Direct buses (Sohag, Dola, Meghna and others) leave Dhaka terminals for Bagerhat; from Bagerhat town an auto or CNG takes 15–20 minutes to the mosque.',
      bnDetail: 'ঢাকার টার্মিনাল থেকে বাগেরহাটের সরাসরি বাস (সোহাগ, দোলা, মেঘনা প্রমুখ) ছাড়ে; বাগেরহাট শহর থেকে অটো বা সিএনজিতে মসজিদে যেতে ১৫–২০ মিনিট লাগে।' },
    { id: 'khulna', en: 'Khulna → Bagerhat', bn: 'খুলনা → বাগেরহাট',
      timeEn: 'About 1 – 1.5 hours by bus', timeBn: 'বাসে প্রায় ১ – ১.৫ ঘণ্টা',
      costEn: 'Local bus fare (confirm locally)', costBn: 'লোকাল বাস ভাড়া (স্থানীয়ভাবে যাচাই করুন)',
      enDetail: 'Khulna, about 30 km west, is the gateway city. Regular buses run Khulna to Bagerhat town, then an auto or CNG to the mosque.',
      bnDetail: 'প্রায় ৩০ কিমি পশ্চিমে খুলনা প্রবেশদ্বার শহর। খুলনা থেকে বাগেরহাট শহরে নিয়মিত বাস চলে, তারপর অটো বা সিএনজিতে মসজিদ।' },
    { id: 'local', en: 'Bagerhat town → the mosque', bn: 'বাগেরহাট শহর → মসজিদ',
      timeEn: '15 – 20 minutes', timeBn: '১৫ – ২০ মিনিট',
      costEn: 'Auto / CNG / easy-bike', costBn: 'অটো / সিএনজি / ইজিবাইক',
      enDetail: 'The mosque stands about 5 km from Bagerhat town, on the roadside — buses, microbuses, CNGs and easy-bikes all run there from the district bus stand.',
      bnDetail: 'মসজিদটি বাগেরহাট শহর থেকে প্রায় ৫ কিমি দূরে, রাস্তার ধারে — জেলা বাসস্ট্যান্ড থেকে বাস, মাইক্রোবাস, সিএনজি ও ইজিবাইক চলে।' }
  ];

  var DAYPLAN = [
    { timeEn: 'Night before', timeBn: 'আগের রাত', en: 'Take a night bus from Dhaka (around 11 pm – midnight) and reach Bagerhat at dawn.', bn: 'ঢাকা থেকে রাতের বাস ধরুন (রাত ১১টা – ১২টার দিকে) এবং ভোরে বাগেরহাট পৌঁছান।' },
    { timeEn: 'Morning', timeBn: 'সকাল', en: 'Tomb of Khan Jahan Ali and Dargadighi, then the Nine Dome Mosque nearby.', bn: 'খান জাহান আলীর সমাধি ও দরগাদিঘি দেখুন, তারপর কাছের নয় গম্বুজ মসজিদ।' },
    { timeEn: 'Midday', timeBn: 'দুপুর', en: 'Lunch in Bagerhat town. Note the mosque pauses entry 12:30 – 2:30 pm on Fridays for Jummah prayers.', bn: 'বাগেরহাট শহরে দুপুরের খাবার। মনে রাখবেন শুক্রবার জুমার নামাজের জন্য ১২:৩০ – ২:৩০ পর্যন্ত প্রবেশ বন্ধ থাকে।' },
    { timeEn: '2:30 – 4:30 pm', timeBn: 'দুপুর ২:৩০ – বিকেল ৪:৩০', en: 'The Sixty Dome Mosque and the museum in its compound — allow 1.5 to 2 hours.', bn: 'ষাট গম্বুজ মসজিদ ও চত্বরের জাদুঘর — ১.৫ থেকে ২ ঘণ্টা সময় রাখুন।' },
    { timeEn: 'Late afternoon', timeBn: 'বিকেলের শেষ', en: 'Singair, Bibi Begni, Ronvijoypur and Chunakhola mosques, and Ghoradighi in the afternoon light.', bn: 'বিকেলের আলোয় সিঙ্গাইর, বিবি বেগনি, রণবিজয়পুর ও চুনাখোলা মসজিদ এবং ঘোড়াদিঘি দেখুন।' },
    { timeEn: 'Night', timeBn: 'রাত', en: 'Night bus from Bagerhat back to Dhaka — a full day trip in one day.', bn: 'বাগেরহাট থেকে রাতের বাসে ঢাকা ফিরুন — এক দিনেই পুরো ভ্রমণ।' }
  ];

  var TIPS = [
    { en: 'Best months to visit are October – March, the cool dry season.', bn: 'ভ্রমণের সেরা সময় অক্টোবর – মার্চ, শীতল শুষ্ক মৌসুম।' },
    { en: 'The museum is closed every Sunday and opens in the afternoon on Mondays — plan around it.', bn: 'জাদুঘর প্রতি রবিবার বন্ধ থাকে এবং সোমবার বিকেলে খোলে — সে অনুযায়ী পরিকল্পনা করুন।' },
    { en: 'It is still a working mosque: do not walk around inside during prayers, and dress modestly.', bn: 'এটি এখনো একটি চালু মসজিদ: নামাজের সময় ভেতরে ঘোরাঘুরি করবেন না এবং শালীন পোশাক পরুন।' },
    { en: 'Visitors are asked to leave the compound after Maghrib prayers.', bn: 'মাগরিবের নামাজের পর চত্বর ত্যাগ করতে বলা হয়।' },
    { en: 'One ticket covers the mosque and the museum. Carry cash — there is no online booking.', bn: 'এক টিকিটেই মসজিদ ও জাদুঘর দেখা যায়। নগদ টাকা সঙ্গে রাখুন — অনলাইন বুকিং নেই।' },
    { en: 'Allow 1.5 – 2 hours for the mosque and museum together.', bn: 'মসজিদ ও জাদুঘর একসঙ্গে দেখতে ১.৫ – ২ ঘণ্টা সময় রাখুন।' },
    { en: 'Entry fees are typical prices — confirm at the gate; guides disagree (৳10 / ৳20 / ৳30).', bn: 'প্রবেশমূল্য আনুমানিক — গেটে যাচাই করুন; গাইডগুলোতে ভিন্ন ভিন্ন দাম আছে (৳১০ / ৳২০ / ৳৩০)।' },
    { en: 'The name comes from the 60 stone pillars, not the domes — there are 81 domes in total.', bn: 'নামটি ৬০টি পাথরের স্তম্ভ থেকে এসেছে, গম্বুজ থেকে নয় — মোট গম্বুজ ৮১টি।' }
  ];

  var CHECKLIST = [
    { id: 'ticket', en: 'Buy the entry ticket (covers mosque + museum)', bn: 'প্রবেশ টিকিট কিনুন (মসজিদ + জাদুঘর)' },
    { id: 'mosque', en: 'Walk the prayer hall — count the 60 pillars', bn: 'নামাজের হল ঘুরে দেখুন — ৬০টি স্তম্ভ গুনুন' },
    { id: 'domes', en: 'Count the domes from outside (77 + 4 corner = 81)', bn: 'বাইরে থেকে গম্বুজ গুনুন (৭৭ + ৪ কোণার = ৮১)' },
    { id: 'museum', en: 'Visit the Bagerhat Museum in the compound', bn: 'চত্বরের বাগেরহাট জাদুঘর দেখুন' },
    { id: 'tomb', en: 'Visit the Tomb of Khan Jahan Ali', bn: 'খান জাহান আলীর সমাধি দেখুন' },
    { id: 'dighi', en: 'See Dargadighi and Ghoradighi, the old city tanks', bn: 'দরগাদিঘি ও ঘোড়াদিঘি দেখুন' },
    { id: 'nine', en: 'Stop at the Nine Dome Mosque', bn: 'নয় গম্বুজ মসজিদে থামুন' },
    { id: 'photo', en: 'Take a photo of the mosque in afternoon light', bn: 'বিকেলের আলোয় মসজিদের ছবি তুলুন' },
    { id: 'cash', en: 'Carry cash — no online booking or card counter', bn: 'নগদ টাকা সঙ্গে রাখুন — অনলাইন বুকিং বা কার্ড কাউন্টার নেই' },
    { id: 'respect', en: 'Dress modestly and keep quiet during prayers', bn: 'শালীন পোশাক পরুন ও নামাজের সময় নীরব থাকুন' }
  ];

  var QUIZ = [
    { qEn: 'How many domes does the Sixty Dome Mosque actually have?', qBn: 'ষাট গম্বুজ মসজিদে আসলে কয়টি গম্বুজ আছে?',
      optionsEn: ['60', '77', '81', '49'], optionsBn: ['৬০', '৭৭', '৮১', '৪৯'], answer: 2,
      factEn: '77 low domes in seven rows of eleven, plus one dome on each of the four corner towers — 81 in total.',
      factBn: 'এগারোটি করে সাত সারিতে ৭৭টি নিচু গম্বুজ, সাথে চার কোণার টাওয়ারে চারটি — মোট ৮১টি।' },
    { qEn: 'What does the "sixty" in the name refer to?', qBn: 'নামের "ষাট" আসলে কী বোঝায়?',
      optionsEn: ['60 domes', '60 stone pillars', '60 doorways', '60 metres long'], optionsBn: ['৬০টি গম্বুজ', '৬০টি পাথরের স্তম্ভ', '৬০টি দরজা', '৬০ মিটার লম্বা'], answer: 1,
      factEn: 'The hall is divided by a forest of 60 slender stone columns — the name counts the pillars, not the domes.',
      factBn: 'হলটি ৬০টি সরু পাথরের স্তম্ভ দিয়ে ভাগ করা — নামটি গম্বুজ নয়, স্তম্ভ গুনে হয়েছে।' },
    { qEn: 'Who built the Sixty Dome Mosque?', qBn: 'ষাট গম্বুজ মসজিদ কে নির্মাণ করেন?',
      optionsEn: ['Shah Jahan', 'Khan Jahan Ali', 'Sher Shah Suri', 'Isa Khan'], optionsBn: ['শাহ জাহান', 'খান জাহান আলী', 'শের শাহ সুরি', 'ঈসা খান'], answer: 1,
      factEn: 'Khan Jahan Ali (Ulugh Khan Jahan), governor of the Sundarbans under Sultan Nasiruddin Mahmud Shah.',
      factBn: 'সুলতান নাসিরউদ্দিন মাহমুদ শাহের আমলে সুন্দরবনের শাসক খান জাহান আলী (উলুগ খান জাহান)।' },
    { qEn: 'When was the mosque built?', qBn: 'মসজিদটি কখন নির্মিত হয়?',
      optionsEn: ['1204 – 1210', '1442 – 1459', '1576 – 1590', '1680 – 1682'], optionsBn: ['১২০৪ – ১২১০', '১৪৪২ – ১৪৫৯', '১৫৭৬ – ১৫৯০', '১৬৮০ – ১৬৮২'], answer: 1,
      factEn: 'Construction began in 1442 and was completed in 1459, the year Khan Jahan Ali died.',
      factBn: 'নির্মাণ শুরু ১৪৪২ সালে, শেষ ১৪৫৯ সালে — যে বছর খান জাহান আলী মারা যান।' },
    { qEn: 'In which year did UNESCO list the Mosque City of Bagerhat?', qBn: 'বাগেরহাটের মসজিদের শহর কোন সালে ইউনেস্কো তালিকায় ওঠে?',
      optionsEn: ['1972', '1983', '1985', '1997'], optionsBn: ['১৯৭২', '১৯৮৩', '১৯৮৫', '১৯৯৭'], answer: 2,
      factEn: 'Inscribed in 1985 (9th session), criterion iv, reference no. 321 — as the Historic Mosque City of Bagerhat.',
      factBn: '১৯৮৫ সালে (৯ম অধিবেশন) তালিকাভুক্ত হয়, মানদণ্ড iv, রেফারেন্স ৩২১ — বাগেরহাটের ঐতিহাসিক মসজিদের শহর হিসেবে।' },
    { qEn: 'How big is the mosque building?', qBn: 'মসজিদ ভবনটি কত বড়?',
      optionsEn: ['49 m × 33 m', '33 m × 33 m', '60 m × 40 m', '81 m × 49 m'], optionsBn: ['৪৯ মি × ৩৩ মি', '৩৩ মি × ৩৩ মি', '৬০ মি × ৪০ মি', '৮১ মি × ৪৯ মি'], answer: 0,
      factEn: '49 by 33 metres (160 by 108 feet) — the largest mosque of Sultanate Bengal.',
      factBn: '৪৯ বাই ৩৩ মিটার (১৬০ বাই ১০৮ ফুট) — সুলতানি বাংলার বৃহত্তম মসজিদ।' },
    { qEn: 'What was Bagerhat called when Khan Jahan Ali founded it?', qBn: 'খান জাহান আলী যখন বাগেরহাট প্রতিষ্ঠা করেন, তখন এর নাম কী ছিল?',
      optionsEn: ['Khalifatabad', 'Jahangirnagar', 'Gaur', 'Sonargaon'], optionsBn: ['খলিফাতাবাদ', 'জাহাঙ্গীরনগর', 'গৌড়', 'সোনারগাঁ'], answer: 0,
      factEn: 'Khalifatabad — a planned brick city of mosques, tanks and roads on the edge of the Sundarbans.',
      factBn: 'খলিফাতাবাদ — সুন্দরবনের ধারে মসজিদ, দিঘি ও রাস্তা দিয়ে গড়া একটি পরিকল্পিত ইটের শহর।' },
    { qEn: 'What is the typical entry fee for a Bangladeshi adult?', qBn: 'বাংলাদেশি প্রাপ্তবয়স্কদের সাধারণ প্রবেশমূল্য কত?',
      optionsEn: ['Free', '৳10', '৳30', '৳100'], optionsBn: ['ফ্রি', '৳১০', '৳৩০', '৳১০০'], answer: 2,
      factEn: '৳30 per adult (students ৳10; SAARC visitors ৳200, other foreigners ৳500) — the most recently checked figure, Nov 2026; confirm at the gate.',
      factBn: 'প্রাপ্তবয়স্ক ৳৩০ (শিক্ষার্থী ৳১০; সার্কভুক্ত দর্শক ৳২০০, অন্য বিদেশি ৳৫০০) — সর্বশেষ যাচাইকৃত হিসাব, নভেম্বর ২০২৬; গেটে যাচাই করুন।' }
  ];

  var I18N = {
    en: {
      tagline: 'UNESCO World Heritage mosque city of Bagerhat — a 15th-century guide, trip planner and quiz.',
      tabGuide: 'Guide', tabTimeline: 'Timeline', tabSites: 'Nearby Sites', tabPlan: 'Trip Planner', tabQuiz: 'Quiz', tabMine: 'My Visit',
      whyTitle: 'Why "Sixty" when there are 81 domes?',
      whyText: 'The name counts the pillars, not the domes. The prayer hall is divided into 7 aisles and 11 bays by 60 slender stone columns, and the roof carries 77 low domes in seven rows of eleven — plus one dome on each of the four corner towers, making 81 in total.',
      factsTitle: 'The mosque at a glance',
      visitTitle: 'Visiting today',
      openNow: 'Open now', opensLater: 'Opens today', closedHours: 'Closed for today', closedDay: 'Closed today (Sunday)', halfDay: 'Opens this afternoon', prayerBreak: 'Closed for Jummah prayers',
      summerHours: 'Summer (Apr – Sep): 10:00 AM – 6:00 PM', winterHours: 'Winter (Oct – Mar): 9:00 AM – 5:00 PM',
      museumClosed: 'Museum closed Sundays; Monday opens in the afternoon; Friday closed 12:30 – 2:30 pm for Jummah.',
      feeNote: 'Entry (typical — confirm at the gate): Bangladeshi adult ৳30, student ৳10, SAARC ৳200, other foreign ৳500, under-10 free. Ticket covers the museum.',
      bestTime: 'Best time to visit: October – March.',
      timelineTitle: 'From forest fief to World Heritage',
      sitesTitle: 'Nine places of the Mosque City',
      searchPh: 'Search sites…', countSites: 'sites',
      planTitle: 'Plan your trip',
      fromCity: 'Travelling from', travellers: 'Travellers', busFare: 'Bus fare, one way (per person) ৳', localFare: 'Local transport (per person) ৳', nights: 'Nights to stay', hotelRate: 'Hotel, per night (group) ৳',
      adults: 'Adults', students: 'Students', foreign: 'Foreign visitors',
      busLabel: 'Bus (return)', localLabel: 'Local transport', entryLabel: 'Entry tickets', hotelLabel: 'Hotel', totalLabel: 'Total trip cost', perPersonLabel: 'Per person',
      estimateNote: 'Planning estimates — bus fares are editable; confirm prices before you travel.',
      routesTitle: 'How to get there', dayplanTitle: 'A one-day plan', tipsTitle: 'Visitor tips',
      quizTitle: 'Test what you learned', quizStart: 'Start quiz', quizNext: 'Next question', quizDone: 'Quiz finished!',
      quizScore: 'Score', bestScore: 'Best score', correct: 'Correct!', wrong: 'Not quite.',
      mineTitle: 'My visit', favTitle: 'Favourite sites', checkTitle: 'Visit checklist', notesTitle: 'My notes',
      notesPh: 'Write anything — bus times, a guide’s number, what to see again…',
      exportBtn: 'Export JSON', importBtn: 'Import JSON', eraseBtn: 'Erase all', langBtn: 'বাংলা',
      eraseConfirm: 'Type DELETE to erase everything',
      saved: 'Saved', empty: 'Nothing saved yet.',
      footer: 'Unofficial visitor guide, not a government service. Facts checked against published sources, Nov–Dec 2026; hours and prices change — confirm before you travel.'
    },
    bn: {
      tagline: 'বাগেরহাটের ইউনেস্কো বিশ্ব ঐতিহ্য মসজিদের শহর — ১৫শ শতাব্দীর গাইড, ভ্রমণ পরিকল্পনা ও কুইজ।',
      tabGuide: 'গাইড', tabTimeline: 'ইতিহাস', tabSites: 'আশেপাশের স্থান', tabPlan: 'ভ্রমণ পরিকল্পনা', tabQuiz: 'কুইজ', tabMine: 'আমার ভ্রমণ',
      whyTitle: 'গম্বুজ ৮১টি হলে নাম "ষাট" কেন?',
      whyText: 'নামটি গম্বুজ নয়, স্তম্ভ গুনে হয়েছে। নামাজের হলটি ৭টি আইল ও ১১টি বে-তে ভাগ করা ৬০টি সরু পাথরের স্তম্ভ দিয়ে, আর ছাদে এগারোটি করে সাত সারিতে ৭৭টি নিচু গম্বুজ — সাথে চার কোণার টাওয়ারে চারটি, মোট ৮১টি।',
      factsTitle: 'এক নজরে মসজিদ',
      visitTitle: 'আজকের ভ্রমণ',
      openNow: 'এখন খোলা', opensLater: 'আজ খুলবে', closedHours: 'আজকের জন্য বন্ধ', closedDay: 'আজ বন্ধ (রবিবার)', halfDay: 'আজ বিকেলে খুলবে', prayerBreak: 'জুমার নামাজের জন্য বন্ধ',
      summerHours: 'গ্রীষ্ম (এপ্রিল – সেপ্টেম্বর): সকাল ১০:০০ – সন্ধ্যা ৬:০০', winterHours: 'শীত (অক্টোবর – মার্চ): সকাল ৯:০০ – বিকেল ৫:০০',
      museumClosed: 'জাদুঘর রবিবার বন্ধ; সোমবার বিকেলে খোলে; শুক্রবার জুমার জন্য ১২:৩০ – ২:৩০ বন্ধ।',
      feeNote: 'প্রবেশমূল্য (আনুমানিক — গেটে যাচাই করুন): বাংলাদেশি প্রাপ্তবয়স্ক ৳৩০, শিক্ষার্থী ৳১০, সার্ক ৳২০০, অন্য বিদেশি ৳৫০০, ১০ বছরের কম ফ্রি। টিকিটে জাদুঘরও অন্তর্ভুক্ত।',
      bestTime: 'ভ্রমণের সেরা সময়: অক্টোবর – মার্চ।',
      timelineTitle: 'বনের জায়গির থেকে বিশ্ব ঐতিহ্য',
      sitesTitle: 'মসজিদের শহরের নয়টি স্থান',
      searchPh: 'স্থান খুঁজুন…', countSites: 'টি স্থান',
      planTitle: 'ভ্রমণের পরিকল্পনা করুন',
      fromCity: 'যাত্রা শুরু', travellers: 'ভ্রমণকারী', busFare: 'বাস ভাড়া, একদিকে (জনপ্রতি) ৳', localFare: 'স্থানীয় যাতায়াত (জনপ্রতি) ৳', nights: 'থাকার রাত', hotelRate: 'হোটেল, প্রতি রাত (দলের) ৳',
      adults: 'প্রাপ্তবয়স্ক', students: 'শিক্ষার্থী', foreign: 'বিদেশি দর্শক',
      busLabel: 'বাস (যাওয়া-আসা)', localLabel: 'স্থানীয় যাতায়াত', entryLabel: 'প্রবেশ টিকিট', hotelLabel: 'হোটেল', totalLabel: 'মোট ভ্রমণ খরচ', perPersonLabel: 'জনপ্রতি',
      estimateNote: 'পরিকল্পনার আনুমানিক হিসাব — বাস ভাড়া পরিবর্তন করা যায়; ভ্রমণের আগে দাম যাচাই করুন।',
      routesTitle: 'যেভাবে যাবেন', dayplanTitle: 'এক দিনের পরিকল্পনা', tipsTitle: 'দর্শকদের জন্য পরামর্শ',
      quizTitle: 'যা শিখলেন যাচাই করুন', quizStart: 'কুইজ শুরু করুন', quizNext: 'পরের প্রশ্ন', quizDone: 'কুইজ শেষ!',
      quizScore: 'স্কোর', bestScore: 'সেরা স্কোর', correct: 'সঠিক!', wrong: 'হয়নি।',
      mineTitle: 'আমার ভ্রমণ', favTitle: 'পছন্দের স্থান', checkTitle: 'ভ্রমণ চেকলিস্ট', notesTitle: 'আমার নোট',
      notesPh: 'যা খুশি লিখুন — বাসের সময়, গাইডের নম্বর, আবার যা দেখতে চান…',
      exportBtn: 'JSON এক্সপোর্ট', importBtn: 'JSON ইমপোর্ট', eraseBtn: 'সব মুছুন', langBtn: 'English',
      eraseConfirm: 'সবকিছু মুছতে DELETE লিখুন',
      saved: 'সংরক্ষিত হয়েছে', empty: 'এখনো কিছু সংরক্ষিত হয়নি।',
      footer: 'অনানুষ্ঠানিক ভ্রমণ গাইড, সরকারি সেবা নয়। তথ্য প্রকাশিত সূত্র থেকে যাচাই করা, নভেম্বর–ডিসেম্বর ২০২৬; সময় ও দাম পরিবর্তন হতে পারে — ভ্রমণের আগে যাচাই করুন।'
    }
  };

  var BN_DIGITS = { '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯' };
  function bnDigits(v) {
    return String(v).replace(/[0-9]/g, function (d) { return BN_DIGITS[d]; });
  }

  window.SixtyDomeData = {
    MOSQUE: MOSQUE, TIMELINE: TIMELINE, CATEGORIES: CATEGORIES, SITES: SITES,
    ROUTES: ROUTES, DAYPLAN: DAYPLAN, TIPS: TIPS, CHECKLIST: CHECKLIST, QUIZ: QUIZ,
    I18N: I18N, hoursFor: hoursFor, isOpenDay: isOpenDay, openStatus: openStatus,
    entryTotal: entryTotal, tripTotal: tripTotal, bnDigits: bnDigits, seasonOf: seasonOf
  };
})();
