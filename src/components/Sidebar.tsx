import { useState } from 'react'
import {
  ChartLine,
  Compass,
  LayoutGrid,
  Menu,
  NotebookText,
  SquareTerminal,
  type LucideIcon,
} from 'lucide-react'

type MenuItem = {
  id: string
  label: string
  icon: LucideIcon
}

const menuItems: MenuItem[] = [
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'visualize', label: 'Visualize', icon: ChartLine },
  { id: 'log', label: 'Log', icon: NotebookText },
  { id: 'devtools', label: 'Developer Tools', icon: SquareTerminal },
]

type SidebarProps = {
  active: string
  onSelect: (id: string) => void
}

function Sidebar({ active, onSelect }: SidebarProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <aside
      className={`shrink-0 bg-sidebar border-r border-white/5 py-4 transition-[width] duration-300 ${
        expanded ? 'w-56' : 'w-16'
      }`}
    >
      {/* Tombol expand / collapse */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-label={expanded ? 'Tutup sidebar' : 'Buka sidebar'}
        aria-expanded={expanded}
        className="mx-3 mb-4 flex h-10 w-10 items-center justify-center rounded-lg text-accent hover:bg-white/5"
      >
        <Menu size={22} strokeWidth={1.5} />
      </button>

      {/* Menu */}
      <ul className="flex flex-col gap-1 px-3">
        {menuItems.map(({ id, label, icon: Icon }) => {
          const isActive = id === active
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onSelect(id)}
                title={expanded ? undefined : label}
                className={`flex h-10 w-full items-center gap-3 rounded-lg px-2.5 text-sm text-accent transition-colors ${
                  isActive ? 'bg-accent/15' : 'hover:bg-white/5'
                }`}
              >
                <Icon size={20} strokeWidth={1.5} className="shrink-0" />
                <span
                  className={`whitespace-nowrap overflow-hidden transition-opacity duration-200 ${
                    expanded ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {label}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}

export default Sidebar
