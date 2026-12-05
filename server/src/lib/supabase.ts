import { createClient } from '@supabase/supabase-js'
import { config, isSupabaseAdminConfigured } from '../config.js'

export const supabaseAdmin = isSupabaseAdminConfigured
  ? createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null
