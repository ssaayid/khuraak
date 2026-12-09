// app.js — the BEHAVIOUR of the app.
//
// The whole app follows one simple loop:
//   1. `state` holds all the data (your details, what you ate, your own foods).
//   2. render functions draw the screen from `state`.
//   3. When you tap something, we change `state`, save it, and draw again.
// React, Flutter and SwiftUI all work on this same idea.
//
// Sections in this file:
//   1 helpers · 2 icons · 3 state · 4 maths · 5 onboarding · 6 Today tab
//   7 Progress tab · 8 Profile tab · 9 sheets (add / edit food) · 10 toast + confetti · 11 wiring

{ // the braces keep our variables private to this file

// ---------- 1. Helpers ----------

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const round = (n) => Math.round(n);
const fmt = (n) => round(n).toLocaleString("en-US");
const one = (n) => (Math.round(n * 10) / 10).toString();
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Dates as "2026-12-09" keys in LOCAL time (toISOString would use UTC = wrong day at night in Pakistan).
const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dateOf = (key) => { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (key, n) => { const d = dateOf(key); d.setDate(d.getDate() + n); return keyOf(d); };
const today = () => keyOf(new Date());

// Animate a number from what it showed before to a new value ("count-up").
function countUp(el, to, f = fmt) {
  const from = el._v ?? 0;
  el._v = to;
  if (reduceMotion || from === to) { el.textContent = f(to); return; }
  const t0 = performance.now(), dur = 800;
  const step = (now) => {
    const k = Math.min(1, (now - t0) / dur), ease = 1 - (1 - k) ** 3;
    el.textContent = f(from + (to - from) * ease);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- 2. Icons (tiny line drawings, 24×24) ----------

const ICONS = {
  sunrise: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 6v3M5 11l2 1.5M19 11l-2 1.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>',
  cup: '<path d="M4 10h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-7 0-4-3-6-4-10-2 1.5-3 3.5-3 6-1-1-2-2-2-4-2.5 2-5 5-5 8 0 4.3 3 7 7 7z"/>',
  male: '<circle cx="10" cy="14" r="6"/><path d="M14.5 9.5 20 4M15 4h5v5"/>',
  female: '<circle cx="12" cy="9" r="6"/><path d="M12 15v7M9 19h6"/>',
  down: '<path d="M12 4v16M6 14l6 6 6-6"/>',
  downSlow: '<path d="M4 7c6 0 10 4 14 11M18 12v6h-6"/>',
  flat: '<path d="M4 9h16M4 15h16"/>',
  up: '<path d="M12 20V4M6 10l6-6 6 6"/>',
  // food categories
  roti: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="9" r=".6"/><circle cx="14" cy="10" r=".6"/><circle cx="10" cy="15" r=".6"/><circle cx="15" cy="14.5" r=".6"/>',
  rice: '<path d="M3 12h18a9 7 0 0 1-18 0zM6 12a6 5 0 0 1 12 0"/>',
  salan: '<path d="M3 11h18a9 8 0 0 1-18 0zM7 7.5c1-1 2 1 3 0s2 1 3 0 2 1 3 0"/>',
  bbq: '<path d="M4 20 20 4M7.5 12.5l4 4M10.5 9.5l4 4M13.5 6.5l4 4"/>',
  samosa: '<path d="M12 4 21 19H3zM12 4v15"/>',
  egg: '<path d="M12 4c5 0 8 4 7 9s-6 7-9 6-6-3-6-7 3-8 8-8z"/><circle cx="12" cy="12" r="3"/>',
  glass: '<path d="M6 4h12l-1.6 16H7.6zM6.5 9h11"/>',
  sweet: '<circle cx="12" cy="13" r="7"/><path d="M9 10.5a3.5 3.5 0 0 1 3-2"/>',
  leaf: '<path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14zM5 19l8-8"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  all: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
};
// Activity levels: 4 bars, n of them filled
for (let n = 1; n <= 4; n++) {
  ICONS["lvl" + n] = [0, 1, 2, 3].map((i) => `<rect x="${3 + i * 5}" y="${17 - i * 4}" width="3" height="${4 + i * 4}" rx="1" style="fill:${i < n ? "currentColor" : "none"}"/>`).join("");
}
const icon = (name) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;

// Each food category gets an icon and a colour
const CAT = {
  All: { i: "all", c: "#56675e" }, Roti: { i: "roti", c: "#c27a1f" }, Rice: { i: "rice", c: "#b89300" },
  Salan: { i: "salan", c: "#c94a2e" }, BBQ: { i: "bbq", c: "#8c3b20" }, Snacks: { i: "samosa", c: "#e07b00" },
  Breakfast: { i: "egg", c: "#d79a00" }, Drinks: { i: "glass", c: "#2f7fbf" }, Sweets: { i: "sweet", c: "#c2407a" },
  Basics: { i: "leaf", c: "#17855a" }, "My foods": { i: "heart", c: "#7a55c8" },
};
const catOf = (name) => CAT[name] || CAT["My foods"];

// share = rough part of the day's calories for that meal (used for the small bar on each card)
const MEALS = [
  { id: "nashta", label: "Nashta", share: 0.25, color: "#e8960a", icon: "sunrise", hint: "paratha, anda, chai…" },
  { id: "lunch", label: "Lunch", share: 0.35, color: "#17855a", icon: "sun", hint: "roti, salan, daal…" },
  { id: "dinner", label: "Dinner", share: 0.3, color: "#3d4fa3", icon: "moon", hint: "karahi, biryani, BBQ…" },
  { id: "snacks", label: "Snacks & chai", share: 0.1, color: "#c94a2e", icon: "cup", hint: "samosa, chai, fruit…" },
];

// ---------- 3. State: load and save ----------
//
// Where the data lives:
//   • Signed in: in Supabase (the cloud), with a copy in this browser so it opens instantly.
//   • "Try without an account" (guest): only in this browser, under GUEST_KEY.

const GUEST_KEY = "khuraak.v1";          // the original key, so old diaries still load
const GUEST_FLAG = "khuraak.guest";
const DEFAULTS = { name: "", sex: "m", age: 20, height: 170, weight: 70, activity: 1.55, goal: -250, ppk: 1.8 };

const fresh = () => ({ onboarded: false, settings: { ...DEFAULTS }, log: {}, custom: [] });
// Fill in anything missing, so data saved by an older version still works
const normalize = (s) => (s && s.settings ? { ...fresh(), ...s, settings: { ...DEFAULTS, ...s.settings } } : fresh());
const readLocal = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
const writeLocal = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* private mode */ } };

// The connection to Supabase. If its library didn't load (no internet), sb is null
// and the app quietly works in this-browser-only mode.
const CFG = window.KHURAAK_CONFIG || {};
const sb = window.supabase?.createClient && CFG.supabaseUrl ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey) : null;
let user = null;                          // the signed-in Supabase user, or null for guests
const cacheKey = () => (user ? "khuraak.u." + user.id : GUEST_KEY);

const state = normalize(readLocal(GUEST_KEY));
// Swap in a whole new state object (we keep the same object and replace its contents,
// because the rest of the code holds on to `state`)
function replaceState(next) {
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, normalize(next));
}

function save() {
  writeLocal(cacheKey(), state);
  if (user) scheduleSync();
}

// ----- Cloud sync: wait until you stop tapping for a moment, then upload once -----
let syncTimer = null, syncPending = false;
function scheduleSync() {
  syncPending = true;
  setSync("Saving…");
  clearTimeout(syncTimer);
  syncTimer = setTimeout(pushNow, 800);
}
async function pushNow() {
  if (!user || !sb) return;
  clearTimeout(syncTimer);
  syncPending = false;
  const { error } = await sb.from("user_data")
    .upsert({ user_id: user.id, data: state, updated_at: new Date().toISOString() });
  if (error) { syncPending = true; setSync("Not saved, will retry", true); syncTimer = setTimeout(pushNow, 10000); }
  else setSync("Saved");
}
function setSync(text, isError) {
  const el = $("sync");
  el.hidden = !user;
  el.textContent = text;
  el.classList.toggle("err", !!isError);
}
// If you close or switch away from the app with unsaved changes, upload straight away
document.addEventListener("visibilitychange", () => { if (document.hidden && syncPending) pushNow(); });
let day = today();          // the day on screen
let tab = "today";
let justAdded = null;       // { meal, i } of the entry just added, so it can animate in

// An entry keeps a COPY of the food's numbers, so old days stay right even if a food changes later.
const snapshot = (f) => ({ foodId: f.id, name: f.name, serving: f.serving, cat: f.cat, kcal: f.kcal, p: f.p, c: f.c, f: f.f });
const entriesOf = (key) => state.log[key] || [];
const allFoods = () => [...FOODS, ...state.custom];
const foodById = (id) => allFoods().find((f) => f.id === id);

// ---------- 4. The maths ----------

function totals(list) {
  return list.reduce((t, e) => ({ kcal: t.kcal + e.kcal * e.qty, p: t.p + e.p * e.qty, c: t.c + e.c * e.qty, f: t.f + e.f * e.qty }),
    { kcal: 0, p: 0, c: 0, f: 0 });
}

// BMR (Mifflin–St Jeor): 10×kg + 6.25×cm − 5×age, +5 men / −161 women.  Maintenance = BMR × activity.
// Protein = kg × g/kg · Fat = 25% of calories (9 kcal/g) · Carbs = the rest (4 kcal/g).
function targets(s) {
  const bmr = 10 * s.weight + 6.25 * s.height - 5 * s.age + (s.sex === "m" ? 5 : -161);
  const tdee = bmr * s.activity;
  const kcal = Math.max(1200, tdee + Number(s.goal));
  const p = s.weight * s.ppk, f = (kcal * 0.25) / 9;
  const c = Math.max(0, (kcal - p * 4 - f * 9) / 4);
  return { bmr, tdee, kcal, p, c, f };
}

// How many days in a row you've logged food (today counts once you log something).
function streak() {
  let k = today(), n = 0;
  if (!entriesOf(k).length) k = addDays(k, -1);
  while (entriesOf(k).length) { n++; k = addDays(k, -1); }
  return n;
}

const GOAL_TEXT = { "-500": "to lose about 0.5 kg a week", "-250": "to lose about 0.25 kg a week", "0": "to keep your weight steady", "250": "to build muscle slowly" };

// The plain-language explanation, shared by the setup result and the Profile tab.
function howHtml(s, g) {
  const sign = s.goal > 0 ? "+" : s.goal < 0 ? "−" : "±";
  return `<ol class="how">
    <li><b>${fmt(g.bmr)} kcal at rest</b>What your body burns doing nothing at all: breathing, heartbeat, staying warm. We estimate it from your weight, height, age and sex using the Mifflin–St Jeor formula, the one dietitians use most.</li>
    <li><b>× ${s.activity} for activity = ${fmt(g.tdee)} kcal</b>Moving and training burn extra. Eating this much would keep your weight the same.</li>
    <li><b>${sign} ${Math.abs(s.goal)} = ${fmt(g.kcal)} kcal a day</b>Adjusted ${GOAL_TEXT[String(s.goal)] || "for your goal"}.</li>
    <li><b>Splitting it into macros</b>Protein: ${s.ppk} g for each kg you weigh. Fat: a quarter of your calories. Carbs: whatever is left.</li>
  </ol>`;
}

const macroPills = (g) => [["Protein", g.p, "var(--protein)"], ["Carbs", g.c, "var(--carbs)"], ["Fat", g.f, "var(--fat)"]]
  .map(([n, v, c], i) => `<div class="mpill" style="background:${c};animation-delay:${0.3 + i * 0.12}s"><b>${round(v)} g</b><span>${n}</span></div>`).join("");

// ---------- 5. Onboarding (first-time setup) ----------

// Each step is one screen. "choices" = tap a card; "num" = big number picker.
const OB = [
  { id: "welcome" },
  { id: "name", q: "What should we call you?" },
  { id: "sex", q: "Which body should we calculate for?", sub: "Men and women burn calories at slightly different rates.",
    choices: [["m", "Male", "", "male"], ["f", "Female", "", "female"]] },
  { id: "age", q: "How old are you?", num: { min: 12, max: 90, step: 1, unit: "years" } },
  { id: "height", q: "How tall are you?", num: { min: 120, max: 230, step: 1, unit: "cm" } },
  { id: "weight", q: "How much do you weigh?", num: { min: 30, max: 200, step: 0.5, unit: "kg" } },
  { id: "activity", q: "How active are you?", choices: [
    [1.2, "Mostly sitting", "Student or desk job, little exercise", "lvl1"],
    [1.375, "Lightly active", "Training 1–3 days a week", "lvl2"],
    [1.55, "Active", "Training 3–5 days a week", "lvl3"],
    [1.725, "Very active", "Training 6–7 days a week", "lvl4"]] },
  { id: "goal", q: "What's your goal?", choices: [
    [-500, "Lose fat", "About 0.5 kg a week", "down"],
    [-250, "Lose fat slowly", "About 0.25 kg a week, easier to stick to", "downSlow"],
    [0, "Stay the same", "Keep your current weight", "flat"],
    [250, "Build muscle", "A small surplus for a lean bulk", "up"]] },
  { id: "result" },
];
let ob = 0, draft = null;

function startOnboarding(from = 0) {
  draft = { ...state.settings };
  ob = from;
  $("main").hidden = true;
  $("onboard").hidden = false;
  renderOb();
}

function conversion(id, v) {
  if (id === "height") { const inches = v / 2.54; return `${Math.floor(inches / 12)} ft ${round(inches % 12)} in`; }
  if (id === "weight") return `${round(v * 2.2046)} lb`;
  return "";
}

function renderOb() {
  const st = OB[ob], body = $("obBody");
  let html = "", ok = true, btn = "Continue";
  if (st.id === "welcome") {
    html = `<div class="welcome">${welcomeArt("W1")}</div>`;
    btn = "Get started";
  } else if (st.id === "name") {
    html = `<h2 class="q">${st.q}</h2><input id="obName" class="bigin" maxlength="24" placeholder="Your name" autocomplete="given-name" value="${esc(draft.name)}">`;
    ok = !!draft.name.trim();
  } else if (st.choices) {
    html = `<h2 class="q">${st.q}</h2>${st.sub ? `<p class="qs">${st.sub}</p>` : ""}<div class="choices">${st.choices.map(([v, t, d, ic]) =>
      `<button type="button" class="choice ${String(draft[st.id]) === String(v) ? "on" : ""}" data-v="${v}">${icon(ic)}<span><b>${t}</b>${d ? `<small>${d}</small>` : ""}</span></button>`).join("")}</div>`;
  } else if (st.num) {
    const n = st.num, v = draft[st.id];
    html = `<h2 class="q">${st.q}</h2>
      <div class="numpick">
        <button type="button" class="round" data-d="-1" aria-label="Less">−</button>
        <div class="numv"><input id="obNum" type="number" inputmode="decimal" min="${n.min}" max="${n.max}" step="${n.step}" value="${v}" aria-label="${st.id}"><span>${n.unit}</span></div>
        <button type="button" class="round" data-d="1" aria-label="More">+</button>
      </div>
      <input id="obRange" type="range" min="${n.min}" max="${n.max}" step="${n.step}" value="${v}" aria-label="${st.id} slider">
      <p id="obConv" class="conv">${conversion(st.id, v)}</p>`;
  } else {
    const g = targets(draft);
    html = `<div class="result"><p class="qs">${esc(draft.name)}, your daily target is</p>
      <div class="bignum"><span id="obKcal">0</span><small>calories a day</small></div>
      <div class="macros">${macroPills(g)}</div>${howHtml(draft, g)}</div>`;
    btn = "Start tracking";
  }
  body.innerHTML = html;
  body.classList.remove("in"); void body.offsetWidth; body.classList.add("in");   // restart the slide-in animation
  $("obBar").style.width = `${(ob / (OB.length - 1)) * 100}%`;
  $("obBack").style.visibility = ob > 0 ? "visible" : "hidden";
  $("obNext").textContent = btn;
  $("obNext").disabled = !ok;
  if (st.num) setRangeFill($("obRange"));
  if (st.id === "result") countUp($("obKcal"), round(targets(draft).kcal));
  if (st.id === "name") setTimeout(() => $("obName")?.focus(), 350);
}

// The spinning thali logo + name, used on the setup and sign-in screens.
// `id` keeps each copy's gradient name unique on the page.
function welcomeArt(id) {
  return `<svg viewBox="0 0 240 240" aria-hidden="true">
      <defs><radialGradient id="steel${id}" cx="38%" cy="30%" r="80%"><stop offset="0" style="stop-color:var(--steel-hi)"/><stop offset="1" style="stop-color:var(--steel)"/></radialGradient></defs>
      <circle cx="122" cy="125" r="112" style="fill:#000;opacity:.08"/>
      <circle cx="120" cy="120" r="112" fill="url(#steel${id})"/>
      <circle cx="120" cy="120" r="88" style="fill:none;stroke:var(--track);stroke-width:18"/>
      <circle class="spin" cx="120" cy="120" r="88" transform="rotate(-90 120 120)" stroke-dasharray="553" style="fill:none;stroke:var(--saffron);stroke-width:18;stroke-linecap:round"/>
      <circle cx="120" cy="120" r="75" style="fill:var(--bg)"/>
      <circle cx="96" cy="112" r="16" style="fill:var(--protein)"/><circle cx="140" cy="106" r="13" style="fill:var(--carbs)"/><circle cx="124" cy="142" r="11" style="fill:var(--fat)"/>
    </svg>
    <h1>Khuraak</h1>
    <p>Track the food you actually eat: roti, karahi, chai and all.</p>`;
}

function setRangeFill(r) { r.style.setProperty("--p", `${((r.value - r.min) / (r.max - r.min)) * 100}%`); }

function setNum(v) {
  const st = OB[ob], n = st.num;
  v = Math.min(n.max, Math.max(n.min, Math.round(v / n.step) * n.step));
  draft[st.id] = v;
  $("obNum").value = v; $("obRange").value = v; setRangeFill($("obRange"));
  $("obConv").textContent = conversion(st.id, v);
}

function finishOnboarding() {
  state.settings = { ...draft };
  state.onboarded = true;
  for (const k in state.log) state.log[k] = state.log[k].filter((e) => !e.example);   // drop old sample entries
  save();
  $("onboard").hidden = true;
  $("main").hidden = false;
  showTab("today");
  renderAll();
  $("strip").scrollLeft = $("strip").scrollWidth;
  confetti();
}

// ---------- 6. Today tab ----------

const R = 118, LEN = 2 * Math.PI * R;
const MAC = [{ k: "p", n: "Protein", c: "var(--protein)" }, { k: "c", n: "Carbs", c: "var(--carbs)" }, { k: "f", n: "Fat", c: "var(--fat)" }];
let WAVE = "M-110 0";
for (let x = -110; x < 220; x += 55) WAVE += " q13.75 -6 27.5 0 t27.5 0";
WAVE += " V90 H-110 Z";

function initStatic() {
  // embossed dots round the thali rim
  $("dots").innerHTML = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * 2 * Math.PI;
    return `<circle cx="${150 + 136 * Math.cos(a)}" cy="${150 + 136 * Math.sin(a)}" r="1.8" style="fill:var(--steel-hi)"/>`;
  }).join("");
  // three katoris, each with a "liquid" whose surface waves and rises with the amount eaten
  $("katoris").innerHTML = MAC.map((m) => `<div class="katori">
    <svg viewBox="0 0 110 74" aria-hidden="true">
      <defs><clipPath id="kc-${m.k}"><path d="M8 14H102Q100 60 55 64Q10 60 8 14Z"/></clipPath></defs>
      <ellipse cx="57" cy="70" rx="40" ry="4" style="fill:#000;opacity:.12"/>
      <path d="M8 14H102Q100 60 55 64Q10 60 8 14Z" style="fill:var(--steel)"/>
      <g clip-path="url(#kc-${m.k})"><g class="liq" id="liq-${m.k}" style="transform:translateY(70px)"><path class="wave" d="${WAVE}" style="fill:${m.c}"/></g></g>
      <ellipse cx="55" cy="14" rx="47" ry="5" style="fill:none;stroke:var(--steel-hi);stroke-width:3"/>
    </svg>
    <b><span id="kv-${m.k}" style="color:${m.c}">0</span><small> / <span id="kt-${m.k}">0</span> g</small></b>
    <span class="kn">${m.n}</span></div>`).join("");
}

function renderHead() {
  const h = new Date().getHours();
  $("greet").textContent = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  $("hiName").textContent = `Salaam, ${state.settings.name || "friend"}`;
  const n = streak();
  $("streak").className = "streak " + (n ? "hot" : "cold");
  $("streak").innerHTML = `${icon("flame")}${n ? `${n} day${n > 1 ? "s" : ""}` : "Start a streak"}`;
}

function renderStrip() {
  const g = targets(state.settings), t = today(), r = 16, len = 2 * Math.PI * r;
  const days = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13));
  $("strip").innerHTML = days.map((k) => {
    const v = totals(entriesOf(k)).kcal, frac = Math.min(v / g.kcal, 1), d = dateOf(k);
    const col = v > g.kcal ? "var(--chilli)" : "var(--saffron)";
    return `<button type="button" class="dayb ${k === day ? "on" : ""}" data-day="${k}" aria-label="${d.toDateString()}">
      <small>${k === t ? "Today" : d.toLocaleDateString("en-GB", { weekday: "short" })}</small>
      <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="${r}" style="fill:none;stroke:rgb(255 255 255 / .2);stroke-width:4"/>
        <circle cx="20" cy="20" r="${r}" transform="rotate(-90 20 20)" stroke-dasharray="${len}" stroke-dashoffset="${len * (1 - frac)}" style="fill:none;stroke:${col};stroke-width:4;stroke-linecap:round"/>
        <text x="20" y="25" text-anchor="middle">${d.getDate()}</text></svg></button>`;
  }).join("");
}

function renderToday() {
  const g = targets(state.settings), list = entriesOf(day), t = totals(list), tk = today();
  renderHead();
  renderStrip();
  // Day title
  $("dayTitle").textContent = day === tk ? "Today" : day === addDays(tk, -1) ? "Yesterday"
    : dateOf(day).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" });
  $("dayHint").textContent = list.length ? `${list.length} item${list.length > 1 ? "s" : ""} logged` : "Nothing logged yet";
  // Thali ring
  const over = t.kcal > g.kcal;
  $("arc").style.strokeDashoffset = LEN * (1 - Math.min(t.kcal / g.kcal, 1));
  $("arc").style.stroke = over ? "var(--chilli)" : "var(--saffron)";
  countUp($("kLeft"), Math.abs(round(g.kcal - t.kcal)));
  $("kLabel").textContent = over ? "kcal over target" : "kcal left";
  $("kLabel").classList.toggle("over", over);
  $("kSub").textContent = `${fmt(t.kcal)} eaten of ${fmt(g.kcal)}`;
  // Katoris: liquid surface goes from y=70 (empty) up to y=14 (full)
  for (const m of MAC) {
    const frac = Math.min(t[m.k] / g[m.k], 1);
    $("liq-" + m.k).style.transform = `translateY(${70 - 56 * frac}px)`;
    countUp($("kv-" + m.k), round(t[m.k]));
    $("kt-" + m.k).textContent = round(g[m.k]);
  }
  renderMeals(list, g);
}

function renderMeals(list, g) {
  $("meals").innerHTML = MEALS.map((meal) => {
    const items = list.map((e, i) => ({ e, i })).filter(({ e }) => e.meal === meal.id);
    const kc = totals(items.map(({ e }) => e)).kcal, aim = g.kcal * meal.share;
    const rows = items.map(({ e, i }) => {
      const cat = catOf(e.cat || foodById(e.foodId)?.cat);
      return `<li><button type="button" class="erow ${justAdded && justAdded.i === i ? "fresh" : ""}" data-i="${i}" aria-label="Edit ${esc(e.name)}">
        <span class="cdot" style="--cc:${cat.c}">${icon(cat.i)}</span>
        <span class="en"><b>${esc(e.name)}</b><small>${one(e.qty)} × ${esc(e.serving)}</small></span>
        <span class="ek">${fmt(e.kcal * e.qty)}<small>kcal</small></span></button></li>`;
    }).join("");
    return `<article class="mealcard ${justAdded && justAdded.meal === meal.id ? "bump" : ""}" style="--mc:${meal.color}">
      <header>
        <div class="mi">${icon(meal.icon)}</div>
        <div class="mt"><h3>${meal.label}</h3><p>${fmt(kc)} of about ${fmt(aim)} kcal</p>
          <div class="mbar"><i style="width:${Math.min(100, (kc / aim) * 100)}%"></i></div></div>
        <button type="button" class="plus" data-add="${meal.id}" aria-label="Add food to ${meal.label}">${icon("plus")}</button>
      </header>
      ${items.length ? `<ul>${rows}</ul>` : `<button type="button" class="mempty" data-add="${meal.id}">Tap + to add ${meal.hint}</button>`}
    </article>`;
  }).join("");
  justAdded = null;
}

// ---------- 7. Progress tab ----------

function renderProgress() {
  const g = targets(state.settings), tk = today();
  const days = Array.from({ length: 7 }, (_, i) => addDays(tk, i - 6));
  const tt = days.map((k) => totals(entriesOf(k)));
  const logged = tt.filter((t) => t.kcal > 0);
  const avg = (k) => (logged.length ? logged.reduce((a, t) => a + t[k], 0) / logged.length : 0);
  const onTarget = logged.filter((t) => t.kcal <= g.kcal + 100).length;
  const tiles = [
    [fmt(avg("kcal")), "average kcal a day", "var(--saffron-d)"],
    [`${round(avg("p"))} g`, `average protein (aim ${round(g.p)} g)`, "var(--protein)"],
    [`${onTarget}/${logged.length || 0}`, "logged days on target", "var(--green2)"],
    [String(streak()), "day streak", "var(--chilli)"],
  ];
  const max = Math.max(g.kcal * 1.2, ...tt.map((t) => t.kcal));
  const plot = days.map((k, i) => {
    const v = tt[i].kcal, cls = v === 0 ? "none" : v > g.kcal ? "over" : "";
    return `<button type="button" class="wcol" data-day="${k}" aria-label="${dateOf(k).toDateString()}: ${fmt(v)} kcal">
      <span class="v">${v ? fmt(v) : ""}</span>
      <span class="bar ${cls}" style="height:${(v / max) * 82}%;animation-delay:${i * 0.06}s"></span></button>`;
  }).join("");
  const labels = days.map((k) => `<span class="${k === tk ? "on" : ""}">${k === tk ? "Today" : dateOf(k).toLocaleDateString("en-GB", { weekday: "short" })}</span>`).join("");
  const sum = logged.reduce((a, t) => ({ p: a.p + t.p * 4, c: a.c + t.c * 4, f: a.f + t.f * 9 }), { p: 0, c: 0, f: 0 });
  const all = sum.p + sum.c + sum.f;
  const split = all ? `<div class="split">${[["p", "var(--protein)"], ["c", "var(--carbs)"], ["f", "var(--fat)"]].map(([k, c]) => `<i style="flex:${sum[k]} 1 0;background:${c}"></i>`).join("")}</div>
    <div class="legend">${[["Protein", "p", "var(--protein)"], ["Carbs", "c", "var(--carbs)"], ["Fat", "f", "var(--fat)"]].map(([n, k, c]) => `<span style="--lc:${c}">${n} ${round((sum[k] / all) * 100)}%</span>`).join("")}</div>` : "";
  $("progress").innerHTML = `
    <div class="tiles">${tiles.map(([v, l, c], i) => `<div class="tile" style="--tc:${c};animation-delay:${i * 0.07}s"><b>${v}</b><span>${l}</span></div>`).join("")}</div>
    <div class="card"><h2>Calories each day</h2><p>Tap a day to open it. Red means over target.</p>
      <div class="plot">${plot}<div class="tline" style="bottom:${(g.kcal / max) * 82}%"><span>target ${fmt(g.kcal)}</span></div></div>
      <div class="wlabels">${labels}</div></div>
    <div class="card"><h2>Where your calories came from</h2><p>Share of calories from each macro this week.</p>
      ${split || `<p class="emptyp">Log some food and your mix shows up here.</p>`}</div>`;
}

// ---------- 8. Profile tab ----------

function renderProfile() {
  const s = state.settings, g = targets(s), inches = s.height / 2.54;
  $("profTop").innerHTML = `
    <div class="card pcard"><div class="avatar">${esc((s.name || "?").trim().charAt(0).toUpperCase())}</div>
      <div><h2>${esc(s.name || "Friend")}</h2><p>${s.sex === "m" ? "Male" : "Female"} · ${s.age} years · ${s.height} cm (${Math.floor(inches / 12)}′${round(inches % 12)}″) · ${s.weight} kg</p></div></div>
    <div class="card tcard"><p>Your daily target</p><div class="bignum"><span id="pfK">${fmt(g.kcal)}</span><small>calories a day</small></div>
      <div class="macros">${macroPills(g)}</div></div>`;
  $("profHow").innerHTML = `<div class="card"><h2>How we worked it out</h2>${howHtml(s, g)}</div>`;
  $("ppk").value = s.ppk; $("ppkV").textContent = s.ppk; setRangeFill($("ppk"));
  $("account").innerHTML = user
    ? `<h2>Your account</h2><p>Signed in as <b>${esc(user.email)}</b>. Your diary is saved online and follows you to any phone or laptop.</p>
       <button type="button" id="logout" class="btn ghost">Log out</button>`
    : `<h2>Back up your diary</h2><p>Right now your diary is only saved on this device. Create a free account to keep it safe and use it on any phone or laptop.</p>
       <button type="button" id="toSignup" class="btn sf">Create account</button>`;
}

// ---------- 9. Sheets: add food, edit entry ----------

let sheetMeal = "nashta", picked = null, chip = "All", editI = -1;
const PORTIONS = [[0.5, "½"], [1, "1"], [1.5, "1½"], [2, "2"], [3, "3"]];

function openSheet(id) {
  const el = $(id);
  el.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("open")));
}
function closeSheet(id) {
  const el = $(id);
  el.classList.remove("open");
  setTimeout(() => { el.hidden = true; }, reduceMotion ? 0 : 300);
}

function recentFoods() {
  const seen = new Set(), out = [];
  const all = Object.values(state.log).flat().sort((a, b) => (b.at || 0) - (a.at || 0));
  for (const e of all) {
    if (e.example || seen.has(e.foodId)) continue;
    seen.add(e.foodId);
    out.push(foodById(e.foodId) || { id: e.foodId, name: e.name, serving: e.serving, cat: e.cat, kcal: e.kcal, p: e.p, c: e.c, f: e.f });
    if (out.length === 8) break;
  }
  return out;
}

function openAdd(meal) {
  sheetMeal = meal; picked = null;
  $("sheetTitle").textContent = "Add to " + MEALS.find((m) => m.id === meal).label;
  $("pick").hidden = true;
  $("search").value = "";
  const rec = recentFoods();
  $("recentWrap").hidden = !rec.length;
  $("recent").innerHTML = rec.map((f) => `<button type="button" class="chip quick" data-quick="${esc(f.id)}" style="--cc:${catOf(f.cat).c}">${icon("plus")}${esc(f.name)}</button>`).join("");
  renderChips(); renderResults();
  openSheet("sheet");
}

function renderChips() {
  $("chips").innerHTML = CATEGORIES.map((c) => `<button type="button" class="chip ${c === chip ? "on" : ""}" data-chip="${c}" style="--cc:${catOf(c).c}">${icon(catOf(c).i)}${c}</button>`).join("");
}

function renderResults() {
  const words = $("search").value.toLowerCase().split(/\s+/).filter(Boolean);
  const found = allFoods().filter((f) => {
    if (chip !== "All" && f.cat !== chip) return false;
    const hay = `${f.name} ${f.alt || ""} ${f.cat}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
  $("results").innerHTML = found.length ? found.map((f) => {
    const cat = catOf(f.cat);
    return `<button type="button" class="erow ${picked && picked.id === f.id ? "on" : ""}" data-food="${esc(f.id)}">
      <span class="cdot" style="--cc:${cat.c}">${icon(cat.i)}</span>
      <span class="en"><b>${esc(f.name)}</b><small>${esc(f.serving)} · P ${one(f.p)} · C ${one(f.c)} · F ${one(f.f)}</small></span>
      <span class="ek">${fmt(f.kcal)}<small>kcal</small></span></button>`;
  }).join("") : `<p class="emptyp">No match. Add it yourself below.</p>`;
}

function portionButtons(boxId, q) {
  $(boxId).innerHTML = PORTIONS.map(([v, l]) => `<button type="button" data-q="${v}" class="${v === q ? "on" : ""}">${l}</button>`).join("");
}

function choose(food) {
  picked = food;
  $("pick").hidden = false;
  $("pickName").textContent = food.name;
  $("pickServing").textContent = "1 serving = " + food.serving;
  $("qty").value = 1;
  updatePick();
  renderResults();
  setTimeout(() => $("pick").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" }), 50);
}

function updatePick() {
  if (!picked) return;
  const q = Number($("qty").value) || 0;
  portionButtons("portions", q);
  $("pickMacros").textContent = `Protein ${one(picked.p * q)} g · Carbs ${one(picked.c * q)} g · Fat ${one(picked.f * q)} g`;
  $("addBtn").textContent = `Add · ${fmt(picked.kcal * q)} kcal`;
  $("addBtn").disabled = !(q > 0);
}

function addEntry(food, qty, meal) {
  const g = targets(state.settings), before = totals(entriesOf(day));
  state.log[day] = [...entriesOf(day), { ...snapshot(food), qty, meal, at: Date.now() }];
  save();
  justAdded = { meal, i: state.log[day].length - 1 };
  closeSheet("sheet");
  renderToday();
  try { navigator.vibrate?.(15); } catch (e) { /* not supported */ }
  const after = totals(entriesOf(day));
  if (before.p < g.p && after.p >= g.p) { confetti(); toast("Protein target hit. Strong work!"); }
  else toast(`Added ${food.name} · ${fmt(food.kcal * qty)} kcal`);
}

function openEdit(i) {
  editI = i;
  const e = entriesOf(day)[i];
  $("eName").textContent = e.name;
  $("eServing").textContent = "1 serving = " + e.serving;
  $("eQty").value = e.qty;
  updateEdit();
  openSheet("editSheet");
}
function updateEdit() {
  const e = entriesOf(day)[editI], q = Number($("eQty").value) || 0;
  portionButtons("ePortions", q);
  $("eKcal").textContent = `${fmt(e.kcal * q)} kcal · Protein ${one(e.p * q)} g · Carbs ${one(e.c * q)} g · Fat ${one(e.f * q)} g`;
}

// ---------- 10. Toast + confetti ----------

let toastTimer;
function toast(msg, undo) {
  const el = $("toast");
  el.hidden = true; void el.offsetWidth;
  el.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button type="button" id="undoBtn">Undo</button>` : ""}`;
  el.hidden = false;
  if (undo) $("undoBtn").onclick = () => { undo(); el.hidden = true; };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 4500);
}

function confetti() {
  if (reduceMotion) return;
  const cols = ["#f5a70d", "#17855a", "#d4412b", "#3d4fa3", "#c2407a", "#45c08a"];
  for (let i = 0; i < 46; i++) {
    const s = document.createElement("i");
    s.style.left = Math.random() * 100 + "%";
    s.style.background = cols[i % cols.length];
    s.style.animationDelay = Math.random() * 0.25 + "s";
    s.style.setProperty("--dx", Math.random() * 160 - 80 + "px");
    s.style.setProperty("--r", Math.random() * 900 + "deg");
    $("fx").appendChild(s);
    setTimeout(() => s.remove(), 1900);
  }
}

// ---------- 11. Wiring up taps and typing ----------

function showTab(t) {
  tab = t;
  for (const s of document.querySelectorAll("[data-tab]")) s.hidden = s.dataset.tab !== t;
  for (const b of document.querySelectorAll(".tab")) b.classList.toggle("on", b.dataset.go === t);
  if (t === "progress") renderProgress();
  if (t === "profile") renderProfile();
  window.scrollTo(0, 0);
}
function renderAll() {
  renderToday();
  if (tab === "progress") renderProgress();
  if (tab === "profile") renderProfile();
}

// Onboarding
$("obNext").onclick = () => { if (OB[ob].id === "result") finishOnboarding(); else { ob++; renderOb(); } };
$("obBack").onclick = () => { if (ob > 0) { ob--; renderOb(); } };
$("obBody").addEventListener("click", (ev) => {
  const c = ev.target.closest(".choice");
  if (c) {
    const id = OB[ob].id;
    draft[id] = id === "sex" ? c.dataset.v : Number(c.dataset.v);
    for (const b of $("obBody").querySelectorAll(".choice")) b.classList.toggle("on", b === c);
    $("obNext").disabled = false;
  }
  const d = ev.target.closest("[data-d]");
  if (d) setNum(draft[OB[ob].id] + Number(d.dataset.d) * OB[ob].num.step);
});
$("obBody").addEventListener("input", (ev) => {
  if (ev.target.id === "obName") { draft.name = ev.target.value; $("obNext").disabled = !draft.name.trim(); }
  if (ev.target.id === "obRange") setNum(Number(ev.target.value));
  if (ev.target.id === "obNum" && ev.target.value !== "") {
    const n = OB[ob].num, v = Number(ev.target.value);
    if (v >= n.min && v <= n.max) { draft[OB[ob].id] = v; $("obRange").value = v; setRangeFill($("obRange")); $("obConv").textContent = conversion(OB[ob].id, v); }
  }
});
$("obBody").addEventListener("keydown", (ev) => { if (ev.key === "Enter" && !$("obNext").disabled) $("obNext").click(); });

// Tabs
document.querySelector(".tabbar").onclick = (ev) => { const b = ev.target.closest("[data-go]"); if (b) showTab(b.dataset.go); };

// Day strip + progress chart: tap a day to open it
$("strip").onclick = (ev) => { const b = ev.target.closest("[data-day]"); if (b) { day = b.dataset.day; renderToday(); } };
$("progress").onclick = (ev) => { const b = ev.target.closest("[data-day]"); if (b) { day = b.dataset.day; showTab("today"); renderToday(); } };

// Meal cards (one listener for every button inside: "event delegation")
$("meals").onclick = (ev) => {
  const b = ev.target.closest("button");
  if (!b) return;
  if (b.dataset.add) openAdd(b.dataset.add);
  else if (b.dataset.i !== undefined) openEdit(Number(b.dataset.i));
};

$("clearDay").onclick = () => {
  const old = entriesOf(day);
  if (!old.length) return;
  state.log[day] = [];
  save(); renderToday();
  toast("Day cleared", () => { state.log[day] = old; save(); renderToday(); });
};

// Add sheet
$("sheet").onclick = (ev) => {
  if (ev.target.closest("[data-close]")) return closeSheet("sheet");
  const c = ev.target.closest("[data-chip]");
  if (c) { chip = c.dataset.chip; renderChips(); renderResults(); }
  const f = ev.target.closest("[data-food]");
  if (f) choose(foodById(f.dataset.food));
  const q = ev.target.closest("[data-quick]");
  if (q) { const food = foodById(q.dataset.quick) || recentFoods().find((x) => x.id === q.dataset.quick); if (food) addEntry(food, 1, sheetMeal); }
  const p = ev.target.closest("#portions [data-q]");
  if (p) { $("qty").value = p.dataset.q; updatePick(); }
};
$("search").oninput = renderResults;
$("qty").oninput = updatePick;
$("addBtn").onclick = () => { const q = Number($("qty").value); if (picked && q > 0) addEntry(picked, q, sheetMeal); };

// − / + steppers in both sheets
document.addEventListener("click", (ev) => {
  const s = ev.target.closest("[data-step]");
  if (!s) return;
  const [id, d] = s.dataset.step.split(":");
  $(id).value = Math.max(0.25, (Number($(id).value) || 0) + Number(d));
  if (id === "qty") updatePick(); else updateEdit();
});

// Edit sheet
$("editSheet").onclick = (ev) => {
  if (ev.target.closest("[data-close]")) return closeSheet("editSheet");
  const p = ev.target.closest("#ePortions [data-q]");
  if (p) { $("eQty").value = p.dataset.q; updateEdit(); }
};
$("eQty").oninput = updateEdit;
$("eSave").onclick = () => {
  const e = entriesOf(day)[editI], q = Number($("eQty").value);
  if (e && q > 0) { e.qty = q; delete e.example; save(); renderToday(); }
  closeSheet("editSheet");
};
$("eDel").onclick = () => {
  const list = entriesOf(day), i = editI, e = list[i];
  if (!e) return;
  list.splice(i, 1);
  save(); closeSheet("editSheet"); renderToday();
  toast(`Removed ${e.name}`, () => { list.splice(i, 0, e); save(); renderToday(); });
};

document.addEventListener("keydown", (ev) => {
  if (ev.key !== "Escape") return;
  if (!$("sheet").hidden) closeSheet("sheet");
  if (!$("editSheet").hidden) closeSheet("editSheet");
});

// Your own foods
$("customForm").onsubmit = (ev) => {
  ev.preventDefault();
  const food = {
    id: "my-" + Date.now(), cat: "My foods", alt: "",
    name: $("c-name").value.trim(), serving: $("c-serving").value.trim(),
    kcal: Number($("c-kcal").value), p: Number($("c-p").value) || 0, c: Number($("c-c").value) || 0, f: Number($("c-f").value) || 0,
  };
  state.custom.push(food);
  save();
  ev.target.reset();
  ev.target.closest("details").open = false;
  chip = "My foods"; renderChips();
  choose(food);
  toast(`Saved ${food.name} to My foods`);
};

// Profile
$("ppk").oninput = () => {
  state.settings.ppk = Number($("ppk").value);
  $("ppkV").textContent = state.settings.ppk;
  setRangeFill($("ppk"));
  save();
  const g = targets(state.settings);
  $("profTop").querySelector(".macros").innerHTML = macroPills(g);
  $("profHow").innerHTML = `<div class="card"><h2>How we worked it out</h2>${howHtml(state.settings, g)}</div>`;
  renderToday();
};
$("redo").onclick = () => startOnboarding(1);
let resetArmed = false;
$("reset").onclick = async () => {
  if (!resetArmed) {
    resetArmed = true;
    $("reset").textContent = "Tap again to erase everything";
    setTimeout(() => { resetArmed = false; $("reset").textContent = "Reset all data"; }, 3500);
    return;
  }
  try { localStorage.removeItem(cacheKey()); } catch (e) { /* ignore */ }
  if (user) await sb.from("user_data").delete().eq("user_id", user.id);   // erase the online copy too
  location.reload();
};

// Account card buttons (the card is redrawn, so listen on the card itself)
$("account").onclick = async (ev) => {
  if (ev.target.closest("#toSignup")) { $("main").hidden = true; showAuth("signup"); }
  if (ev.target.closest("#logout")) {
    if (syncPending) await pushNow();
    await sb.auth.signOut();
    try { localStorage.removeItem(cacheKey()); } catch (e) { /* ignore */ }   // don't leave your diary on a shared phone
    location.reload();
  }
};

// ---------- 12. Accounts: sign up, log in, forgot password ----------
//
// Supabase Auth does the hard parts (storing passwords safely, sending emails).
// We just call it and show the right screen:
//   signup → "check your email" → (you click the link) → signed in
//   login  → signed in
//   reset  → email with a link → "newpass" screen → signed in

const AUTH_TEXT = {
  signup: { title: "Create your account", sub: "Your diary will be saved online, safe if you lose your phone.", btn: "Create account" },
  login: { title: "Welcome back", sub: "Log in to see your diary.", btn: "Log in" },
  reset: { title: "Reset your password", sub: "We'll email you a link to set a new one.", btn: "Send reset link" },
  newpass: { title: "Choose a new password", sub: "At least 6 characters.", btn: "Save new password" },
  check: { title: "Check your email", sub: "", btn: "I've confirmed, log me in" },
};
let authMode = "signup";

function showAuth(mode) {
  authMode = mode;
  const t = AUTH_TEXT[mode];
  $("auth").hidden = false;
  $("onboard").hidden = true;
  if (!$("authArt").innerHTML) $("authArt").innerHTML = welcomeArt("A1");
  for (const b of $("authTabs").querySelectorAll("button")) b.classList.toggle("on", b.dataset.mode === mode);
  $("authTabs").hidden = !(mode === "signup" || mode === "login");
  $("authTitle").textContent = t.title;
  $("authSub").textContent = mode === "check" ? `We sent a link to ${$("aEmail").value.trim()}. Open it to confirm your account. It may take a minute, and check your spam folder.` : t.sub;
  $("aEmailRow").hidden = mode === "newpass" || mode === "check";
  $("aPassRow").hidden = mode === "reset" || mode === "check";
  $("aPass").autocomplete = mode === "login" ? "current-password" : "new-password";
  $("aForgot").hidden = mode !== "login";
  $("aGuest").hidden = mode === "newpass";
  $("aGuest").textContent = mode === "signup" || mode === "login" ? "Try it without an account" : "Back";
  $("authBtn").textContent = t.btn;
  $("authBtn").hidden = mode === "check";
  authMsg("");
}
function authMsg(text, ok) { $("authMsg").textContent = text; $("authMsg").classList.toggle("ok", !!ok); }

// Turn Supabase's error messages into plain advice
function friendly(err) {
  const m = (err && err.message) || "";
  if (/invalid login/i.test(m)) return "That email and password don't match. Try again, or reset your password.";
  if (/not confirmed/i.test(m)) return "Please confirm your email first: open the link we sent you.";
  if (/already registered/i.test(m)) return "This email already has an account. Log in instead.";
  if (/rate limit|too many/i.test(m)) return "Too many tries. Wait a few minutes and try again.";
  if (/password/i.test(m)) return "Password must be at least 6 characters.";
  if (/fetch|network/i.test(m)) return "Can't reach the server. Check your internet connection.";
  return m || "Something went wrong. Please try again.";
}

$("authTabs").onclick = (ev) => { const b = ev.target.closest("[data-mode]"); if (b) showAuth(b.dataset.mode); };
$("aForgot").onclick = () => showAuth("reset");
$("aGuest").onclick = () => {
  if (authMode === "reset" || authMode === "check") return showAuth("login");
  writeLocal(GUEST_FLAG, true);
  $("auth").hidden = true;
  openApp();
};

$("authForm").onsubmit = async (ev) => {
  ev.preventDefault();
  if (!sb) return authMsg("Can't reach the server. Check your internet connection.");
  const email = $("aEmail").value.trim(), password = $("aPass").value;
  if (authMode !== "newpass" && !/^\S+@\S+\.\S+$/.test(email)) return authMsg("Please enter a valid email address.");
  if ((authMode === "signup" || authMode === "newpass") && password.length < 6) return authMsg("Password must be at least 6 characters.");
  const btn = $("authBtn");
  btn.classList.add("busy");
  try {
    if (authMode === "signup") {
      const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin } });
      if (error) return authMsg(friendly(error));
      if (data.session) return enterAccount(data.session.user);   // email confirmation is switched off
      showAuth("check");
    } else if (authMode === "login") {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) return authMsg(friendly(error));
      enterAccount(data.user);
    } else if (authMode === "reset") {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin });
      if (error) return authMsg(friendly(error));
      authMsg("If that email has an account, a reset link is on its way.", true);
    } else if (authMode === "newpass") {
      const { data, error } = await sb.auth.updateUser({ password });
      if (error) return authMsg(friendly(error));
      toast("Password updated");
      enterAccount(data.user);
    }
  } finally { btn.classList.remove("busy"); }
};

// Signed in: fetch this person's row from the database and open the app with it.
async function enterAccount(u) {
  if (user && user.id === u.id) return;
  user = u;
  try { localStorage.removeItem(GUEST_FLAG); } catch (e) { /* ignore */ }
  $("auth").hidden = true;
  const { data, error } = await sb.from("user_data").select("data").eq("user_id", u.id).maybeSingle();
  if (error) {
    // Offline or server trouble: use the copy saved in this browser last time, if there is one
    replaceState(readLocal(cacheKey()));
    toast("Offline: showing your last saved copy");
  } else if (data) {
    replaceState(data.data);
  } else {
    // A brand-new account. If you used the app as a guest on this device, bring that diary along.
    const guest = readLocal(GUEST_KEY);
    replaceState(guest && guest.onboarded ? guest : fresh());
    if (guest && guest.onboarded) {
      await pushNow();
      try { localStorage.removeItem(GUEST_KEY); } catch (e) { /* ignore */ }
      toast("Your diary is now saved to your account");
    }
  }
  writeLocal(cacheKey(), state);
  setSync("Saved");
  openApp();
}

// Show the app, or the setup questions if this person hasn't done them yet.
function openApp() {
  if (!state.onboarded) return startOnboarding(0);
  $("onboard").hidden = true;
  $("main").hidden = false;
  showTab("today");
  requestAnimationFrame(renderToday);   // next frame, so the ring sweeps in from empty
  setTimeout(() => { $("strip").scrollLeft = $("strip").scrollWidth; }, 0);
}

// ---------- Start ----------
async function boot() {
  initStatic();
  if (!sb) { openApp(); return; }   // library didn't load: this-browser-only mode
  // Supabase tells us when someone signs in (including after clicking an email link)
  sb.auth.onAuthStateChange((event, session) => {
    // run outside the callback, as Supabase recommends
    setTimeout(() => {
      if (event === "PASSWORD_RECOVERY") { $("main").hidden = true; $("onboard").hidden = true; showAuth("newpass"); }
      else if (session && (event === "SIGNED_IN" || event === "INITIAL_SESSION") && authMode !== "newpass") enterAccount(session.user);
    }, 0);
  });
  const { data } = await sb.auth.getSession();
  if (data.session) return;                       // onAuthStateChange above handles it
  if (readLocal(GUEST_FLAG)) openApp();           // chose "try without an account" before
  else showAuth("signup");
}
boot();
}
