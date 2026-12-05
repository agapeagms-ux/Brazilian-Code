import { supabaseAdmin } from './supabase.js'

export type LogLevel = 'info' | 'warn' | 'error'

export interface LogEntry {
  timestamp: string
  level: LogLevel
  source: string
  message: string
  metadata: Record<string, unknown>
}

const MAX_BUFFER = 200
const buffer: LogEntry[] = []

function record(level: LogLevel, source: string, message: string, metadata: Record<string, unknown> = {}) {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    source,
    message,
    metadata,
  }

  buffer.unshift(entry)
  if (buffer.length > MAX_BUFFER) {
    buffer.length = MAX_BUFFER
  }

  const line = JSON.stringify(entry)
  if (level === 'error') {
    console.error(line)
  } else if (level === 'warn') {
    console.warn(line)
  } else {
    console.log(line)
  }

  if (supabaseAdmin && (level === 'warn' || level === 'error' || source === 'queue' || source === 'lifecycle')) {
    void supabaseAdmin
      .from('server_logs')
      .insert({
        level,
        source,
        message,
        metadata,
      })
      .then(({ error }) => {
        if (error) {
          console.error(JSON.stringify({ level: 'error', source: 'logger', message: error.message }))
        }
      })
  }
}

export const logger = {
  info: (source: string, message: string, metadata?: Record<string, unknown>) =>
    record('info', source, message, metadata),
  warn: (source: string, message: string, metadata?: Record<string, unknown>) =>
    record('warn', source, message, metadata),
  error: (source: string, message: string, metadata?: Record<string, unknown>) =>
    record('error', source, message, metadata),
  recent: (limit = 50): LogEntry[] => buffer.slice(0, Math.min(limit, MAX_BUFFER)),
}
