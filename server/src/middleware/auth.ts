import type { IncomingMessage } from 'node:http'
import { HttpError } from '../lib/http.js'
import { supabaseAdmin } from '../lib/supabase.js'

export interface AuthenticatedUser {
  id: string
  email: string | null
  role: 'user' | 'admin'
}

function extractBearerToken(req: IncomingMessage, url: URL): string | null {
  const header = req.headers.authorization
  if (header && header.toLowerCase().startsWith('bearer ')) {
    const token = header.slice(7).trim()
    if (token) return token
  }
  // EventSource (SSE) cannot send custom Authorization headers in browsers
  const queryToken = url.searchParams.get('access_token')?.trim()
  return queryToken || null
}

export async function requireAuth(
  req: IncomingMessage,
  url: URL,
): Promise<AuthenticatedUser> {
  if (!supabaseAdmin) {
    throw new HttpError(
      503,
      'supabase_not_configured',
      'Backend Supabase credentials (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY) are not configured.',
    )
  }

  const token = extractBearerToken(req, url)
  if (!token) {
    throw new HttpError(401, 'unauthorized', 'Missing Bearer access token.')
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token)
  if (error || !data.user) {
    throw new HttpError(401, 'invalid_token', 'Invalid or expired authentication token.')
  }

  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .maybeSingle()

  return {
    id: data.user.id,
    email: data.user.email ?? null,
    role: profile?.role === 'admin' ? 'admin' : 'user',
  }
}

export function requireAdmin(user: AuthenticatedUser) {
  if (user.role !== 'admin') {
    throw new HttpError(403, 'forbidden', 'Administrator role required.')
  }
}
