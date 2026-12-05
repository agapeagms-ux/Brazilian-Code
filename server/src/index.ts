import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { config, isSupabaseAdminConfigured } from './config.js'
import { applyCorsHeaders, HttpError, readJsonBody, sendJson } from './lib/http.js'
import { logger } from './lib/logger.js'
import { supabaseAdmin } from './lib/supabase.js'
import { requireAdmin, requireAuth } from './middleware/auth.js'
import { createRuntimeProvider } from './providers/runtimeProvider.js'
import {
  createUserDevice,
  deleteUserDevice,
  getUserDevice,
  listUserDevices,
  renameUserDevice,
} from './services/instanceManager.js'
import { ProvisioningQueue } from './services/provisioningQueue.js'
import { realtimeHub } from './services/realtimeHub.js'
import { ResourceTracker } from './services/resourceTracker.js'

const startedAt = Date.now()
const runtimeProvider = createRuntimeProvider()
const resourceTracker = new ResourceTracker(runtimeProvider)
const provisioningQueue = new ProvisioningQueue(runtimeProvider, resourceTracker)

const server = createServer(async (req, res) => {
  const requestId = randomUUID().slice(0, 8)
  const startMs = Date.now()
  applyCorsHeaders(req, res)

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  const method = req.method ?? 'GET'
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
  const pathname = url.pathname

  try {
    if (method === 'GET' && (pathname === '/health' || pathname === '/api/monitoring/health')) {
      const mem = process.memoryUsage()
      sendJson(res, 200, {
        ok: true,
        service: 'brazilian-cloud-server',
        uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
        supabaseConnected: isSupabaseAdminConfigured,
        runtimeProvider: runtimeProvider.name,
        realAndroidRuntime: runtimeProvider.isRealAndroid,
        queue: provisioningQueue.getStats(),
        realtimeConnections: realtimeHub.getConnectionCount(),
        activeTrackedSessions: resourceTracker.getActiveCount(),
        memoryRssMb: Math.round(mem.rss / 1024 / 1024),
      })
      return
    }

    if (method === 'GET' && pathname === '/api/events/stream') {
      const user = await requireAuth(req, url)
      realtimeHub.subscribe(user.id, res)
      return
    }

    if (method === 'GET' && pathname === '/api/queue') {
      const user = await requireAuth(req, url)
      const jobs = await provisioningQueue.listUserQueue(user.id)
      sendJson(res, 200, { jobs, stats: provisioningQueue.getStats() })
      return
    }

    if (method === 'GET' && pathname === '/api/usage/resources') {
      const user = await requireAuth(req, url)
      if (!supabaseAdmin) {
        throw new HttpError(503, 'supabase_not_configured', 'Supabase Admin client is not configured.')
      }
      const { data, error } = await supabaseAdmin
        .from('resource_usage')
        .select('*')
        .eq('owner_id', user.id)
        .order('recorded_at', { ascending: false })
        .limit(50)

      if (error) {
        throw new HttpError(500, 'db_error', 'Could not load resource usage.')
      }
      sendJson(res, 200, { samples: data ?? [] })
      return
    }

    if (method === 'GET' && pathname === '/api/admin/logs') {
      const user = await requireAuth(req, url)
      requireAdmin(user)
      const persisted = supabaseAdmin
        ? (
            await supabaseAdmin
              .from('server_logs')
              .select('*')
              .order('created_at', { ascending: false })
              .limit(50)
          ).data ?? []
        : []
      sendJson(res, 200, {
        memoryLogs: logger.recent(50),
        persistedLogs: persisted,
      })
      return
    }

    if (pathname === '/api/devices' && method === 'GET') {
      const user = await requireAuth(req, url)
      const devices = await listUserDevices(user.id)
      sendJson(res, 200, { devices })
      return
    }

    if (pathname === '/api/devices' && method === 'POST') {
      const user = await requireAuth(req, url)
      const body = await readJsonBody<{ displayName?: string }>(req)
      const device = await createUserDevice(user.id, String(body.displayName ?? ''))
      sendJson(res, 201, { device })
      return
    }

    const actionMatch = pathname.match(/^\/api\/devices\/([^/]+)\/(start|stop)$/)
    if (actionMatch && method === 'POST') {
      const deviceId = decodeURIComponent(actionMatch[1])
      const action = actionMatch[2]
      const user = await requireAuth(req, url)
      const job =
        action === 'start'
          ? await provisioningQueue.enqueueStart(user.id, deviceId)
          : await provisioningQueue.enqueueStop(user.id, deviceId)
      sendJson(res, 202, { job })
      return
    }

    const deviceMatch = pathname.match(/^\/api\/devices\/([^/]+)$/)
    if (deviceMatch) {
      const deviceId = decodeURIComponent(deviceMatch[1])
      const user = await requireAuth(req, url)

      if (method === 'GET') {
        const device = await getUserDevice(user.id, deviceId)
        sendJson(res, 200, { device })
        return
      }
      if (method === 'PATCH') {
        const body = await readJsonBody<{ displayName?: string }>(req)
        const device = await renameUserDevice(user.id, deviceId, String(body.displayName ?? ''))
        sendJson(res, 200, { device })
        return
      }
      if (method === 'DELETE') {
        await deleteUserDevice(user.id, deviceId)
        sendJson(res, 200, { deleted: true })
        return
      }
    }

    throw new HttpError(404, 'not_found', `Route ${method} ${pathname} not found.`)
  } catch (err) {
    const durationMs = Date.now() - startMs
    if (err instanceof HttpError) {
      logger.warn('http', `${method} ${pathname} -> ${err.status}`, {
        requestId,
        code: err.code,
        durationMs,
      })
      sendJson(res, err.status, {
        error: err.message,
        code: err.code,
        requestId,
      })
      return
    }
    const message = err instanceof Error ? err.message : 'Internal server error'
    logger.error('http', `${method} ${pathname} -> 500`, {
      requestId,
      error: message,
      durationMs,
    })
    sendJson(res, 500, {
      error: 'Internal server error',
      code: 'internal_error',
      requestId,
    })
  }
})

server.listen(config.port, () => {
  logger.info('server', 'Brazilian Cloud API started', {
    port: config.port,
    supabaseConnected: isSupabaseAdminConfigured,
    runtimeProvider: runtimeProvider.name,
    maxConcurrentBoots: config.maxConcurrentBoots,
  })
  void provisioningQueue.recoverStaleJobs()
})
