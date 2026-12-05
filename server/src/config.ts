import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

function loadDotEnv() {
  const candidates = [resolve(process.cwd(), '.env.local'), resolve(process.cwd(), '.env')]
  for (const filePath of candidates) {
    if (!existsSync(filePath)) continue
    const raw = readFileSync(filePath, 'utf8')
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eq = trimmed.indexOf('=')
      if (eq === -1) continue
      const key = trimmed.slice(0, eq).trim()
      const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '')
      if (key && !(key in process.env)) {
        process.env[key] = value
      }
    }
  }
}

loadDotEnv()

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  const n = Number.parseInt(raw ?? '', 10)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

export type RuntimeProviderMode = 'none' | 'sandbox_dev'

function parseProviderMode(raw: string | undefined): RuntimeProviderMode {
  return raw === 'sandbox_dev' ? 'sandbox_dev' : 'none'
}

export const config = {
  port: parsePositiveInt(process.env.PORT, 4000),
  corsOrigins: (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  supabaseUrl: process.env.SUPABASE_URL ?? '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  runtimeProviderMode: parseProviderMode(process.env.ANDROID_RUNTIME_PROVIDER),
  maxConcurrentBoots: parsePositiveInt(process.env.MAX_CONCURRENT_BOOTS, 2),
  maxDevicesPerUser: parsePositiveInt(process.env.MAX_DEVICES_PER_USER, 5),
  resourceSampleIntervalMs: parsePositiveInt(process.env.RESOURCE_SAMPLE_INTERVAL_MS, 30000),
} as const

export const isSupabaseAdminConfigured = Boolean(
  config.supabaseUrl && config.supabaseServiceRoleKey,
)
