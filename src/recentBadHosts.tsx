import { useMemo, useState } from 'react'
import { AlertTriangle, Copy, Check, ShieldAlert } from 'lucide-react'

export type BadHostAlert = {
  id: string
  ip: string
  country: string
  code: string
  honeypot: string
  reason: string
  hits: number
  lastSeen: string
  severity: 'high' | 'medium' | 'low'
}

type RecentBadHostsProps = {
  data?: BadHostAlert[]
  selectedHostId?: string | null
  onSelectHost?: (host: BadHostAlert | null) => void
  severityFilter?: 'all' | BadHostAlert['severity']
  searchQuery?: string
  filters?: { field: string; value: string }[]
}

const DEFAULT_BAD_HOSTS: BadHostAlert[] = [
  {
    id: 'bh-1',
    ip: '185.220.101.42',
    country: 'United States',
    code: 'US',
    honeypot: 'Cowrie',
    reason: 'Repeated SSH root brute-force & credential stuffing',
    hits: 842,
    lastSeen: '2m ago',
    severity: 'high',
  },
  {
    id: 'bh-2',
    ip: '91.240.118.172',
    country: 'Russia',
    code: 'RU',
    honeypot: 'Dionaea',
    reason: 'SMB port 445 exploit probe & payload drop attempt',
    hits: 519,
    lastSeen: '7m ago',
    severity: 'high',
  },
  {
    id: 'bh-3',
    ip: '45.155.205.233',
    country: 'Turkey',
    code: 'TR',
    honeypot: 'Heralding',
    reason: 'Multi-protocol login sweep across Telnet & FTP',
    hits: 304,
    lastSeen: '14m ago',
    severity: 'medium',
  },
  {
    id: 'bh-4',
    ip: '113.161.88.19',
    country: 'Vietnam',
    code: 'VN',
    honeypot: 'Snare / Web',
    reason: 'Suspicious path traversal & scanner user-agent',
    hits: 168,
    lastSeen: '23m ago',
    severity: 'medium',
  },
  {
    id: 'bh-5',
    ip: '177.71.209.114',
    country: 'Brazil',
    code: 'BR',
    honeypot: 'Honeytrap',
    reason: 'High-frequency SYN scan across non-standard ports',
    hits: 76,
    lastSeen: '41m ago',
    severity: 'low',
  },
]

function getSeverityStyle(severity: BadHostAlert['severity']) {
  if (severity === 'high') {
    return {
      dot: '#DD2020',
      badgeText: '#DD2020',
      badgeBg: 'rgba(221, 32, 32, 0.12)',
      badgeBorder: 'rgba(221, 32, 32, 0.35)',
      label: 'High',
    }
  }
  if (severity === 'medium') {
    return {
      dot: '#E1A939',
      badgeText: '#E1A939',
      badgeBg: 'rgba(225, 169, 57, 0.12)',
      badgeBorder: 'rgba(225, 169, 57, 0.35)',
      label: 'Medium',
    }
  }
  return {
    dot: '#23B27B',
    badgeText: '#23B27B',
    badgeBg: 'rgba(35, 178, 123, 0.12)',
    badgeBorder: 'rgba(35, 178, 123, 0.35)',
    label: 'Low',
  }
}

function RecentBadHosts({
  data = DEFAULT_BAD_HOSTS,
  selectedHostId: controlledSelected,
  onSelectHost,
  severityFilter: externalSeverity,
  searchQuery = '',
  filters = [],
}: RecentBadHostsProps) {
  const [internalSelected, setInternalSelected] = useState<string | null>(null)
  const [localSeverityFilter, setLocalSeverityFilter] = useState<'all' | BadHostAlert['severity']>('all')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const activeId = controlledSelected !== undefined ? controlledSelected : internalSelected
  const activeSeverity = externalSeverity !== undefined ? externalSeverity : localSeverityFilter

  const filteredHosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    return data.filter((item) => {
      // Filter dari FilterBar (chip) DAN tombol severity lokal berlaku bersamaan
      const matchSeverity =
        (activeSeverity === 'all' || item.severity === activeSeverity) &&
        (localSeverityFilter === 'all' || item.severity === localSeverityFilter)

      const matchChips = filters.every((f) => {
        const v = f.value.trim().toLowerCase()
        switch (f.field) {
          case 'Country':
            return item.country.toLowerCase().includes(v) || item.code.toLowerCase() === v
          case 'Source IP':
            return item.ip.includes(v)
          case 'Service':
            return item.honeypot.toLowerCase().includes(v) || item.reason.toLowerCase().includes(v)
          default:
            return true // Severity sudah ditangani lewat activeSeverity
        }
      })

      const matchQuery =
        !q ||
        item.ip.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.honeypot.toLowerCase().includes(q) ||
        item.reason.toLowerCase().includes(q)

      return matchSeverity && matchChips && matchQuery
    })
  }, [data, activeSeverity, localSeverityFilter, searchQuery, filters])

  const handleSelect = (item: BadHostAlert) => {
    const next = activeId === item.id ? null : item.id
    if (controlledSelected === undefined) {
      setInternalSelected(next)
    }
    onSelectHost?.(next ? item : null)
  }

  const handleCopy = async (e: React.MouseEvent, item: BadHostAlert) => {
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(item.ip)
      setCopiedId(item.id)
      setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1500)
    } catch {
      // Abaikan jika akses clipboard ditolak
    }
  }

  return (
    <section className="rounded-2xl border border-card bg-[#241414] p-5 text-primary">
      {/* Header + Filter Severity */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldAlert size={18} className="text-[#DD2020]" />
          <h2 className="text-base font-semibold tracking-tight text-primary">
            Recent Bad Hosts Alert
          </h2>
        </div>

        <div className="flex items-center gap-1.5 rounded-lg border border-card bg-[#140A0A] p-1 text-xs">
          {(['all', 'high', 'medium', 'low'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setLocalSeverityFilter(level)}
              className={`rounded-md px-2.5 py-1 capitalize transition-colors cursor-pointer ${
                localSeverityFilter === level
                  ? 'bg-card font-medium text-primary'
                  : 'text-muted hover:text-primary'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar Alert */}
      <div className="space-y-2.5">
        {filteredHosts.map((item) => {
          const style = getSeverityStyle(item.severity)
          const isSelected = activeId === item.id
          const isCopied = copiedId === item.id

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => handleSelect(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  handleSelect(item)
                }
              }}
              className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center transition-colors cursor-pointer ${
                isSelected
                  ? 'border-accent/70 bg-[#140A0A]'
                  : 'border-card/70 bg-[#140A0A]/50 hover:border-card hover:bg-[#140A0A]/90'
              }`}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: style.dot }}
                  />
                  <span className="font-mono text-sm font-semibold text-primary">
                    {item.ip}
                  </span>
                  <span className="rounded border border-card bg-[#241414] px-1.5 py-0.5 text-[10px] font-medium text-accent">
                    {item.code}
                  </span>
                  <span className="rounded border border-card bg-[#241414] px-2 py-0.5 text-[11px] text-muted">
                    {item.honeypot}
                  </span>
                  <span
                    style={{
                      color: style.badgeText,
                      backgroundColor: style.badgeBg,
                      borderColor: style.badgeBorder,
                    }}
                    className="rounded border px-2 py-0.5 text-[10px] font-semibold"
                  >
                    {style.label}
                  </span>
                </div>

                <p className="text-xs text-muted truncate">{item.reason}</p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end shrink-0">
                <div className="text-left sm:text-right">
                  <p className="text-xs font-semibold text-accent">
                    {item.hits.toLocaleString()} hits
                  </p>
                  <p className="text-[11px] text-muted">{item.lastSeen}</p>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleCopy(e, item)}
                  title={isCopied ? 'Copied!' : 'Copy IP'}
                  aria-label={`Copy IP ${item.ip}`}
                  className="rounded-lg border border-card bg-[#241414] p-2 text-muted transition-colors hover:border-accent/50 hover:text-primary cursor-pointer"
                >
                  {isCopied ? (
                    <Check size={14} className="text-[#23B27B]" />
                  ) : (
                    <Copy size={14} />
                  )}
                </button>
              </div>
            </div>
          )
        })}

        {filteredHosts.length === 0 && (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-card bg-[#140A0A]/40 py-8 text-xs text-muted">
            <AlertTriangle size={15} className="text-[#E1A939]" />
            <span>No bad host alerts for severity "{localSeverityFilter}".</span>
          </div>
        )}
      </div>
    </section>
  )
}

export default RecentBadHosts