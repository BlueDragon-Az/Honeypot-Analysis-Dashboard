import { useMemo, useState } from 'react'
import { Copy, Check } from 'lucide-react'

export type AttackerIpItem = {
  ip: string
  country: string
  code: string
  attacks: number
  severity: 'high' | 'medium' | 'low'
  tag?: string
}

type TopAttackerIpsProps = {
  data?: AttackerIpItem[]
  selectedIp?: string | null
  onSelectIp?: (item: AttackerIpItem | null) => void
}

const DEFAULT_ATTACKER_IPS: AttackerIpItem[] = [
  { ip: '185.220.101.42', country: 'United States', code: 'US', attacks: 4280, severity: 'high', tag: 'SSH Brute' },
  { ip: '91.240.118.172', country: 'Russia', code: 'RU', attacks: 3690, severity: 'high', tag: 'Scanner' },
  { ip: '45.155.205.233', country: 'Turkey', code: 'TR', attacks: 2840, severity: 'high', tag: 'Cowrie' },
  { ip: '113.161.88.19', country: 'Vietnam', code: 'VN', attacks: 2415, severity: 'medium', tag: 'Telnet' },
  { ip: '177.71.209.114', country: 'Brazil', code: 'BR', attacks: 1980, severity: 'medium', tag: 'HTTP Probe' },
  { ip: '194.26.135.88', country: 'Russia', code: 'RU', attacks: 1750, severity: 'medium', tag: 'RDP Scan' },
  { ip: '104.248.44.91', country: 'United States', code: 'US', attacks: 1510, severity: 'medium', tag: 'SMB Probe' },
  { ip: '212.192.241.65', country: 'Turkey', code: 'TR', attacks: 1290, severity: 'low', tag: 'Port Sweep' },
  { ip: '14.225.204.77', country: 'Vietnam', code: 'VN', attacks: 1045, severity: 'low', tag: 'DNS Query' },
  { ip: '189.126.112.14', country: 'Brazil', code: 'BR', attacks: 890, severity: 'low', tag: 'Web Crawl' },
]

function getSeverityColor(severity: AttackerIpItem['severity']): string {
  if (severity === 'high') return '#DD2020'
  if (severity === 'medium') return '#E1A939'
  return '#23B27B'
}

function TopAttackerIps({
  data = DEFAULT_ATTACKER_IPS,
  selectedIp: controlledSelected,
  onSelectIp,
}: TopAttackerIpsProps) {
  const [internalSelected, setInternalSelected] = useState<string | null>(null)
  const [copiedIp, setCopiedIp] = useState<string | null>(null)

  const activeIp = controlledSelected !== undefined ? controlledSelected : internalSelected
  const topTen = useMemo(() => data.slice(0, 10), [data])
  const maxAttacks = useMemo(() => Math.max(...topTen.map((d) => d.attacks), 1), [topTen])

  const handleSelect = (item: AttackerIpItem) => {
    const next = activeIp === item.ip ? null : item.ip
    if (controlledSelected === undefined) {
      setInternalSelected(next)
    }
    onSelectIp?.(next ? item : null)
  }

  const handleCopy = async (e: React.MouseEvent, ip: string) => {
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(ip)
      setCopiedIp(ip)
      setTimeout(() => setCopiedIp((prev) => (prev === ip ? null : prev)), 1500)
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  }

  return (
    <section className="rounded-2xl border border-card bg-[#241414] p-5 text-primary">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight text-primary">
          Top 10 Attacker IP
        </h2>
        <span className="rounded-md border border-card bg-[#140A0A] px-2 py-0.5 text-[11px] text-muted">
          Source IP
        </span>
      </div>

      <div className="space-y-2.5">
        {topTen.map((item, index) => {
          const widthPercent = Math.max(8, (item.attacks / maxAttacks) * 100)
          const color = getSeverityColor(item.severity)
          const isSelected = activeIp === item.ip
          const isCopied = copiedIp === item.ip

          return (
            <div
              key={item.ip}
              role="button"
              tabIndex={0}
              onClick={() => handleSelect(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  handleSelect(item)
                }
              }}
              className={`rounded-xl border p-2.5 transition-colors cursor-pointer ${
                isSelected
                  ? 'border-accent/70 bg-[#140A0A]'
                  : 'border-transparent bg-[#140A0A]/40 hover:border-card hover:bg-[#140A0A]/80'
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="w-4 text-right font-mono text-[11px] text-muted">
                    {index + 1}.
                  </span>
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="truncate font-mono font-medium text-primary">
                    {item.ip}
                  </span>
                  <span className="hidden sm:inline-block rounded bg-[#241414] border border-card px-1.5 py-0.2 text-[10px] text-muted">
                    {item.code}
                  </span>
                  {item.tag && (
                    <span className="hidden md:inline-block text-[11px] text-muted truncate">
                      • {item.tag}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-semibold text-accent">
                    {item.attacks.toLocaleString()}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => handleCopy(e, item.ip)}
                    title={isCopied ? 'Copied!' : 'Copy IP'}
                    aria-label={`Copy ${item.ip}`}
                    className="rounded p-1 text-muted transition-colors hover:bg-[#241414] hover:text-primary cursor-pointer"
                  >
                    {isCopied ? (
                      <Check size={13} className="text-[#23B27B]" />
                    ) : (
                      <Copy size={13} />
                    )}
                  </button>
                </div>
              </div>

              <div className="ml-6 h-1.5 overflow-hidden rounded-full bg-[#140A0A]">
                <div
                  style={{
                    width: `${widthPercent}%`,
                    backgroundColor: isSelected ? '#E2B69E' : '#C5922E',
                  }}
                  className="h-full rounded-full transition-all duration-200"
                />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default TopAttackerIps