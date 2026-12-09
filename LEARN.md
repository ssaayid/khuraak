# Learning guide: how Khuraak works

This is version 1 of your Pakistani calorie tracker. It's deliberately built with
**plain HTML, CSS and JavaScript**: no frameworks, no build tools, nothing to install.
Every line runs straight in the browser, so you can read it top to bottom and
understand all of it. That's the best place for a fresher to start.

---

## 1. The four files

| File | Job | Think of it as |
|---|---|---|
| `index.html` | What's on the page: header, thali, diary, goals form, the add-food sheet | The skeleton |
| `style.css` | How it looks: colours, fonts, layout, phone vs laptop | The clothes |
| `foods.js` | The food database: one object per dish | The data |
| `app.js` | What happens when you click, type, add or delete | The brain |

The browser loads `index.html`, which pulls in the other three
(look at the `<link>` and `<script>` tags).

**Try it:** open `foods.js`, change the calories of `Tandoori roti`, refresh the page
and search for it.

---

## 2. The big idea: state → render

Open `app.js` and read the comment at the top. The whole app is one loop:

```
state (the data)  ──render()──▶  the page you see
      ▲                                 │
      └──── you click / type ───────────┘
```

- `state` is one JavaScript object holding everything: your settings, your diary
  (`state.log`, one list of entries per date) and your own foods (`state.custom`).
- `render()` throws away the old page parts and redraws them from `state`.
- Every click handler does three things: **change `state` → `save()` → `render()`**.

This is the same idea React, Flutter and SwiftUI are built on. Learn it here and
those frameworks will feel familiar later.

---

## 3. Walk through one click: adding biryani

1. You press **+ Add** on Dinner. The button has `data-add="dinner"` on it.
2. The `$("meals").onclick` handler sees that and calls `openSheet("dinner")`.
3. You type "biryani". `renderResults()` runs on every keystroke and keeps only foods
   whose name, other names or category contain every word you typed.
4. You tap Chicken biryani: `choose(food)` shows the quantity box.
5. You press **Add**: `addPicked()` pushes a new entry into `state.log[day]`,
   calls `save()` and `render()`. The thali ring and katoris update on their own.

Notice step 2: there's **one** listener for all the diary buttons, not one per button.
That's called *event delegation*. Search for `closest("button")` to see how it works.

---

## 3b. Version 2: what made it feel like an app

- **Onboarding** (`OB` array in `app.js`): each setup screen is just an object in a list.
  `renderOb()` draws whichever step `ob` points to. Adding a new question is adding one object.
- **Tabs**: three `<section data-tab="...">` blocks; `showTab()` hides all but one.
  No page reloads, which is what makes it a "single-page app".
- **Chunky buttons**: a solid shadow under each button (`box-shadow: 0 5px 0`) that
  disappears on `:active` while the button moves down 5px. It looks like you physically pressed it.
- **Animations**, all in `style.css` under `@keyframes`:
  - the thali ring is a circle with a dashed outline; changing `stroke-dashoffset` with a
    CSS `transition` makes it sweep round
  - the katori "liquid" is a wavy shape that slides sideways forever (`wave`) and moves up
    as you eat (`.liq` transition)
  - `countUp()` in `app.js` animates numbers with `requestAnimationFrame`
  - sheets slide up by moving from `translateY(100%)` to `none`
- **Accessibility**: under `prefers-reduced-motion` every animation is switched off, for people
  who get dizzy from motion.

## 3c. Version 3: accounts and cloud saving (Supabase)

- **`config.js`** holds the project address and the *publishable* key. Both are public on
  purpose. The secret key and database password never go in the code.
- **`supabase/schema.sql`** creates one table, `user_data`: one row per person, holding their
  whole `state` as JSON. Its **Row Level Security** rules make the database itself refuse to
  show anyone else's row, which is what makes a public key safe.
- **In `app.js`, section 12:** `signUp`, `signInWithPassword`, `resetPasswordForEmail` and
  `updateUser` are Supabase calls; the code just picks which screen to show.
- **`save()`** still writes to the browser (fast, works offline), then `scheduleSync()` waits
  800 ms after your last tap and uploads once with `upsert` ("insert, or update if it exists").
  Batching like this ("debouncing") saves hundreds of pointless uploads.
- **`enterAccount()`** downloads your row when you log in. If you used the app as a guest
  first, your diary moves into your new account.
- `async` / `await`: talking to a server takes time, so those functions *wait* for the answer
  without freezing the page.

## 4. Where the data is saved

`save()` writes `state` into the browser's **localStorage** as text (JSON).
`load()` reads it back when the page opens.

- Good: it's simple and needs no server.
- Limit: the data lives only in *that* browser on *that* device. Clear the browser
  and it's gone; your phone can't see your laptop's diary.

Fixing that (accounts + a database on a server) is a great next learning step.
See the roadmap below.

**Try it:** in the browser, right-click → Inspect → Application → Local Storage.
You'll see the key `khuraak.v1` with your whole diary inside.

---

## 5. The nutrition maths

**Calories from macros:** protein 4 kcal/g, carbs 4 kcal/g, fat 9 kcal/g.

**Daily target** (`targets()` in `app.js`):

1. **BMR** (calories your body burns at rest), Mifflin–St Jeor formula:
   `10 × weight(kg) + 6.25 × height(cm) − 5 × age + 5` (men) or `− 161` (women)
2. **Maintenance (TDEE)** = BMR × activity factor (1.2 to 1.725)
3. **Target** = maintenance + goal (for example −500 to lose about 0.5 kg a week)
4. **Macros**: protein = weight × g per kg; fat = 25% of calories; carbs fill the rest

The page shows this worked sum under "Your daily target", so you can check it by hand.

---

## 6. About the food numbers (be honest about this)

The values in `foods.js` are **estimates** I built from standard ingredient values
(atta, rice, oil, meat). They are not lab-tested, and a karahi from one dhaba can
have twice the oil of another. That's fine for version 1, but it's the heart of your
idea, so here's how to make the data trustworthy over time:

- **Home dishes:** weigh the raw ingredients of a real recipe, add up their values
  from a reliable table (USDA FoodData Central is free), then divide by the cooked
  weight. That gives you numbers per 100 g that you can defend.
- **Restaurants and chains:** most Pakistani chains don't publish nutrition data.
  Options: ask them directly, estimate from their recipe and portion weight, or let
  users submit values with a "verified / estimated" label. Don't present a guess as
  official.
- Add a `source` field to each food so users know where a number came from.

I didn't add any restaurant-specific items because I don't have real figures for
them, and made-up numbers would undermine the whole point of the app.

---

## 7. Running it on your computer

Opening `index.html` by double-click mostly works. To run it like a real website:

```bash
ruby -run -e httpd . -p 8765
```

Then open http://localhost:8765. (If you install Python or Node later,
`python3 -m http.server` or `npx serve` do the same.)

---

## 8. Exercises (in rising difficulty)

1. Add five foods you ate this week to `foods.js`.
2. Add a **water tracker**: a counter of glasses for the day, saved in `state`.
3. Let users **edit and delete** their own foods (`state.custom`).
4. Add a **weight log** and draw it as a line on the week chart.
5. Add an **Urdu** name field and show it under the English name.

---

## 9. Roadmap: from student project to real app

1. **Git + GitHub:** put this folder under version control today. Commit after every change.
2. **Backend + accounts:** a small server (Node/Express or Python/FastAPI) with a database
   (PostgreSQL, or Firebase/Supabase to start faster) so diaries sync across devices.
3. **Food data pipeline:** move `foods.js` into the database, add `source` and
   `verified` fields, and an admin page for reviewing submissions.
4. **Mobile app:** rebuild the screens in React Native or Flutter; the state → render
   idea carries over directly.
5. **Extras:** barcode scanning for packaged Pakistani products, photo logging, Ramadan
   mode (sehri/iftar meals), Urdu interface.
