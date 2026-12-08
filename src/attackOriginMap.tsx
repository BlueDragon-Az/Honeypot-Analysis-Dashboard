import { useMemo, useState } from 'react'
import WorldMap, { type WorldMapPoint } from './components/WorldMap'

export type CountryAttack = WorldMapPoint

type AttackOriginMapProps = {
  data?: CountryAttack[]
  selectedCountry?: string | null
  onSelectCountry?: (item: CountryAttack | null) => void
}

const DEFAULT_COUNTRY_DATA: CountryAttack[] = [
  { id: '840', code: 'US', country: 'United States', attacks: 1540, severity: 'high' },
  { id: '643', code: 'RU', country: 'Russia', attacks: 1120, severity: 'medium' },
  { id: '792', code: 'TR', country: 'Turkey', attacks: 640, severity: 'high' },
  { id: '704', code: 'VN', country: 'Vietnam', attacks: 610, severity: 'medium' },
  { id: '076', code: 'BR', country: 'Brazil', attacks: 260, severity: 'low' },
]

function getSeverityColor(severity: CountryAttack['severity']): string {
  if (severity === 'high') return '#DD2020'
  if (severity === 'medium') return '#E1A939'
  return '#23B27B'
}

function AttackOriginMap({
  data = DEFAULT_COUNTRY_DATA,
  selectedCountry: controlledSelected,
  onSelectCountry,
}: AttackOriginMapProps) {
  const [internalSelected, setInternalSelected] = useState<string | null>(null)
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null)

  const activeCountryName = controlledSelected !== undefined ? controlledSelected : internalSelected
  const highlightedName = hoveredCountry ?? activeCountryName

  const maxAttacks = useMemo(() => {
    return Math.max(...data.map((d) => d.attacks), 1)
  }, [data])

  const activeDetail = useMemo(() => {
    return data.find((d) => d.country === highlightedName) ?? null
  }, [data, highlightedName])

  const handleToggleCountry = (item: CountryAttack) => {
    const next = activeCountryName === item.country ? null : item.country
    if (controlledSelected === undefined) {
      setInternalSelected(next)
    }
    onSelectCountry?.(next ? item : null)
  }

  return (
    <section className="rounded-2xl border border-card bg-[#241414] p-5 text-primary">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight text-primary">
          Attack Origin by Country
        </h2>

        {activeDetail && (
          <div className="inline-flex items-center gap-2 rounded-md border border-card bg-[#140A0A] px-2.5 py-1 text-xs">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: getSeverityColor(activeDetail.severity) }}
            />
            <span className="font-medium text-accent">{activeDetail.country}</span>
            <span className="text-muted">•</span>
            <span className="font-semibold text-primary">
              {activeDetail.attacks.toLocaleString()} attacks
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-12 items-center">
        {/* Kiri: Peta Dunia Realistis */}
        <div className="lg:col-span-7">
          <WorldMap
            points={data}
            highlightedCountry={highlightedName}
            selectedCountry={activeCountryName}
            onHoverCountry={setHoveredCountry}
            onSelectCountry={handleToggleCountry}
            onResetZoom={() => {
              if (controlledSelected === undefined) setInternalSelected(null)
              onSelectCountry?.(null)
            }}
          />
        </div>

        {/* Kanan: Daftar Negara */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {data.map((item) => {
            const widthPercent = Math.max(8, (item.attacks / maxAttacks) * 100)
            const color = getSeverityColor(item.severity)
            const isHighlighted = highlightedName === item.country

            return (
              <button
                key={item.code}
                type="button"
                onMouseEnter={() => setHoveredCountry(item.country)}
                onMouseLeave={() => setHoveredCountry(null)}
                onClick={() => handleToggleCountry(item)}
                className={`w-full rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                  isHighlighted
                    ? 'border-accent/60 bg-[#140A0A]'
                    : 'border-transparent hover:border-card hover:bg-[#140A0A]/50'
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 font-medium text-primary">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span>{item.country}</span>
                  </span>
                  <span className="font-semibold text-accent">
                    {item.attacks.toLocaleString()}
                  </span>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#140A0A]">
                  <div
                    style={{
                      width: `${widthPercent}%`,
                      backgroundColor: isHighlighted ? '#E2B69E' : '#C5922E',
                    }}
                    className="h-full rounded-full transition-all duration-200"
                  />
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default AttackOriginMap