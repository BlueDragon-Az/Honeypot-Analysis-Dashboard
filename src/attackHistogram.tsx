import { useMemo, useState } from 'react'
import { ChevronDown } from 'lucide-react'

export type GroupByOption = 'Hour' | '6 Hours' | 'Day'

export type HistogramPoint = {
  label: string
  attacks: number
  isHighlight?: boolean
}

type AttackHistogramProps = {
  data?: HistogramPoint[]
  groupBy?: GroupByOption
  onGroupByChange?: (groupBy: GroupByOption) => void
  onSelectBar?: (point: HistogramPoint) => void
}

const DEFAULT_HOURLY_DATA: HistogramPoint[] = [
  { label: '00:00', attacks: 42 },
  { label: '01:00', attacks: 68 },
  { label: '02:00', attacks: 95 },
  { label: '03:00', attacks: 56 },
  { label: '04:00', attacks: 82 },
  { label: '05:00', attacks: 74 },
  { label: '06:00', attacks: 108 },
  { label: '07:00', attacks: 92 },
  { label: '08:00', attacks: 118 },
  { label: '09:00', attacks: 102 },
  { label: '10:00', attacks: 124 },
  { label: '11:00', attacks: 132 },
  { label: '12:00', attacks: 128 },
  { label: '13:00', attacks: 116 },
  { label: '14:00', attacks: 122 },
  { label: '15:00', attacks: 136 },
  { label: '16:00', attacks: 112 },
  { label: '17:00', attacks: 138 },
  { label: '18:00', attacks: 197, isHighlight: true },
  { label: '19:00', attacks: 146 },
  { label: '20:00', attacks: 118 },
  { label: '21:00', attacks: 94 },
  { label: '22:00', attacks: 64 },
  { label: '23:00', attacks: 38 },
  { label: '00:00', attacks: 24 },
]

const Y_TICKS = [200, 150, 100, 50, 0]
const MAX_Y = 200

function getBarColor(attacks: number): string {
  if (attacks >= 150) return '#DD2020' // High
  if (attacks >= 100) return '#E1A939' // Medium
  return '#C5922E' // Low / warm amber
}

function AttackHistogram({
  data = DEFAULT_HOURLY_DATA,
  groupBy: controlledGroupBy,
  onGroupByChange,
  onSelectBar,
}: AttackHistogramProps) {
  const [internalGroupBy, setInternalGroupBy] = useState<GroupByOption>('Hour')
  const [isGroupOpen, setIsGroupOpen] = useState(false)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)

  const currentGroupBy = controlledGroupBy ?? internalGroupBy

  const displayData = useMemo(() => {
    if (currentGroupBy === 'Hour') return data
    if (currentGroupBy === '6 Hours') {
      return data.filter((_, idx) => idx % 3 === 0)
    }
    return data.filter((_, idx) => idx % 4 === 0)
  }, [data, currentGroupBy])

  const activePoint = useMemo(() => {
    if (hoveredIndex !== null) return displayData[hoveredIndex] ?? null
    if (selectedIndex !== null) return displayData[selectedIndex] ?? null
    return displayData.find((d) => d.isHighlight) ?? null
  }, [hoveredIndex, selectedIndex, displayData])

  const handleGroupSelect = (option: GroupByOption) => {
    if (controlledGroupBy === undefined) {
      setInternalGroupBy(option)
    }
    onGroupByChange?.(option)
    setIsGroupOpen(false)
  }

  return (
    <section className="rounded-2xl border border-card bg-[#241414] p-5 text-primary">
        {/* Header: Judul + Legenda + Group by */}
        <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-base font-semibold tracking-tight text-primary">
                Attack Activity Histogram
            </h2>

            <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
                {/* Legend */}
                <div className="flex items-center gap-3.5">
                    <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#23B27B]" />
                        <span>
                            Low (&lt;100)
                        </span>
                    </span>

                    <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#E1A939]" />
                        <span>
                            Medium (100–150)
                        </span>
                    </span>

                    <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#DD2020]" />
                        <span>
                            High (&gt;150)
                        </span>
                    </span>
                </div>

                {/* Group by dropdown */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setIsGroupOpen((prev) => !prev)}
                        className="inline-flex h-7 items-center gap-1.5 rounded-md border border-card bg-[#140A0A]/70 px-2.5 text-xs text-accent transition-colors hover:border-muted/60 cursor-pointer"
                    >
                        <span>Group by:</span>
                        <span className="font-medium text-primary">{currentGroupBy}</span>
                        <ChevronDown size={13} className="text-muted" />
                    </button>

                    {isGroupOpen && (
                    <div className="absolute right-0 z-20 mt-1.5 w-32 rounded-lg border border-card bg-[#140A0A] p-1 shadow-lg">
                        {(['Hour', '6 Hours', 'Day'] as GroupByOption[]).map((option) => (
                        <button
                            key={option}
                            type="button"
                            onClick={() => handleGroupSelect(option)}
                            className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                            currentGroupBy === option
                                ? 'bg-card font-medium text-primary'
                                : 'text-muted hover:bg-[#241414] hover:text-primary'
                            }`}
                        >
                            <span>{option}</span>
                        </button>
                        ))}
                    </div>
                    )}
                </div>
            </div>
        </div>
        
        {/* Area Chart */}
        <div className="relative mt-5">
            {/* Badge / Tooltip info aktif */}
            {activePoint && (
                <div className="mb-2 flex justify-center">
                    <div className="inline-flex items-center gap-1.5 rounded-md border border-card bg-[#140A0A] px-2.5 py-1 text-xs shadow">
                        <span className="font-medium text-accent">{activePoint.label}</span>
                        
                        <span className="text-muted">
                            •
                        </span>

                        <span className="font-semibold text-[#DD2020]">
                            {activePoint.attacks} Attacks
                        </span>
                    </div>
                </div>
            )}
            
            <div className="flex gap-3">
                {/* Y-Axis Labels */}
                <div className="flex h-44 flex-col justify-between text-right text-[11px] text-muted select-none">
                    {Y_TICKS.map((tick) => (
                        <span key={tick} className="leading-none">
                            {tick}
                        </span>
                    ))}
                </div>
                
                {/* Plot Area */}
                <div className="relative flex-1">
                    
                    {/* Horizontal Dashed Grid Lines */}
                    <div className="pointer-events-none absolute inset-x-0 top-0 flex h-44 flex-col justify-between">
                        {Y_TICKS.map((tick) => (
                            <div
                                key={tick}
                                className="w-full border-b border-dashed border-card/80"
                            />
                        ))}
                    </div>
                    
                    {/* Bars */}
                    <div className="relative z-10 flex h-44 items-end gap-1.5 sm:gap-2 px-1">
                        {displayData.map((point, idx) => {
                            const heightPercent = Math.min(100, Math.max(6, (point.attacks / MAX_Y) * 100))
                            const isFocused =
                            hoveredIndex === idx ||
                            selectedIndex === idx ||
                            (hoveredIndex === null && selectedIndex === null && point.isHighlight)
                            
                            return (
                            <button
                                key={`${point.label}-${idx}`}
                                type="button"
                                onMouseEnter={() => setHoveredIndex(idx)}
                                onMouseLeave={() => setHoveredIndex(null)}
                                onClick={() => {
                                    setSelectedIndex(idx)
                                    onSelectBar?.(point)
                                }}
                                aria-label={`${point.label}: ${point.attacks} attacks`}
                                className="group relative flex h-full flex-1 items-end justify-center cursor-pointer focus:outline-none"
                            >
                                <div
                                style={{
                                    height: `${heightPercent}%`,
                                    backgroundColor: getBarColor(point.attacks),
                                }}
                                className={`w-full max-w-4 rounded-t-xs transition-all duration-150 ${
                                    isFocused
                                    ? 'brightness-110 ring-1 ring-[#E2B69E]/70'
                                    : 'opacity-90 group-hover:opacity-100'
                                }`}
                            />
                            </button>)
                        })}
                    </div>
                    
                    {/* X-Axis Labels */}
                    <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-muted select-none">
                        {displayData
                        .filter((_, idx) => idx % 4 === 0 || idx === displayData.length - 1)
                        .map((point, idx) => (
                        <span key={`${point.label}-x-${idx}`}>{point.label}</span>
                    ))}
                    </div>
                </div>
            </div>
        </div>
    </section>
  )
}

export default AttackHistogram