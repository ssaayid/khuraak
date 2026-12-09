// config.js — how the app finds your Supabase project.
//
// Both values are PUBLIC on purpose: anyone who opens the site can see them.
// That's safe because the database's Row Level Security rules (supabase/schema.sql)
// only ever let a signed-in person read and write their OWN row.
//
// NEVER put the "secret" key (sb_secret_...) or the database password in this file
// or anywhere in this repo. Those would give full control of the database.

window.KHURAAK_CONFIG = {
  supabaseUrl: "https://gopygqsmrjnktlycvjzk.supabase.co",
  supabaseKey: "sb_publishable_EZph-VKShS8VpAXcQ2iX-g_5fdTmY-u",
};
