import { useState } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import FilterBar from './components/FilterBar'

function App() {
  const [activeMenu, setActiveMenu] = useState('dashboard')

  return (
    <div className="h-screen flex flex-col bg-background text-primary">
      <Navbar breadcrumbs={['Dashboard', 'T-Pot']} />

      <div className="flex flex-1 min-h-0">
        <Sidebar active={activeMenu} onSelect={setActiveMenu} />

        {/* Konten halaman */}
        <main className="flex-1 overflow-y-auto p-6">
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
        </main>
      </div>
    </div>
  )
}

export default App
