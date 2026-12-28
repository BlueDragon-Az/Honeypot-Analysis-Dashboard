import FilterBar from './components/FilterBar'
import RecentAttackLogs from './recentAttackLogs'
import AttackDetailPage from './AttackDetailPage'
import { DEFAULT_ATTACK_LOGS } from './attackLogData'

type AttackLogsPageProps = {
  attackId?: string
}

function AttackLogsPage({ attackId }: AttackLogsPageProps) {
  if (attackId !== undefined) {
    const attack = DEFAULT_ATTACK_LOGS.find((log) => log.id === attackId)

    if (!attack) {
      return (
        <section className="rounded-2xl border border-card bg-[#241414] p-6">
          <h1 className="text-xl font-semibold text-accent">Attack not found</h1>
          <p className="mt-2 text-sm text-muted">This attack ID does not exist in the current dataset.</p>
          <a href="#/logs" className="mt-4 inline-block text-sm text-accent underline">Back to Attack Logs</a>
        </section>
      )
    }

    return <AttackDetailPage attack={attack} />
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-accent">Attack Logs</h1>
        <p className="mt-1 text-sm text-muted">Select an attack to view its details and recorded event.</p>
      </div>
      <FilterBar />
      <RecentAttackLogs getLogHref={(log) => `#/logs/${log.id}`} />
    </div>
  )
}

export default AttackLogsPage
