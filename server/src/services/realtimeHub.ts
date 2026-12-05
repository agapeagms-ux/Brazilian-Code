import type { ServerResponse } from 'node:http'

interface SseClient {
  ownerId: string
  res: ServerResponse
}

class RealtimeHub {
  private clients = new Set<SseClient>()
  private heartbeatTimer: NodeJS.Timeout | null = null

  subscribe(ownerId: string, res: ServerResponse) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    })
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, ts: new Date().toISOString() })}\n\n`)

    const client: SseClient = { ownerId, res }
    this.clients.add(client)
    this.ensureHeartbeat()

    res.on('close', () => {
      this.clients.delete(client)
      if (this.clients.size === 0 && this.heartbeatTimer) {
        clearInterval(this.heartbeatTimer)
        this.heartbeatTimer = null
      }
    })
  }

  emitToOwner(ownerId: string, event: string, data: Record<string, unknown>) {
    const payload = `event: ${event}\ndata: ${JSON.stringify({
      ...data,
      ts: new Date().toISOString(),
    })}\n\n`

    for (const client of this.clients) {
      if (client.ownerId !== ownerId) continue
      try {
        client.res.write(payload)
      } catch {
        this.clients.delete(client)
      }
    }
  }

  getConnectionCount(): number {
    return this.clients.size
  }

  private ensureHeartbeat() {
    if (this.heartbeatTimer) return
    this.heartbeatTimer = setInterval(() => {
      for (const client of this.clients) {
        try {
          client.res.write(': heartbeat\n\n')
        } catch {
          this.clients.delete(client)
        }
      }
    }, 25000)
  }
}

export const realtimeHub = new RealtimeHub()
