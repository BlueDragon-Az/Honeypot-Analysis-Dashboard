import { useMemo, useState } from 'react'
import { Search, Terminal } from 'lucide-react'

export type AttackLogEntry = {
  id: string
  timestamp: string
  sourceIp: string
  country: string
  code: string
  honeypot: string
  port: number
  protocol: 'TCP' | 'UDP'
  event: string
  severity: 'high' | 'medium' | 'low'
  details?: string
}

type RecentAttackLogsProps = {
  logs?: AttackLogEntry[]
  onSelectLog?: (log: AttackLogEntry) => void
}

const DEFAULT_ATTACK_LOGS: AttackLogEntry[] = [
  {
    id: 'log-1',
    timestamp: '2026-12-08 06:04:19',
    sourceIp: '185.220.101.42',
    country: 'United States',
    code: 'US',
    honeypot: 'Cowrie',
    port: 22,
    protocol: 'TCP',
    event: 'SSH login attempt (root / 123456)',
    severity: 'high',
    details: 'cowrie.login.failed — client version SSH-2.0-libssh2_1.11.0',
  },
  {
    id: 'log-2',
    timestamp: '2026-12-08 06:02:47',
    sourceIp: '91.240.118.172',
    country: 'Russia',
    code: 'RU',
    honeypot: 'Dionaea',
    port: 445,
    protocol: 'TCP',
    event: 'SMB connection & negotiation probe',
    severity: 'high',
    details: 'dionaea.connection.tcp.accept — dialect SMB 2/3 negotiation',
  },
  {
    id: 'log-3',
    timestamp: '2026-12-08 05:59:12',
    sourceIp: '45.155.205.233',
    country: 'Turkey',
    code: 'TR',
    honeypot: 'Heralding',
    port: 23,
    protocol: 'TCP',
    event: 'Telnet authentication capture',
    severity: 'medium',
    details: 'heralding.auth.telnet — username: admin',
  },
  {
    id: 'log-4',
    timestamp: '2026-12-08 05:56:05',
    sourceIp: '113.161.88.19',
    country: 'Vietnam',
    code: 'VN',
    honeypot: 'Snare',
    port: 80,
    protocol: 'TCP',
    event: 'HTTP GET /wp-login.php probe',
    severity: 'medium',
    details: 'http.request — status: 404, scanner signature detected',
  },
  {
    id: 'log-5',
    timestamp: '2026-12-08 05:51:38',
    sourceIp: '177.71.209.114',
    country: 'Brazil',
    code: 'BR',
    honeypot: 'Honeytrap',
    port: 3389,
    protocol: 'TCP',
    event: 'RDP connection attempt',
    severity: 'low',
    details: 'honeytrap.tcp — connection reset after banner exchange',
  },
]

function getSeverityBadge(severity: AttackLogEntry['severity']) {
  if (severity === 'high') {
    return {
      color: '#DD2020',
      bg: 'rgba(221, 32, 32, 0.12)',
      border: 'rgba(221, 32, 32, 0.35)',
      label: 'High',
    }
  }
  if (severity === 'medium') {
    return {
      color: '#E1A939',
      bg: 'rgba(225, 169, 57, 0.12)',
      border: 'rgba(225, 169, 57, 0.35)',
      label: 'Medium',
    }
  }
  return {
    color: '#23B27B',
    bg: 'rgba(35, 178, 123, 0.12)',
    border: 'rgba(35, 178, 123, 0.35)',
    label: 'Low',
  }
}

function RecentAttackLogs({ logs = DEFAULT_ATTACK_LOGS, onSelectLog }: RecentAttackLogsProps) {
  const [query, setQuery] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return logs
    return logs.filter(
      (entry) =>
        entry.sourceIp.toLowerCase().includes(q) ||
        entry.country.toLowerCase().includes(q) ||
        entry.honeypot.toLowerCase().includes(q) ||
        entry.event.toLowerCase().includes(q) ||
        String(entry.port).includes(q)
    )
  }, [logs, query])

  const handleRowClick = (entry: AttackLogEntry) => {
    setExpandedId((prev) => (prev === entry.id ? null : entry.id))
    onSelectLog?.(entry)
  }

  return (
    <section className="rounded-2xl border border-card bg-[#241414] p-5 text-primary">
      {/* Header + Quick Search */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Terminal size={18} className="text-accent" />
          <h2 className="text-base font-semibold tracking-tight text-primary">
            Recent Attack Log
          </h2>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter IP, port, honeypot..."
            className="h-8 w-full rounded-lg border border-card bg-[#140A0A] pl-8 pr-3 text-xs text-primary placeholder:text-muted focus:border-accent/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Tabel Log */}
      <div className="overflow-x-auto rounded-xl border border-card">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-card bg-[#140A0A] text-[11px] uppercase tracking-wider text-muted">
              <th className="px-3.5 py-2.5 font-medium">Timestamp</th>
              <th className="px-3.5 py-2.5 font-medium">Source IP</th>
              <th className="px-3.5 py-2.5 font-medium">Origin</th>
              <th className="px-3.5 py-2.5 font-medium">Honeypot</th>
              <th className="px-3.5 py-2.5 font-medium">Port</th>
              <th className="px-3.5 py-2.5 font-medium">Event</th>
              <th className="px-3.5 py-2.5 font-medium">Severity</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-card/70">
            {filteredLogs.map((entry) => {
              const badge = getSeverityBadge(entry.severity)
              const isExpanded = expandedId === entry.id

              return (
                <>
                  <tr
                    key={entry.id}
                    onClick={() => handleRowClick(entry)}
                    className={`transition-colors cursor-pointer ${
                      isExpanded
                        ? 'bg-[#140A0A]'
                        : 'bg-[#241414] hover:bg-[#140A0A]/65'
                    }`}
                  >
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] text-muted">
                      {entry.timestamp}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono font-medium text-primary">
                      {entry.sourceIp}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-accent">
                      {entry.code} • {entry.country}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <span className="rounded border border-card bg-[#140A0A] px-2 py-0.5 text-[11px] text-primary">
                        {entry.honeypot}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-accent">
                      {entry.port}/{entry.protocol}
                    </td>
                    <td className="px-3.5 py-2.5 text-primary">{entry.event}</td>
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <span
                        style={{
                          color: badge.color,
                          backgroundColor: badge.bg,
                          borderColor: badge.border,
                        }}
                        className="inline-block rounded border px-2 py-0.5 text-[10px] font-semibold"
                      >
                        {badge.label}
                      </span>
                    </td>
                  </tr>

                  {isExpanded && entry.details && (
                    <tr key={`${entry.id}-detail`} className="bg-[#140A0A]">
                      <td
                        colSpan={7}
                        className="px-4 py-2.5 font-mono text-[11px] text-accent"
                      >
                        <span className="text-muted mr-2">Raw Detail:</span>
                        {entry.details}
                      </td>
                    </tr>
                  )}
                </>
              )
            })}

            {filteredLogs.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-xs text-muted"
                >
                  No matching attack logs found for "{query}".
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default RecentAttackLogs