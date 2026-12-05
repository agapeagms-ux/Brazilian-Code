import { useMemo, useState } from 'react'
import { ArrowUpDown, Plus, Search, Smartphone } from 'lucide-react'
import { DeviceHistoryCard } from '../components/DeviceHistoryCard'
import { DeviceRow } from '../components/DeviceRow'
import { getDeviceStatusLabel } from '../i18n/translations'
import type { TranslationSet } from '../i18n/translations'
import type { CloudDevice, DeviceEvent, DeviceStatus, Language } from '../types/database'

interface DevicesPageProps {
  devices: CloudDevice[]
  deviceEvents: DeviceEvent[]
  loading: boolean
  loadFailed: boolean
  language: Language
  t: TranslationSet
  onAddDevice: () => void
  onDetails: (device: CloudDevice) => void
  onRename: (device: CloudDevice) => void
  onDelete: (device: CloudDevice) => void
}

const filterStatuses: Array<'all' | DeviceStatus> = [
  'all',
  'offline',
  'online',
  'provisioning',
  'error',
]

export function DevicesPage({
  devices,
  deviceEvents,
  loading,
  loadFailed,
  language,
  t,
  onAddDevice,
  onDetails,
  onRename,
  onDelete,
}: DevicesPageProps) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | DeviceStatus>('all')
  const [sortBy, setSortBy] = useState<'newest' | 'name'>('newest')

  const filteredDevices = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const matched = devices.filter((device) => {
      const matchesStatus = statusFilter === 'all' || device.status === statusFilter
      const matchesQuery =
        !normalized || device.display_name.toLowerCase().includes(normalized)
      return matchesStatus && matchesQuery
    })
    return [...matched].sort((a, b) => {
      if (sortBy === 'name') {
        return a.display_name.localeCompare(b.display_name)
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })
  }, [devices, query, statusFilter, sortBy])

  const hasFilters = query.trim().length > 0 || statusFilter !== 'all'

  return (
    <>
      <section className="page-heading">
        <div>
          <span className="eyebrow">{t.devicesEyebrow}</span>
          <h1>{t.devicesTitle}</h1>
          <p>{t.devicesSubtitle}</p>
        </div>
        <button type="button" className="button button-primary" onClick={onAddDevice}>
          <Plus size={18} />
          {t.addDevice}
        </button>
      </section>

      <section className="section-card">
        <div className="toolbar">
          <div className="search-field">
            <Search size={16} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
            />
          </div>

          <div className="toolbar-right">
            <div className="filter-pills" role="group">
              {filterStatuses.map((status) => {
                const active = statusFilter === status
                return (
                  <button
                    key={status}
                    type="button"
                    className={`filter-pill ${active ? 'active' : ''}`}
                    onClick={() => setStatusFilter(status)}
                  >
                    {status === 'all' ? t.filterAll : getDeviceStatusLabel(status, t)}
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              className="button button-ghost button-compact"
              onClick={() => setSortBy((prev) => (prev === 'newest' ? 'name' : 'newest'))}
              title={t.sortLabel}
            >
              <ArrowUpDown size={14} />
              {sortBy === 'newest' ? t.sortNewest : t.sortName}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">
            <div className="spinner" />
            <p>{t.loadingDevices}</p>
          </div>
        ) : loadFailed ? (
          <div className="inline-error">{t.loadError}</div>
        ) : devices.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Smartphone size={28} />
            </div>
            <h3>{t.emptyDevicesTitle}</h3>
            <p>{t.emptyDevicesHint}</p>
            <button type="button" className="button button-primary" onClick={onAddDevice}>
              <Plus size={17} />
              {t.createFirstDevice}
            </button>
          </div>
        ) : filteredDevices.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Search size={26} />
            </div>
            <h3>{t.noMatchesTitle}</h3>
            <p>{t.noMatchesHint}</p>
            {hasFilters && (
              <button
                type="button"
                className="button button-ghost"
                onClick={() => {
                  setQuery('')
                  setStatusFilter('all')
                }}
              >
                {t.clearFilters}
              </button>
            )}
          </div>
        ) : (
          <div className="device-list">
            {filteredDevices.map((device) => (
              <DeviceRow
                key={device.id}
                device={device}
                language={language}
                t={t}
                onDetails={onDetails}
                onRename={onRename}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </section>

      <DeviceHistoryCard events={deviceEvents.slice(0, 15)} language={language} t={t} />
    </>
  )
}
