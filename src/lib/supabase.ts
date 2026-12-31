import { createClient } from "@supabase/supabase-js";

// This module is server-only by convention. Never import it into client components.
// The service-role key is intentionally required for ingestion/admin writes.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabase = url && serviceKey ? createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false }
}) : null;
