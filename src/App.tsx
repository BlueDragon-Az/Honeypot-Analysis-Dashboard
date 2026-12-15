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

function App() {
  const [route, setRoute] = useState(() => window.location.hash)

  useEffect(() => {
    const handleHashChange = () => setRoute(window.location.hash)
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const [, page, attackId] = route.split('/')
  const activeMenu = page === 'logs' ? 'log' :
    ['dashboard', 'discover', 'visualize', 'devtools'].includes(page) ? page : 'dashboard'

  const setActiveMenu = (menu: string) => {
    window.location.hash = menu === 'log' ? '/logs' : `/${menu}`
  }
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([])

  // Severity diambil dari chip filter "Severity: High/Medium/Low"
  const severityValue = activeFilters.find((f) => f.field === 'Severity')?.value.toLowerCase()
  const severityFilter: 'all' | 'high' | 'medium' | 'low' =
    severityValue === 'high' || severityValue === 'medium' || severityValue === 'low'
      ? severityValue
      : 'all'

  return (
    <div className="h-screen flex flex-col bg-background text-primary">
      <Navbar 
        breadcrumbs={activeMenu === 'log'
          ? (attackId ? ['Log', 'Attack Details'] : ['Log', 'Attack Logs'])
          : ['Dashboard', 'T-Pot']} 
        onLogoClick={() => setActiveMenu('dashboard')}
      />

      <div className="flex flex-1 min-h-0">
        <Sidebar active={activeMenu} onSelect={setActiveMenu} />

        {/* Konten halaman */}
        <main key={route} className="flex-1 min-w-0 overflow-y-auto p-6 space-y-5">
          {activeMenu === 'dashboard' && (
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

          {activeMenu === 'discover' && (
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

          {activeMenu === 'visualize' && (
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

          {activeMenu === 'log' && (
            <AttackLogsPage attackId={attackId} />
          )}

          {activeMenu === 'devtools' && (
            <div className='rounded-2xl border border-card bg-[#241414] p-5 text-xs text-accent'>
              Developer Tools — inspect raw event JSON, test filters, atau switch mock dataset.
            </div>
          )}

        </main>
      </div>
    </div>
  )
}

export default App
