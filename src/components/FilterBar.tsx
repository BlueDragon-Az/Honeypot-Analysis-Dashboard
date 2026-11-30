import { useState } from 'react'
import { CalendarDays, Funnel, RefreshCw, Search } from 'lucide-react'

type FilterBarProps = {
  onSearch?: (query: string) => void
  onTimeFilter?: () => void
  onAddFilter?: () => void
  onRefresh?: () => void
}

const outlineButton =
  'flex h-9 items-center gap-1.5 rounded-lg border border-primary/80 px-3 text-sm text-primary transition-colors hover:bg-white/5'

function FilterBar({ onSearch, onTimeFilter, onAddFilter, onRefresh }: FilterBarProps) {
  const [query, setQuery] = useState('')

  return (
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
      <div className="flex items-center gap-3 sm:ml-3">
        <button
          type="button"
          onClick={onTimeFilter}
          className="flex h-9 items-center gap-1.5 rounded-lg bg-muted px-3 text-sm text-primary transition-colors hover:bg-muted/80"
        >
          <CalendarDays size={16} strokeWidth={1.75} />
          Time Filter
        </button>
        <button type="button" onClick={onAddFilter} className={outlineButton}>
          <Funnel size={16} strokeWidth={1.75} />
          Add Filter
        </button>
        <button type="button" onClick={onRefresh} className={outlineButton}>
          <RefreshCw size={16} strokeWidth={1.75} />
          Refresh
        </button>
      </div>
    </div>
  )
}

export default FilterBar
