import React, { useState, useEffect, useRef } from 'react'
import { CalendarDays, Funnel, RefreshCw, Search, Check, X } from 'lucide-react'

export type TimeRange = '1h' | '24h' | '7d' | '30d'
export type ActiveFilter = { id: string; field: string; value: string }

type FilterBarProps = {
  onSearch?: (query: string) => void
  onTimeFilterChange?: (range: TimeRange) => void
  onAddFilter?: (filter: {field: string; value: string}) => void
  onFiltersChange?: (filters: ActiveFilter[]) => void
  onRefresh?: () => Promise<void> | void
}

const TIME_OPTIONS: { label: string; value: TimeRange }[] = [
  { label: 'Last 1 Hour', value: '1h'},
  { label: 'Last 24 Hour', value: '24h'},
  { label: 'Last 7 Days', value: '7d'},
  { label: 'Last 30 Days', value: '30d'},
]

const outlineButton = 'flex h-9 items-center gap-1.5 rounded-lg border border-primary/80 px-3 text-sm text-primary transition-colors hover:bg-white/5'

function FilterBar({ onSearch, onTimeFilterChange, onAddFilter, onFiltersChange, onRefresh }: FilterBarProps) {
  const [query, setQuery] = useState('')
  const [timeRange, setTimeRange] = useState<TimeRange>('24h')
  const [isTimeOpen, setIsTimeOpen] = useState(false)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Daftar filter yang sedang aktif
  const [filters, setFilters] = useState<ActiveFilter[]>([])

  //state form add filter
  const [field, setField] = useState('Country')
  const [value, setValue] = useState('')

  const actionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (actionRef.current && !actionRef.current.contains(e.target as Node)) {
        setIsTimeOpen(false)
        setIsAddOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const activeTimeLabel = TIME_OPTIONS.find((opt) => opt.value === timeRange)?.label ?? 'Time Filter'

  const handleSelectTime = (range: TimeRange) => {
    setTimeRange(range)
    setIsTimeOpen(false)
    onTimeFilterChange?.(range)
  }

  const handleSubmitFilter = (e: React.FormEvent) => {
    e.preventDefault()
    if (!value.trim()) return

    const newFilter = { 
      id: `${Date.now()}`, 
      field, 
      value: value.trim() 
    }

    const nextFilters = [...filters, newFilter]
    setFilters(nextFilters)
    onFiltersChange?.(nextFilters)
    onAddFilter?.({ field, value: value.trim() })
    setValue('')
    setIsAddOpen(false)
  }

  const handleRefreshClick = async () => {
    if (isRefreshing) return
    setIsRefreshing(true)

    try {
      await onRefresh?.()
    } finally {
      setTimeout(() => setIsRefreshing(false), 500)
    }
  }

  return (
    <div className='flex flex-col gap-2.5'>
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <label className="flex h-9 min-w-60 flex-1 items-center gap-2 rounded-lg border border-muted px-3 focus-within:border-accent">
          <Search size={16} className="shrink-0 text-primary/70" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              onSearch?.(e.target.value)
            }}
            placeholder="Search ...."
            className="w-full bg-transparent text-sm text-primary placeholder:text-primary/50 outline-none"
          />
        </label>

        {/* Tombol aksi */}
        <div ref={actionRef} className="flex items-center gap-3 sm:ml-3">

          {/* Time Filter */}
          <div className='relative'>
            <button
              type="button"
              onClick={() => {
                setIsTimeOpen((prev) => !prev)
                setIsAddOpen(false)
              }}
              //className="flex h-9 items-center gap-1.5 rounded-lg bg-muted px-3 text-sm text-primary transition-colors hover:bg-muted/80"
              className={`flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm transition-colors cursor-pointer ${
                isTimeOpen
                  ? 'bg-accent text-background font-medium'
                  : 'bg-muted text-primary hover:bg-muted/80'
              }`}
            >
              <CalendarDays size={16} strokeWidth={1.75} />
              <span>{activeTimeLabel}</span>
            </button>

            {isTimeOpen && (
              <div className='absolute right-0 z-30 mt-2 w-44 rounded-lg border border-muted bg-[#1e120e] p-1 shadow-lg'>
                {TIME_OPTIONS.map((opt) => {
                  const active = opt.value === timeRange
                  return (
                    <button 
                      key={opt.value}
                      type='button'
                      onClick={() => handleSelectTime(opt.value)}
                      className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-accent/20 text-accent font-medium'
                          : 'text-primary/80 hover:bg-white/5'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && <Check size={14} />}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Add Filter */}
          <div className='relative'>
            <button 
              type="button" 
              onClick={() => {
                setIsAddOpen((prev) => !prev)
                setIsTimeOpen(false)
              }} 
              className={`${outlineButton} ${
                isAddOpen ? 'border-accent bg-accent/15 text-accent' : ''
              }`}
            >
              <Funnel size={16} strokeWidth={1.75} />
              <span>Add Filter</span>
            </button>

            {isAddOpen && (
              <form
                onSubmit={handleSubmitFilter}
                className='absolute right-0 z-30 mt-2 w-64 rounded-lg border border-muted bg-[#1e120e] p-3 shadow-lg space-y-2.5'
              >
                <div className="text-xs font-medium text-primary">Add Filter</div>
                <select
                  value={field}
                  onChange={(e) => setField(e.target.value)}
                  className="h-8 w-full rounded-md border border-muted bg-background px-2 text-xs text-primary outline-none focus:border-accent"
                >
                  <option value="Severity">Severity</option>
                  <option value="Country">Country</option>
                  <option value="Service">Service / Port</option>
                  <option value="Source IP">Source IP</option>
                </select>

                <input
                  type="text"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="Value (e.g. High, Russia)"
                  className="h-8 w-full rounded-md border border-muted bg-transparent px-2.5 text-xs text-primary placeholder:text-primary/40 outline-none focus:border-accent"
                />

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="rounded-md px-2.5 py-1 text-xs text-primary/70 hover:bg-white/5 cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-background hover:opacity-90 cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Refresh */}
          <button 
            type="button" 
            onClick={handleRefreshClick}
            disabled={isRefreshing} 
            className={`${outlineButton} ${
              isRefreshing ? 'border-accent text-accent opacity-80' : ''
            }`}
          >
            <RefreshCw 
              size={16} 
              strokeWidth={1.75}
              className={isRefreshing ? 'animate-spin' : ''}
            />
              <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Notif / chip filter aktif */}
      {(filters.length > 0 || query.trim().length > 0) && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-primary/80">
          <span className="text-primary/55">Active filters:</span>

          {query.trim() && (
            <span className="inline-flex items-center gap-1 rounded-md border border-muted bg-muted/40 px-2 py-1">
              Search: <strong>{query.trim()}</strong>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  onSearch?.('')
                }}
                className="text-primary/60 hover:text-primary cursor-pointer"
              >
                <X size={12} />
              </button>
            </span>
          )}

          {filters.map((f) => (
            <span
              key={f.id}
              className="inline-flex items-center gap-1 rounded-md border border-accent/40 bg-accent/10 px-2 py-1"
            >
              {f.field}: <strong>{f.value}</strong>
              <button
                type="button"
                onClick={() => {
                  const nextFilters = filters.filter((item) => item.id !== f.id)
                  setFilters(nextFilters)
                  onFiltersChange?.(nextFilters)
                }}
                className="text-primary/60 hover:text-accent cursor-pointer"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export default FilterBar
