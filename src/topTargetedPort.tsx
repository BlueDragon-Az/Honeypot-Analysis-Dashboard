import { useMemo, useState } from 'react'

export type TargetedPortItem = {
  port: number
  protocol: 'TCP' | 'UDP'
  service: string
  attacks: number
  severity: 'high' | 'medium' | 'low'
}

type TopTargetedPortsProps = {
  data?: TargetedPortItem[]
  selectedPort?: number | null
  onSelectPort?: (item: TargetedPortItem | null) => void
}

const DEFAULT_TARGETED_PORTS: TargetedPortItem[] = [
  { port: 22, protocol: 'TCP', service: 'SSH (Cowrie)', attacks: 24850, severity: 'high' },
  { port: 23, protocol: 'TCP', service: 'Telnet', attacks: 14320, severity: 'high' },
  { port: 445, protocol: 'TCP', service: 'SMB (Dionaea)', attacks: 9640, severity: 'high' },
  { port: 3389, protocol: 'TCP', service: 'RDP', attacks: 6410, severity: 'medium' },
  { port: 80, protocol: 'TCP', service: 'HTTP', attacks: 4820, severity: 'medium' },
  { port: 8080, protocol: 'TCP', service: 'HTTP Proxy', attacks: 2790, severity: 'medium' },
  { port: 21, protocol: 'TCP', service: 'FTP', attacks: 1960, severity: 'low' },
  { port: 3306, protocol: 'TCP', service: 'MySQL', attacks: 1410, severity: 'low' },
  { port: 53, protocol: 'UDP', service: 'DNS', attacks: 920, severity: 'low' },
  { port: 6379, protocol: 'TCP', service: 'Redis', attacks: 640, severity: 'low' },
]

function getSeverityColor(severity: TargetedPortItem['severity']): string {
  if (severity === 'high') return '#DD2020'
  if (severity === 'medium') return '#E1A939'
  return '#23B27B'
}

function TopTargetedPorts({
  data = DEFAULT_TARGETED_PORTS,
  selectedPort: controlledSelected,
  onSelectPort,
}: TopTargetedPortsProps) {
  const [internalSelected, setInternalSelected] = useState<number | null>(null)

  const activePort = controlledSelected !== undefined ? controlledSelected : internalSelected
  const topPorts = useMemo(() => data.slice(0, 10), [data])

  const maxAttacks = useMemo(
    () => Math.max(...topPorts.map((d) => d.attacks), 1),
    [topPorts]
  )

  const totalAttacks = useMemo(
    () => topPorts.reduce((acc, item) => acc + item.attacks, 0) || 1,
    [topPorts]
  )

  const handleSelect = (item: TargetedPortItem) => {
    const next = activePort === item.port ? null : item.port
    if (controlledSelected === undefined) {
      setInternalSelected(next)
    }
    onSelectPort?.(next ? item : null)
  }

  return (
    <section className="rounded-2xl border border-[#382222] bg-[#241414] p-5 text-[#F0E6E6]">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight text-[#F0E6E6]">
          Top Targeted Ports
        </h2>
        <span className="rounded-md border border-[#382222] bg-[#140A0A] px-2 py-0.5 text-[11px] text-[#9C7C6B]">
          Port / Service
        </span>
      </div>

      <div className="space-y-2.5">
        {topPorts.map((item) => {
          const widthPercent = Math.max(8, (item.attacks / maxAttacks) * 100)
          const sharePercent = ((item.attacks / totalAttacks) * 100).toFixed(1)
          const color = getSeverityColor(item.severity)
          const isSelected = activePort === item.port

          return (
            <button
              key={`${item.port}-${item.protocol}`}
              type="button"
              onClick={() => handleSelect(item)}
              className={`w-full rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#E2B69E]/70 bg-[#140A0A]'
                  : 'border-transparent bg-[#140A0A]/40 hover:border-[#382222] hover:bg-[#140A0A]/80'
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="font-mono font-semibold text-[#F0E6E6]">
                    {item.port}
                  </span>
                  <span className="rounded bg-[#241414] border border-[#382222] px-1.5 py-0.2 font-mono text-[10px] text-[#9C7C6B]">
                    {item.protocol}
                  </span>
                  <span className="truncate text-[#E2B69E]">{item.service}</span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-[#9C7C6B]">{sharePercent}%</span>
                  <span className="font-semibold text-[#F0E6E6]">
                    {item.attacks.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-[#140A0A]">
                <div
                  style={{
                    width: `${widthPercent}%`,
                    backgroundColor: isSelected ? '#E2B69E' : '#C5922E',
                  }}
                  className="h-full rounded-full transition-all duration-200"
                />
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default TopTargetedPorts