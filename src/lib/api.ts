const rawApiUrl = import.meta.env.VITE_API_URL?.trim() ?? ''

export const apiBaseUrl = rawApiUrl.replace(/\/+$/, '')
export const isApiConfigured = Boolean(apiBaseUrl)

interface ApiErrorPayload {
  error?: string
  code?: string
}

async function apiRequest<T>(
  path: string,
  accessToken: string,
  options: RequestInit = {},
): Promise<{ data: T | null; error: string | null }> {
  if (!isApiConfigured) {
    return { data: null, error: 'API_NOT_CONFIGURED' }
  }

  try {
    const response = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        ...(options.headers ?? {}),
      },
    })
    const payload = (await response.json().catch(() => ({}))) as T & ApiErrorPayload
    if (!response.ok) {
      return { data: null, error: payload.error || `HTTP ${response.status}` }
    }
    return { data: payload, error: null }
  } catch {
    return { data: null, error: 'Could not reach Brazilian Cloud API server.' }
  }
}

export function requestDeviceStart(deviceId: string, accessToken: string) {
  return apiRequest<{ job: { id: string; status: string } }>(
    `/api/devices/${encodeURIComponent(deviceId)}/start`,
    accessToken,
    { method: 'POST' },
  )
}

export function requestDeviceStop(deviceId: string, accessToken: string) {
  return apiRequest<{ job: { id: string; status: string } }>(
    `/api/devices/${encodeURIComponent(deviceId)}/stop`,
    accessToken,
    { method: 'POST' },
  )
}
