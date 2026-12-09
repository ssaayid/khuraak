# Khuraak

A calorie and macro tracker built around Pakistani food: tandoori roti, biryani, karahi, nihari, chai and street snacks.

Most fitness apps don't know what a tandoor ki roti or a plate of daal chawal adds up to. Khuraak starts with local dishes and lets you add your own.

## Features
- Step-by-step setup that works out a daily calorie and macro target (Mifflin–St Jeor formula)
- Meal diary for nashta, lunch, dinner and snacks, with portions and quick add
- Animated thali ring and macro bowls, a daily streak, and a weekly progress view
- About 60 Pakistani foods, searchable in English or Roman Urdu, plus your own custom foods

## Run it
It's plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser, or serve the folder:

```bash
ruby -run -e httpd . -p 8765
```

## Files
| File | What it does |
|---|---|
| `index.html` | Page structure |
| `style.css` | Look, layout and animations |
| `foods.js` | The food database |
| `app.js` | App logic |
| `LEARN.md` | A guide to how the code works |

## Note on the data
Food values are home-style estimates built from standard ingredient values, not lab measurements. Portions at home and at dhabas vary.

Data is currently saved in the browser only (localStorage). Accounts and cloud sync are planned.
