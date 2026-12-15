import { Fragment, useMemo, useState } from 'react'
import { Search, Terminal } from 'lucide-react'

import { DEFAULT_ATTACK_LOGS, formatAttackTimestamp, getSeverityBadge, type AttackLogEntry } from './attackLogData'

export type { AttackLogEntry } from './attackLogData'

type RecentAttackLogsProps = {
  logs?: AttackLogEntry[]
  onSelectLog?: (log: AttackLogEntry) => void
  getLogHref?: (log: AttackLogEntry) => string
}

function RecentAttackLogs({ logs = DEFAULT_ATTACK_LOGS, onSelectLog, getLogHref }: RecentAttackLogsProps) {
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
    if (getLogHref) {
      window.location.assign(getLogHref(entry))
      return
    }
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
                <Fragment key={entry.id}>
                  <tr
                    onClick={() => handleRowClick(entry)}
                    className={`transition-colors cursor-pointer ${
                      isExpanded
                        ? 'bg-[#140A0A]'
                        : 'bg-[#241414] hover:bg-[#140A0A]/65'
                    }`}
                  >
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] text-muted">
                      {formatAttackTimestamp(entry)}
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
                    <td className="px-3.5 py-2.5 text-primary">
                      {getLogHref ? (
                        <a
                          href={getLogHref(entry)}
                          onClick={(e) => e.stopPropagation()}
                          className="text-accent underline-offset-4 hover:underline focus-visible:underline"
                        >
                          {entry.event} <span aria-hidden="true">→</span>
                        </a>
                      ) : entry.event}
                    </td>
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
                </Fragment>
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