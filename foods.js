// foods.js — the food database.
//
// Every food is one object. Values are for ONE serving (the "serving" text says what that is).
//   id      unique short code, never change it once people have logged it
//   name    English / common name shown in the list
//   alt     other names people might type (Roman Urdu, spellings) — used only by search
//   cat     category, used by the filter chips
//   serving what one serving means, in words
//   g       grams in one serving (approximate)
//   kcal    calories;  p = protein, c = carbs, f = fat, all in grams
//
// IMPORTANT: these are home-style ESTIMATES built from standard ingredient values
// (atta, rice, oil, meat, etc.). Real portions vary a lot between homes and dhabas.
// Treat them as a starting point, not lab results.

const FOODS = [
  // ---- Roti & bread ----
  { id: "tandoori-roti", name: "Tandoori roti", alt: "tandoor ki roti naanbai", cat: "Roti", serving: "1 roti (medium)", g: 110, kcal: 290, p: 9, c: 58, f: 1.5 },
  { id: "chapati", name: "Chapati / phulka", alt: "roti ghar ki tawa", cat: "Roti", serving: "1 medium", g: 45, kcal: 120, p: 3.8, c: 24, f: 1 },
  { id: "paratha", name: "Plain paratha", alt: "parantha", cat: "Roti", serving: "1 paratha", g: 90, kcal: 300, p: 6, c: 38, f: 14 },
  { id: "aloo-paratha", name: "Aloo paratha", alt: "aloo wala parantha", cat: "Roti", serving: "1 paratha", g: 150, kcal: 360, p: 8, c: 50, f: 15 },
  { id: "naan", name: "Plain naan", alt: "nan", cat: "Roti", serving: "1 naan", g: 120, kcal: 320, p: 10, c: 56, f: 6 },
  { id: "roghni-naan", name: "Roghni naan", alt: "roghan til wala nan", cat: "Roti", serving: "1 naan", g: 130, kcal: 380, p: 10, c: 55, f: 13 },
  { id: "puri", name: "Puri", alt: "poori halwa puri", cat: "Roti", serving: "1 puri", g: 30, kcal: 110, p: 2, c: 12, f: 6 },

  // ---- Rice ----
  { id: "chicken-biryani", name: "Chicken biryani", alt: "biryani murgh", cat: "Rice", serving: "1 plate", g: 350, kcal: 600, p: 28, c: 70, f: 22 },
  { id: "beef-biryani", name: "Beef biryani", alt: "biryani gosht", cat: "Rice", serving: "1 plate", g: 350, kcal: 650, p: 30, c: 70, f: 26 },
  { id: "chicken-pulao", name: "Chicken pulao", alt: "yakhni pulao murgh", cat: "Rice", serving: "1 plate", g: 300, kcal: 500, p: 24, c: 62, f: 16 },
  { id: "plain-rice", name: "Plain boiled rice", alt: "chawal sada", cat: "Rice", serving: "1 cup cooked", g: 160, kcal: 205, p: 4.3, c: 45, f: 0.4 },
  { id: "daal-chawal", name: "Daal chawal", alt: "dal chawal", cat: "Rice", serving: "1 plate", g: 350, kcal: 480, p: 16, c: 78, f: 11 },

  // ---- Salan & curries ----
  { id: "chicken-karahi", name: "Chicken karahi", alt: "karahi murgh kadai", cat: "Salan", serving: "1 serving (¼ kg karahi)", g: 250, kcal: 420, p: 32, c: 8, f: 29 },
  { id: "mutton-karahi", name: "Mutton karahi", alt: "karahi gosht", cat: "Salan", serving: "1 serving (¼ kg karahi)", g: 250, kcal: 520, p: 34, c: 8, f: 39 },
  { id: "chicken-qorma", name: "Chicken qorma", alt: "korma", cat: "Salan", serving: "1 bowl", g: 200, kcal: 450, p: 28, c: 12, f: 32 },
  { id: "nihari", name: "Beef nihari", alt: "nahari", cat: "Salan", serving: "1 bowl", g: 300, kcal: 520, p: 35, c: 12, f: 37 },
  { id: "haleem", name: "Haleem", alt: "daleem", cat: "Salan", serving: "1 bowl", g: 250, kcal: 380, p: 24, c: 35, f: 16 },
  { id: "aloo-gosht", name: "Aloo gosht", alt: "aalu gosht", cat: "Salan", serving: "1 bowl", g: 250, kcal: 400, p: 24, c: 20, f: 25 },
  { id: "keema", name: "Beef keema", alt: "qeema", cat: "Salan", serving: "1 bowl", g: 200, kcal: 420, p: 30, c: 8, f: 30 },
  { id: "paya", name: "Paye", alt: "paya siri", cat: "Salan", serving: "1 bowl", g: 300, kcal: 450, p: 30, c: 6, f: 34 },
  { id: "daal-chana", name: "Daal chana", alt: "chane ki daal dal", cat: "Salan", serving: "1 bowl", g: 200, kcal: 260, p: 13, c: 32, f: 9 },
  { id: "daal-mash", name: "Daal mash", alt: "maash urad dal", cat: "Salan", serving: "1 bowl", g: 200, kcal: 270, p: 14, c: 30, f: 10 },
  { id: "daal-masoor", name: "Daal masoor", alt: "masoor dal", cat: "Salan", serving: "1 bowl", g: 200, kcal: 220, p: 12, c: 28, f: 7 },
  { id: "chana-masala", name: "Cholay / chana masala", alt: "chole safaid chane", cat: "Salan", serving: "1 bowl", g: 200, kcal: 280, p: 12, c: 38, f: 9 },
  { id: "saag", name: "Sarson ka saag", alt: "saag", cat: "Salan", serving: "1 bowl", g: 200, kcal: 180, p: 5, c: 12, f: 13 },
  { id: "bhindi", name: "Bhindi masala", alt: "bhindi okra", cat: "Salan", serving: "1 bowl", g: 150, kcal: 170, p: 3, c: 14, f: 12 },
  { id: "aloo-matar", name: "Aloo matar", alt: "aalu mattar", cat: "Salan", serving: "1 bowl", g: 200, kcal: 220, p: 5, c: 28, f: 10 },

  // ---- BBQ & kebab ----
  { id: "chicken-tikka", name: "Chicken tikka (leg)", alt: "tikka boti bbq", cat: "BBQ", serving: "1 leg quarter", g: 200, kcal: 300, p: 40, c: 4, f: 14 },
  { id: "malai-boti", name: "Chicken malai boti", alt: "malai tikka", cat: "BBQ", serving: "6 pieces", g: 150, kcal: 330, p: 35, c: 4, f: 20 },
  { id: "seekh-beef", name: "Beef seekh kebab", alt: "seekh kabab", cat: "BBQ", serving: "1 seekh", g: 60, kcal: 160, p: 11, c: 2, f: 12 },
  { id: "seekh-chicken", name: "Chicken seekh kebab", alt: "seekh kabab murgh", cat: "BBQ", serving: "1 seekh", g: 60, kcal: 120, p: 12, c: 2, f: 7 },
  { id: "chapli", name: "Chapli kebab", alt: "chapli kabab peshawari", cat: "BBQ", serving: "1 kebab", g: 100, kcal: 330, p: 18, c: 8, f: 25 },
  { id: "shami", name: "Shami kebab", alt: "shami kabab", cat: "BBQ", serving: "1 kebab", g: 50, kcal: 130, p: 7, c: 8, f: 8 },
  { id: "bihari-boti", name: "Bihari boti", alt: "behari", cat: "BBQ", serving: "1 serving", g: 150, kcal: 360, p: 32, c: 5, f: 24 },

  // ---- Street food & snacks ----
  { id: "samosa", name: "Aloo samosa", alt: "samosay", cat: "Snacks", serving: "1 samosa", g: 60, kcal: 260, p: 4, c: 28, f: 14 },
  { id: "pakora", name: "Pakoray", alt: "pakora bhajia", cat: "Snacks", serving: "5 pieces", g: 100, kcal: 290, p: 8, c: 28, f: 16 },
  { id: "chana-chaat", name: "Chana chaat", alt: "chaat", cat: "Snacks", serving: "1 plate", g: 200, kcal: 260, p: 11, c: 42, f: 5 },
  { id: "dahi-bhallay", name: "Dahi bhallay", alt: "dahi baray", cat: "Snacks", serving: "1 plate", g: 200, kcal: 300, p: 10, c: 45, f: 9 },
  { id: "gol-gappay", name: "Gol gappay", alt: "pani puri golgappe", cat: "Snacks", serving: "6 pieces", g: 120, kcal: 210, p: 4, c: 34, f: 7 },
  { id: "bun-kabab", name: "Bun kabab", alt: "bun kebab anda shami", cat: "Snacks", serving: "1 bun", g: 160, kcal: 380, p: 15, c: 42, f: 17 },
  { id: "fruit-chaat", name: "Fruit chaat", alt: "phal", cat: "Snacks", serving: "1 bowl", g: 200, kcal: 160, p: 2, c: 38, f: 1 },

  // ---- Breakfast & dairy ----
  { id: "egg-fried", name: "Fried egg", alt: "anda fry", cat: "Breakfast", serving: "1 egg", g: 50, kcal: 90, p: 6.3, c: 0.4, f: 7 },
  { id: "egg-boiled", name: "Boiled egg", alt: "anda ubla", cat: "Breakfast", serving: "1 egg", g: 50, kcal: 75, p: 6.3, c: 0.6, f: 5 },
  { id: "omelette", name: "Desi omelette (2 eggs)", alt: "anda omelet piyaz", cat: "Breakfast", serving: "1 omelette", g: 130, kcal: 220, p: 13, c: 3, f: 17 },
  { id: "halwa", name: "Suji halwa", alt: "halwa puri", cat: "Breakfast", serving: "1 serving", g: 100, kcal: 360, p: 4, c: 45, f: 18 },
  { id: "dahi", name: "Dahi (full-fat yogurt)", alt: "yogurt curd", cat: "Breakfast", serving: "1 cup", g: 200, kcal: 122, p: 7, c: 9.5, f: 6.5 },
  { id: "milk", name: "Milk (whole)", alt: "doodh", cat: "Breakfast", serving: "1 glass", g: 250, kcal: 155, p: 8, c: 12, f: 8 },
  { id: "oats", name: "Oats (dry)", alt: "dalia porridge", cat: "Breakfast", serving: "40 g", g: 40, kcal: 150, p: 5, c: 27, f: 2.7 },

  // ---- Drinks ----
  { id: "chai", name: "Doodh patti chai", alt: "chai tea doodh pati", cat: "Drinks", serving: "1 cup (2 tsp sugar)", g: 170, kcal: 120, p: 4.5, c: 15, f: 5 },
  { id: "kashmiri-chai", name: "Kashmiri chai", alt: "pink tea noon chai", cat: "Drinks", serving: "1 cup", g: 200, kcal: 200, p: 6, c: 18, f: 11 },
  { id: "lassi-sweet", name: "Lassi (sweet)", alt: "meethi lassi", cat: "Drinks", serving: "1 glass", g: 300, kcal: 260, p: 9, c: 40, f: 7 },
  { id: "lassi-salt", name: "Lassi (salted)", alt: "namkeen lassi", cat: "Drinks", serving: "1 glass", g: 300, kcal: 150, p: 9, c: 12, f: 7 },
  { id: "ganna", name: "Sugarcane juice", alt: "ganne ka ras", cat: "Drinks", serving: "1 glass", g: 250, kcal: 180, p: 0, c: 45, f: 0 },

  // ---- Sweets ----
  { id: "kheer", name: "Kheer", alt: "rice pudding", cat: "Sweets", serving: "1 bowl", g: 150, kcal: 250, p: 7, c: 38, f: 8 },
  { id: "gulab-jamun", name: "Gulab jamun", alt: "gulabjaman", cat: "Sweets", serving: "1 piece", g: 40, kcal: 150, p: 2, c: 22, f: 6 },
  { id: "jalebi", name: "Jalebi", alt: "jalaibi", cat: "Sweets", serving: "100 g", g: 100, kcal: 380, p: 3, c: 60, f: 15 },
  { id: "ras-malai", name: "Ras malai", alt: "rasmalai", cat: "Sweets", serving: "2 pieces", g: 120, kcal: 250, p: 8, c: 30, f: 11 },
  { id: "gajar-halwa", name: "Gajar ka halwa", alt: "carrot halwa", cat: "Sweets", serving: "100 g", g: 100, kcal: 280, p: 5, c: 35, f: 14 },

  // ---- Basics (useful for gym meals) ----
  { id: "chicken-breast", name: "Chicken breast (cooked)", alt: "murgh seena boneless", cat: "Basics", serving: "100 g", g: 100, kcal: 165, p: 31, c: 0, f: 3.6 },
  { id: "beef-lean", name: "Beef, lean (cooked)", alt: "gosht", cat: "Basics", serving: "100 g", g: 100, kcal: 220, p: 26, c: 0, f: 12 },
  { id: "whey", name: "Whey protein", alt: "protein shake scoop", cat: "Basics", serving: "1 scoop", g: 32, kcal: 120, p: 24, c: 3, f: 1.5 },
  { id: "ghee", name: "Desi ghee", alt: "ghee", cat: "Basics", serving: "1 tbsp", g: 13, kcal: 115, p: 0, c: 0, f: 13 },
  { id: "oil", name: "Cooking oil", alt: "tail oil", cat: "Basics", serving: "1 tbsp", g: 14, kcal: 120, p: 0, c: 0, f: 14 },
  { id: "banana", name: "Banana", alt: "kela", cat: "Basics", serving: "1 medium", g: 118, kcal: 105, p: 1.3, c: 27, f: 0.4 },
  { id: "mango", name: "Mango (chaunsa)", alt: "aam sindhri", cat: "Basics", serving: "1 medium", g: 200, kcal: 120, p: 1.6, c: 30, f: 0.8 },
  { id: "dates", name: "Khajoor", alt: "dates", cat: "Basics", serving: "3 pieces", g: 24, kcal: 67, p: 0.6, c: 18, f: 0 },
  { id: "peanuts", name: "Peanuts", alt: "moongphali", cat: "Basics", serving: "30 g", g: 30, kcal: 170, p: 7.7, c: 4.8, f: 14.8 },
];

// The filter chips, in the order they appear.
const CATEGORIES = ["All", "Roti", "Rice", "Salan", "BBQ", "Snacks", "Breakfast", "Drinks", "Sweets", "Basics", "My foods"];
