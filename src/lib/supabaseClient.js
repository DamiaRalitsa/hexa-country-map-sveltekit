// -- STEP 1 --
// After :
// - bunx sv create hexa-country-map, 
// - bun add @supabase/supabase-js leaflet jspdf (add jspdf)
// I created this file to initialize the Supabase client
// using environment variables for the URL and anon key that i added inside .env file
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '$env/static/public';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);