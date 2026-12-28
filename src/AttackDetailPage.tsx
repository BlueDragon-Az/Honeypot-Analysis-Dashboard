import { ArrowLeft, Clock, Globe, Server, ShieldAlert, Terminal } from 'lucide-react'
import { formatAttackTimestamp, getSeverityBadge, type AttackLogEntry } from './attackLogData'

type AttackDetailPageProps = {
  attack: AttackLogEntry
}

function AttackDetailPage({ attack }: AttackDetailPageProps) {
  const badge = getSeverityBadge(attack.severity)
  const services: Record<number, string> = {
    22: 'SSH',
    23: 'Telnet',
    80: 'HTTP',
    445: 'SMB',
    3389: 'RDP',
  }
  const service = services[attack.port] ?? 'Unknown'
  const information = [
    ['Attack ID', attack.id],
    ['Timestamp', formatAttackTimestamp(attack)],
    ['Source IP', attack.sourceIp],
    ['Origin', `${attack.country} (${attack.code})`],
    ['Honeypot', attack.honeypot],
    ['Port / Protocol', `${attack.port}/${attack.protocol}`],
  ]

  return (
    <div className="space-y-5">
      <a href="#/logs" className="inline-flex items-center gap-2 text-sm text-accent hover:underline">
        <ArrowLeft size={16} /> Back to Attack Logs
      </a>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted">Attack Details / {attack.id}</p>
          <h1 className="mt-2 text-2xl font-semibold text-primary">{attack.event}</h1>
          <p className="mt-2 text-sm text-muted">Recorded at {formatAttackTimestamp(attack)}</p>
        </div>
        <span
          style={{ color: badge.color, backgroundColor: badge.bg, borderColor: badge.border }}
          className="rounded-lg border px-3 py-1.5 text-xs font-semibold"
        >
          {badge.label} Severity
        </span>
      </header>

      <p className="rounded-xl border border-card bg-[#241414] px-4 py-3 text-xs text-accent">
        Demo dataset — the displayed event is sample data, not a verified live incident.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl bg-card p-4">
          <p className="flex items-center gap-2 text-xs text-accent"><Globe size={16} /> Source IP</p>
          <p className="mt-3 break-all font-mono text-lg font-semibold">{attack.sourceIp}</p>
        </div>
        <div className="rounded-2xl bg-card p-4">
          <p className="flex items-center gap-2 text-xs text-accent"><Server size={16} /> Target Honeypot</p>
          <p className="mt-3 text-lg font-semibold">{attack.honeypot}</p>
        </div>
        <div className="rounded-2xl bg-card p-4">
          <p className="flex items-center gap-2 text-xs text-accent"><Terminal size={16} /> Target Service</p>
          <p className="mt-3 text-lg font-semibold">{service} · {attack.port}/{attack.protocol}</p>
        </div>
        <div className="rounded-2xl bg-card p-4">
          <p className="flex items-center gap-2 text-xs text-accent"><ShieldAlert size={16} /> Compromise Status</p>
          <p className="mt-3 text-lg font-semibold">Not confirmed</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-card bg-[#241414] p-5">
          <h2 className="mb-4 flex items-center gap-2 font-semibold text-accent">
            <Terminal size={18} /> Attack Information
          </h2>
          <dl className="divide-y divide-card">
            {information.map(([label, value]) => (
              <div key={label} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <dt className="text-muted">{label}</dt>
                <dd className="break-all text-primary">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-2xl border border-card bg-[#241414] p-5">
          <h2 className="mb-4 flex items-center gap-2 font-semibold text-accent">
            <Clock size={18} /> Attack Chronology
          </h2>
          <div className="ml-2 border-l border-card pl-5">
            <div className="relative pb-5">
              <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent" />
              <p className="font-mono text-xs text-muted">{formatAttackTimestamp(attack)}</p>
              <h3 className="mt-2 text-sm font-semibold">Event recorded</h3>
              <p className="mt-1 text-sm text-accent">{attack.event}</p>
              <p className="mt-2 break-words text-xs text-primary">{attack.details ?? 'No additional event detail available.'}</p>
            </div>
            <div className="relative">
              <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border border-muted bg-[#241414]" />
              <h3 className="text-sm font-semibold">Further activity unknown</h3>
              <p className="mt-1 text-xs text-muted">Only one timestamped event is available. Additional events are needed to reconstruct a full timeline.</p>
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-card bg-[#241414] p-5">
        <h2 className="mb-4 flex items-center gap-2 font-semibold text-accent">
          <Server size={18} /> Impacted System
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['Observed Target', `${attack.honeypot} honeypot`],
            ['Target Service', `${service} (${attack.port}/${attack.protocol})`],
            ['Destination IP / Hostname', 'Not available'],
            ['Production System Impact', 'Unknown'],
            ['Data Loss / Unauthorized Access', 'Not confirmed'],
            ['Recorded Event', attack.event],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-card bg-background p-3">
              <p className="text-xs text-muted">{label}</p>
              <p className="mt-2 break-words text-sm font-medium">{value}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted">A targeted honeypot does not by itself establish a compromised system.</p>
      </section>

      <section className="rounded-2xl border border-card bg-[#241414] p-5">
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-accent"><Terminal size={18} /> Raw Log</h2>
        <pre className="overflow-x-auto rounded-xl border border-card bg-background p-4 text-xs leading-relaxed text-accent">{JSON.stringify(attack, null, 2)}</pre>
        <p className="mt-3 text-xs text-muted">JSON representation of the available sample record.</p>
      </section>
    </div>
  )
}

export default AttackDetailPage
