const { createClient } = require("@supabase/supabase-js");
const dotenv = require("dotenv");

dotenv.config();

console.log("Initializing Supabase Client...");
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing SUPABASE_URL or SUPABASE_ANON_KEY environment variables.");
}

const supabaseClient = createClient(supabaseUrl || "", supabaseAnonKey || "", {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

module.exports = {
  provider: "supabase",
  dbInstance: { supabaseClient },
  supabaseClient,
  // Placeholders for backward compatibility (set to null)
  firebaseAuth: null,
  firebaseDb: null
};
