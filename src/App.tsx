import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import FilterBar, { type ActiveFilter } from './components/FilterBar'
import AttackHistogram from './attackHistogram'
import AttackOriginMap from './attackOriginMap'
import TopAttackerIps from './topAttackerIP'
import TopTargetedPorts from './topTargetedPort'
import RecentBadHosts from './recentBadHosts'
import RecentAttackLogs from './recentAttackLogs'
import AttackLogsPage from './AttackLogsPage'
import DeveloperTools from './DeveloperTools'

function App() {
  const [activeMenu, setActiveMenu] = useState('dashboard')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([])
  const [hash, setHash] = useState(window.location.hash)

  // Route berbasis hash: #/logs (daftar) dan #/logs/<attackId> (detail)
  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const logsMatch = hash.match(/^#\/logs(?:\/(.+))?$/)
  const attackId = logsMatch?.[1] ? decodeURIComponent(logsMatch[1]) : undefined
  const currentMenu = logsMatch ? 'log' : activeMenu

  const handleSelectMenu = (menu: string) => {
    setActiveMenu(menu)
    if (menu === 'log') {
      window.location.hash = '#/logs'
    } else if (window.location.hash) {
      history.pushState(null, '', window.location.pathname + window.location.search)
      setHash('')
    }
  }

  // Severity diambil dari chip filter "Severity: High/Medium/Low"
  const severityValue = activeFilters.find((f) => f.field === 'Severity')?.value.toLowerCase()
  const severityFilter: 'all' | 'high' | 'medium' | 'low' =
    severityValue === 'high' || severityValue === 'medium' || severityValue === 'low'
      ? severityValue
      : 'all'

  return (
    <div className="h-screen flex flex-col bg-background text-primary">
      <Navbar 
        breadcrumbs={['Dashboard', 'T-Pot']} 
        onLogoClick={() => handleSelectMenu('dashboard')}
      />

      <div className="flex flex-1 min-h-0">
        <Sidebar active={currentMenu} onSelect={handleSelectMenu} />

        {/* Konten halaman */}
        <main className="flex-1 overflow-y-auto p-6 space-y-5">
          {currentMenu === 'dashboard' && (
            <>
              <FilterBar />

              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <div className="bg-card rounded-2xl p-5">
                  <p className="text-sm">Total Attacks</p>
                  <p className="mt-2 text-4xl font-semibold text-accent">67,676</p>
                </div>
                <div className="bg-card rounded-2xl p-5">
                  <p className="text-sm">Unique Source IP</p>
                  <p className="mt-2 text-4xl font-semibold text-accent">4,218</p>
                </div>
                <div className="bg-card rounded-2xl p-5">
                  <p className="text-sm">Bad Host Alerts</p>
                  <p className="mt-2 text-4xl font-semibold text-accent">312</p>
                </div>
                <div className="bg-card rounded-2xl p-5">
                  <p className="text-sm">Top Targeted Service</p>
                  <p className="mt-2 text-2xl font-semibold text-accent">SSH - Cowrie</p>
                </div>
              </div>

              <AttackHistogram
                onGroupByChange={(group) => console.log('Group by:', group)}
                onSelectBar={(point) => console.log('Selected bar:', point)}
              />

              <AttackOriginMap
                onSelectCountry={(country) => console.log('Selected country:', country)}
              />

              <div className="grid gap-5 lg:grid-cols-2">
                <TopAttackerIps onSelectIp={(item) => console.log('Selected IP:', item)} />
                <TopTargetedPorts onSelectPort={(item) => console.log('Selected Port:', item)} />
              </div>

              <RecentBadHosts />

              <RecentAttackLogs getLogHref={(log) => `#/logs/${log.id}`} />
            </>
          )}

          {currentMenu === 'discover' && (
            <div className='space-y-5'>
              <FilterBar
                onSearch={setSearchQuery}
                onFiltersChange={setActiveFilters}
              />

              <div className='grid gap-5 lg:grid-cols-2'>
                <TopAttackerIps
                  onSelectIp={(item) => console.log('Selected IP:', item)}
                />
                <RecentBadHosts
                  severityFilter={severityFilter}
                  searchQuery={searchQuery}
                  filters={activeFilters}
                />
              </div>
            </div>
          )}

          {currentMenu === 'visualize' && (
            <div className='space-y-5'>
              <AttackHistogram
                onGroupByChange={(group) => console.log('Group by:', group)}
                onSelectBar={(point) => console.log('Selected bar:', point)}
              />

              <AttackOriginMap
                onSelectCountry={(country) => console.log('Selected country:', country)}
              />
            </div>
          )}

          {currentMenu === 'log' && <AttackLogsPage attackId={attackId} />}

          {currentMenu === 'devtools' && (
            <div className='space-y-5'>
              <DeveloperTools />
            </div>
          )}

        </main>
      </div>
    </div>
  )
}

export default App
