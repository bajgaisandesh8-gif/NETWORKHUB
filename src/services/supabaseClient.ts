/**
 * NET-LAB Supabase integration layer.
 * Uses the official Supabase JS client for Auth and keeps the lightweight
 * PostgREST helper for existing data access.
 */

import { createClient } from '@supabase/supabase-js';

export interface SupabaseConfigState {
  isConfigured: boolean;
  supabaseUrl: string | null;
  supabaseAnonKey: string | null;
}

const supabaseUrl: string = ((import.meta as any).env?.VITE_SUPABASE_URL as string) || '';
const supabaseAnonKey: string = ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string) || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('https://') &&
  !supabaseUrl.includes('placeholder')
);

export const supabaseConfigState: SupabaseConfigState = {
  isConfigured: isSupabaseConfigured,
  supabaseUrl: isSupabaseConfigured ? supabaseUrl : null,
  supabaseAnonKey: isSupabaseConfigured ? supabaseAnonKey : null
};

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;
