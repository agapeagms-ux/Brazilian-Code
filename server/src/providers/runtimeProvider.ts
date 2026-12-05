import { config } from '../config.js'
import { HttpError } from '../lib/http.js'

export interface RuntimeInstanceHandle {
  providerInstanceId: string
  providerName: string
}

export interface RuntimeResourceSnapshot {
  cpuPercent: number
  memoryMb: number
  storageMb: number
}

export interface AndroidRuntimeProvider {
  readonly name: string
  readonly isRealAndroid: boolean
  startInstance(deviceId: string, ownerId: string): Promise<RuntimeInstanceHandle>
  stopInstance(providerInstanceId: string): Promise<void>
  sampleResources(providerInstanceId: string): Promise<RuntimeResourceSnapshot>
}

class UnconfiguredRuntimeProvider implements AndroidRuntimeProvider {
  readonly name = 'none'
  readonly isRealAndroid = false

  async startInstance(_deviceId: string, _ownerId: string): Promise<RuntimeInstanceHandle> {
    throw new HttpError(
      501,
      'runtime_provider_not_configured',
      'No real Android virtualization runtime (such as Redroid or Anbox Cloud) is attached yet. Configure ANDROID_RUNTIME_PROVIDER in the next infrastructure stage.',
    )
  }

  async stopInstance(_providerInstanceId: string): Promise<void> {
    return
  }

  async sampleResources(_providerInstanceId: string): Promise<RuntimeResourceSnapshot> {
    return { cpuPercent: 0, memoryMb: 0, storageMb: 0 }
  }
}

class SandboxDevRuntimeProvider implements AndroidRuntimeProvider {
  readonly name = 'sandbox_dev'
  readonly isRealAndroid = false
  private active = new Map<string, { startedAt: number }>()

  async startInstance(deviceId: string, _ownerId: string): Promise<RuntimeInstanceHandle> {
    await new Promise((resolve) => setTimeout(resolve, 600))
    const instanceId = `sandbox-dev-${deviceId.slice(0, 8)}-${Date.now().toString(36)}`
    this.active.set(instanceId, { startedAt: Date.now() })
    return {
      providerInstanceId: instanceId,
      providerName: this.name,
    }
  }

  async stopInstance(providerInstanceId: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 300))
    this.active.delete(providerInstanceId)
  }

  async sampleResources(providerInstanceId: string): Promise<RuntimeResourceSnapshot> {
    if (!this.active.has(providerInstanceId)) {
      return { cpuPercent: 0, memoryMb: 0, storageMb: 0 }
    }
    return {
      cpuPercent: 18.5,
      memoryMb: 1536,
      storageMb: 4096,
    }
  }
}

export function createRuntimeProvider(): AndroidRuntimeProvider {
  if (config.runtimeProviderMode === 'sandbox_dev') {
    return new SandboxDevRuntimeProvider()
  }
  return new UnconfiguredRuntimeProvider()
}
