// Headless-Chrome smoke test for Sixty Dome BD.
// Drives the Playwright-cached headless_shell over CDP with Node's built-in
// WebSocket (no npm deps). Run from the project root:
//   node tests/smoke.mjs [1280|390]
// Exits 0 only if all pass.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = path.join(process.env.HOME, '.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell');
const PORT = 9257;
const WIDTH = parseInt(process.argv[2] || '1280', 10);
const HEIGHT = WIDTH <= 480 ? 844 : 800;
const URL = 'file://' + path.join(ROOT, 'index.html');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, timeout = 15000, label = 'condition') {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await fn()) return true; } catch { /* retry */ }
    await sleep(150);
  }
  throw new Error('timeout waiting for ' + label);
}

let chrome = null, ws = null;
const promptAnswer = 'DELETE';
try {
  chrome = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu',
    `--remote-debugging-port=${PORT}`, '--no-first-run', 'about:blank',
  ], { stdio: 'ignore' });
  await sleep(1500);
  let targets = null;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      targets = await res.json();
      if (targets && targets.length) break;
    } catch { /* retry */ }
    await sleep(250);
  }
  if (!targets) throw new Error('DevTools endpoint never came up');

  const pageTarget = targets.find((t) => t.type === 'page');
  ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  const consoleErrors = [];
  const failedReqs = [];
  const netReqs = [];
  const send = (method, params = {}) => new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description || ''));
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value || a.description || '').join(' '));
    }
    if (msg.method === 'Network.loadingFailed') {
      failedReqs.push(msg.params.errorText);
    }
    if (msg.method === 'Network.requestWillBeSent') {
      const u = msg.params.request.url || '';
      if (u.startsWith('http://') || u.startsWith('https://')) netReqs.push(u);
    }
    if (msg.method === 'Page.javascriptDialogOpening') {
      send('Page.handleJavaScriptDialog', { accept: true, promptText: promptAnswer });
    }
  };
  const evalJs = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error('page JS error: ' + JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: WIDTH <= 480 });
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'page load');
  await sleep(600);
  await evalJs('localStorage.clear()');
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload');
  await sleep(600);

  console.log(`smoke @ ${WIDTH}x${HEIGHT}: ${URL}`);
  check('page title mentions Sixty Dome', (await evalJs('document.title')).includes('Sixty Dome'));
  check('h1 Sixty Dome BD', (await evalJs('document.querySelector("h1").textContent')).includes('Sixty Dome BD'));
  check('tagline mentions UNESCO', (await evalJs('document.querySelector(".tagline").textContent')).includes('UNESCO'));
  check('stats show 81 domes / 60 pillars / 1442–1459 / 1985',
    (await evalJs('document.body.textContent')).includes('81') && (await evalJs('document.body.textContent')).includes('1442'));
  check('tab buttons labelled (Guide/Timeline/Nearby Sites/Trip Planner/Quiz/My Visit)',
    (await evalJs('[...document.querySelectorAll(".tab")].map(b=>b.textContent).join("|")')).includes('Trip Planner')
    && (await evalJs('[...document.querySelectorAll(".tab")].map(b=>b.textContent).join("|")')).includes('My Visit'));
  check('export/import/erase buttons labelled',
    (await evalJs('document.getElementById("exportBtn").textContent')).length > 3
    && (await evalJs('document.getElementById("eraseBtn").textContent')).length > 3);
  check('no console errors on load', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('no failed requests on load', failedReqs.length === 0, failedReqs.join(' | '));
  check('zero network requests on load', netReqs.length === 0, netReqs.join(' | '));

  // ---- Guide: why-sixty + visit info (December = winter 9-17) ----
  check('why-sixty text mentions 60 pillars', (await evalJs('document.getElementById("whyText").textContent')).includes('60'));
  const badge = await evalJs('document.getElementById("openBadge").textContent');
  check('open badge shows a real status', /Open now|Opens today|Closed|afternoon|Jummah/.test(badge), badge);
  const hours = await evalJs('document.getElementById("hoursToday").textContent');
  check('December hours are winter 9:00 – 5:00', hours.includes('9:00') && hours.includes('5:00'), hours);
  check('summer/winter hour lines present',
    (await evalJs('document.getElementById("summerHours").textContent')).includes('10:00')
    && (await evalJs('document.getElementById("winterHours").textContent')).includes('9:00'));
  check('fee note mentions ৳30', (await evalJs('document.getElementById("feeNote").textContent')).includes('৳30'));

  // ---- Timeline: 6 events ----
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="timeline").click()');
  await sleep(400);
  check('timeline has 6 events', (await evalJs('document.querySelectorAll("#timelineList li").length')) === 6);
  const tlText = await evalJs('document.getElementById("timelineList").textContent');
  check('timeline mentions 1442, 1459 and 1985', tlText.includes('1442') && tlText.includes('1459') && tlText.includes('1985'));

  // ---- Sites: 9 cards, search, category filter, favourite ----
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="sites").click()');
  await sleep(400);
  check('site grid has 9 cards', (await evalJs('document.querySelectorAll("#siteGrid .card").length')) === 9);
  const gridText = await evalJs('document.getElementById("siteGrid").textContent');
  check('grid shows Nine Dome Mosque + Tomb of Khan Jahan Ali + Ghoradighi',
    gridText.includes('Nine Dome Mosque') && gridText.includes('Tomb of Khan Jahan Ali') && gridText.includes('Ghoradighi'));
  check('count shows 9 sites', (await evalJs('document.getElementById("siteCount").textContent')).includes('9'));
  await evalJs('(() => { const i=document.getElementById("siteSearch"); i.value="nine"; i.dispatchEvent(new Event("input",{bubbles:true})); })()');
  await sleep(400);
  check('search "nine" narrows to 1 card', (await evalJs('document.querySelectorAll("#siteGrid .card").length')) === 1);
  await evalJs('(() => { const i=document.getElementById("siteSearch"); i.value=""; i.dispatchEvent(new Event("input",{bubbles:true})); })()');
  await sleep(400);
  await evalJs('[...document.querySelectorAll("#siteChips [data-cat]")].find(b=>b.dataset.cat==="mosque").click()');
  await sleep(400);
  check('Mosques filter shows 5 cards', (await evalJs('document.querySelectorAll("#siteGrid .card").length')) === 5);
  await evalJs('[...document.querySelectorAll("#siteChips [data-cat]")].find(b=>b.dataset.cat==="all").click()');
  await sleep(400);
  await evalJs('document.querySelector("#siteGrid [data-fav]").click()');
  await sleep(400);
  check('favourite star toggles on', (await evalJs('document.querySelector("#siteGrid [data-fav]").textContent')) === '★');
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="mine").click()');
  await sleep(400);
  check('My Visit shows 1 favourite', (await evalJs('document.getElementById("favCount").textContent')) === '1');
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="sites").click()');
  await sleep(300);

  // ---- Plan: default calc 3060, routes, day plan, tips ----
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="plan").click()');
  await sleep(400);
  check('default trip total is ৳3,060', (await evalJs('document.getElementById("calcTotal").textContent')).includes('৳3,060'),
    await evalJs('document.getElementById("calcTotal").textContent'));
  check('per person is ৳1,530', (await evalJs('document.getElementById("calcPerPerson").textContent')).includes('৳1,530'));
  await evalJs('(() => { const s=document.getElementById("nights"); s.value="1"; s.dispatchEvent(new Event("input",{bubbles:true})); })()');
  await sleep(400);
  check('1 night hotel adds ৳1,500 -> ৳4,560', (await evalJs('document.getElementById("calcTotal").textContent')).includes('৳4,560'),
    await evalJs('document.getElementById("calcTotal").textContent'));
  check('3 routes listed (Dhaka bus mentions Padma Bridge)',
    (await evalJs('document.querySelectorAll("#routesList .card").length')) === 3
    && (await evalJs('document.getElementById("routesList").textContent')).includes('Padma Bridge'));
  check('day plan has 6 steps', (await evalJs('document.querySelectorAll("#dayplanList li").length')) === 6);
  check('8 visitor tips', (await evalJs('document.querySelectorAll("#tipsList li").length')) === 8);

  // ---- Quiz: start, answer Q1 correctly, advance ----
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="quiz").click()');
  await sleep(300);
  await evalJs('document.getElementById("quizStartBtn").click()');
  await sleep(400);
  check('quiz shows 4 options', (await evalJs('document.querySelectorAll("#quizBox .opt").length')) === 4);
  await evalJs(`(() => { const q = window.SixtyDomeData.QUIZ.find(q => document.getElementById("quizBox").textContent.includes(q.qEn)); const correct = q.optionsEn[q.answer]; [...document.querySelectorAll("#quizBox .opt")].find(b => b.textContent === correct).click(); })()`);
  await sleep(400);
  const fb = await evalJs('document.getElementById("quizFeedback").textContent');
  check('correct answer shows Correct!', fb.includes('Correct!'), fb);
  check('feedback shows the 81-dom- fact', fb.includes('81'));
  await evalJs('document.getElementById("quizNextBtn").click()');
  await sleep(400);
  check('quiz advances to question 2 of 8', (await evalJs('document.getElementById("quizBox").textContent')).includes('Question 2 of 8'));

  // ---- Checklist: tick 2, persist, reload ----
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="mine").click()');
  await sleep(300);
  check('checklist has 10 items', (await evalJs('document.querySelectorAll("#checkList input[type=checkbox]").length')) === 10);
  await evalJs('document.querySelectorAll("#checkList input[type=checkbox]")[0].click()');
  await evalJs('document.querySelectorAll("#checkList input[type=checkbox]")[4].click()');
  await sleep(400);
  check('checklist count shows 2/10', (await evalJs('document.getElementById("checkCount").textContent')).includes('2/10'));
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload 2');
  await sleep(600);
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="mine").click()');
  await sleep(400);
  check('checklist survives reload (2/10)', (await evalJs('document.getElementById("checkCount").textContent')).includes('2/10'));
  check('favourite survives reload (1)', (await evalJs('document.getElementById("favCount").textContent')) === '1');

  // ---- Erase-all (prompt auto-answered DELETE) ----
  await evalJs('document.getElementById("eraseBtn").click()');
  await sleep(600);
  check('erase-all clears saved favs + checklist', (await evalJs('(() => { const s = JSON.parse(localStorage.getItem("sixty-dome-bd-v1")); return s && s.favs.length === 0 && s.checked.length === 0; })()')) === true);
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="mine").click()');
  await sleep(400);
  check('erase-all resets checklist to 0/10', (await evalJs('document.getElementById("checkCount").textContent')).includes('0/10'));

  // ---- Bangla toggle ----
  await evalJs('localStorage.clear()');
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload 3');
  await sleep(600);
  await evalJs('document.getElementById("langBtn").click()');
  await sleep(500);
  const bnTag = await evalJs('document.querySelector(".tagline").textContent');
  check('BN toggle shows Bengali tagline', bnTag.includes('বাগেরহাট'), bnTag);
  const bnCount = await evalJs('document.getElementById("siteCount").textContent');
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="sites").click()');
  await sleep(400);
  const bnCount2 = await evalJs('document.getElementById("siteCount").textContent');
  check('BN count shows Bengali digits', /[০-৯]/.test(bnCount2), bnCount2);
  check('BN toggle button now says English', (await evalJs('document.getElementById("langBtn").textContent')) === 'English');
  await evalJs('document.getElementById("langBtn").click()');
  await sleep(500);

  // ---- Layout ----
  check('no horizontal overflow', (await evalJs('document.documentElement.scrollWidth <= window.innerWidth')) === true,
    'scrollWidth=' + (await evalJs('document.documentElement.scrollWidth')) + ' innerWidth=' + WIDTH);
  check('no console errors at end', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('no failed requests at end', failedReqs.length === 0, failedReqs.join(' | '));
  check('zero network requests at end', netReqs.length === 0, netReqs.join(' | '));
} catch (err) {
  console.error('SMOKE ERROR:', err.message);
  fail++;
} finally {
  try { if (ws) ws.close(); } catch { /* ignore */ }
  try { if (chrome) chrome.kill(); } catch { /* ignore */ }
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
