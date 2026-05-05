import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (typeof supabaseUrl !== "string" || !supabaseUrl.trim()) {
	throw new Error("Supabase não configurado. Defina VITE_SUPABASE_URL.");
}

if (typeof supabaseAnonKey !== "string" || !supabaseAnonKey.trim()) {
	throw new Error("Supabase não configurado. Defina VITE_SUPABASE_ANON_KEY.");
}

export const supabaseClient = createClient(supabaseUrl.trim(), supabaseAnonKey.trim(), {
	auth: {
		autoRefreshToken: true,
		detectSessionInUrl: true,
		flowType: "pkce",
		persistSession: true,
	},
});