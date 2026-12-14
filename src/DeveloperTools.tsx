import { useMemo, useState } from 'react'

type Severity = 'high' | 'medium' | 'low'

type HoneypotEvent = {
  id: string
  timestamp: string
  sourceIp: string
  country: string
  honeypot: string
  port: number
  protocol: string
  event: string
  severity: Severity
}

const defaultEvents: HoneypotEvent[] = [
  {
    id: 'evt-001',
    timestamp: '2026-12-08T10:15:30Z',
    sourceIp: '185.220.101.42',
    country: 'Germany',
    honeypot: 'Cowrie',
    port: 22,
    protocol: 'TCP',
    event: 'Repeated SSH root brute-force & credential stuffing',
    severity: 'high',
  },
  {
    id: 'evt-002',
    timestamp: '2026-12-08T10:20:15Z',
    sourceIp: '91.240.118.172',
    country: 'Russia',
    honeypot: 'Dionaea',
    port: 445,
    protocol: 'TCP',
    event: 'SMB port 445 exploit probe & payload drop attempt',
    severity: 'high',
  },
  {
    id: 'evt-003',
    timestamp: '2026-12-08T10:25:45Z',
    sourceIp: '45.155.205.233',
    country: 'Turkey',
    honeypot: 'Heralding',
    port: 23,
    protocol: 'TCP',
    event: 'Multi-protocol login sweep across Telnet & FTP',
    severity: 'medium',
  },
  {
    id: 'evt-004',
    timestamp: '2026-12-08T10:30:00Z',
    sourceIp: '113.161.88.19',
    country: 'Vietnam',
    honeypot: 'Snare / Web',
    port: 80,
    protocol: 'HTTP',
    event: 'Suspicious path traversal & scanner user-agent',
    severity: 'medium',
  },
  {
    id: 'evt-005',
    timestamp: '2026-12-08T10:35:00Z',
    sourceIp: '177.71.209.114',
    country: 'Brazil',
    honeypot: 'Honeytrap',
    port: 8080,
    protocol: 'TCP',
    event: 'High-frequency SYN scan across non-standard ports',
    severity: 'low',
  },
]


const cardStyle =
  'rounded-2xl border border-[#352222] bg-[#1a0f0f] p-5'

const inputStyle =
  'w-full rounded-xl border border-[#352222] bg-[#221514] px-3 py-3 text-sm text-[#eee6e6] outline-none transition focus:border-[#977d6d]'

const buttonStyle =
  'rounded-xl border border-[#49302b] bg-[#221514] px-4 py-2.5 text-sm text-[#d9b8a1] transition hover:border-[#977d6d] hover:bg-[#30201d] disabled:cursor-not-allowed disabled:opacity-40'

const severityStyles: Record<
  Severity,
  { dot: string; badge: string; label: string }
> = {
  high: {
    dot: 'bg-red-500',
    badge: 'border-red-900 bg-red-950/40 text-red-500',
    label: 'High',
  },
  medium: {
    dot: 'bg-amber-400',
    badge: 'border-amber-700 bg-amber-950/40 text-amber-400',
    label: 'Medium',
  },
  low: {
    dot: 'bg-emerald-400',
    badge: 'border-emerald-800 bg-emerald-950/40 text-emerald-400',
    label: 'Low',
  },
}

const countryCodes: Record<string, string> = {
  Germany: 'DE',
  Russia: 'RU',
  Turkey: 'TR',
  Vietnam: 'VN',
  Brazil: 'BR',
  Indonesia: 'ID',
  Netherlands: 'NL',
  'United States': 'US',
}

function isValidEvent(event: unknown): event is HoneypotEvent {
  if (!event || typeof event !== 'object') return false

  const item = event as Record<string, unknown>

  return (
    typeof item.id === 'string' &&
    typeof item.timestamp === 'string' &&
    typeof item.sourceIp === 'string' &&
    typeof item.country === 'string' &&
    typeof item.honeypot === 'string' &&
    typeof item.port === 'number' &&
    typeof item.protocol === 'string' &&
    typeof item.event === 'string' &&
    ['high', 'medium', 'low'].includes(String(item.severity))
  )
}

export default function DeveloperTools() {
  const [events, setEvents] =
    useState<HoneypotEvent[]>(defaultEvents)

  const [selectedId, setSelectedId] = useState('evt-001')

  const [search, setSearch] = useState('')
  const [severity, setSeverity] = useState('all')
  const [honeypot, setHoneypot] = useState('all')

  const [jsonInput, setJsonInput] = useState('')
  const [message, setMessage] = useState('System ready.')
  const [copyNotice, setCopyNotice] = useState<string | null>(null)

  const selectedEvent = events.find(
    (event) => event.id === selectedId
  )

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const searchMatch =
        event.sourceIp.toLowerCase().includes(search.toLowerCase()) ||
        event.event.toLowerCase().includes(search.toLowerCase()) ||
        event.country.toLowerCase().includes(search.toLowerCase())

      const severityMatch =
        severity === 'all' || event.severity === severity

      const honeypotMatch =
        honeypot === 'all' || event.honeypot === honeypot

      return searchMatch && severityMatch && honeypotMatch
    })
  }, [events, search, severity, honeypot])

  const highCount = events.filter(
    (event) => event.severity === 'high'
  ).length

  const mediumCount = events.filter(
    (event) => event.severity === 'medium'
  ).length

  const lowCount = events.filter(
    (event) => event.severity === 'low'
  ).length

  // Generate simulated event
  const generateEvent = () => {
    const attackTypes = [
      'SSH Brute Force Attack',
      'Port Scanning Activity',
      'Telnet Login Attempt',
      'Suspicious HTTP Request',
      'FTP Authentication Attempt',
    ]

    const countries = [
      'Germany',
      'Russia',
      'Indonesia',
      'Brazil',
      'Netherlands',
    ]

    const newEvent: HoneypotEvent = {
      id: `evt-${Date.now()}`,
      timestamp: new Date().toISOString(),
      sourceIp: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      country: countries[Math.floor(Math.random() * countries.length)],
      honeypot: 'Cowrie',
      port: 22,
      protocol: 'TCP',
      event: attackTypes[
        Math.floor(Math.random() * attackTypes.length)
      ],
      severity: 'high',
    }

    setEvents((previous) => [newEvent, ...previous])
    setSelectedId(newEvent.id)
    setMessage('New simulated attack event generated.')
  }

  // Copy JSON
  const copyJSON = async () => {
    if (!selectedEvent) return

    try {
      await navigator.clipboard.writeText(
        JSON.stringify(selectedEvent, null, 2)
      )

      const notice = `Event JSON (${selectedEvent.id}) copied to clipboard`
      setCopyNotice(notice)
      setMessage(notice)

      setTimeout(() => {
        setCopyNotice(null)
      }, 3000)
    } catch {
      setCopyNotice(null)
      setMessage('Unable to copy JSON. Check browser permissions.')
    }
  }

  // Import JSON
  const importJSON = () => {
    try {
      const parsed: unknown = JSON.parse(jsonInput)

      if (
        !Array.isArray(parsed) ||
        !parsed.every(isValidEvent)
      ) {
        throw new Error('Invalid event structure.')
      }

      setEvents(parsed)
      setSelectedId(parsed[0]?.id ?? '')
      setSearch('')
      setSeverity('all')
      setHoneypot('all')

      setMessage(`${parsed.length} events imported successfully.`)
    } catch {
      setMessage(
        'Invalid JSON format. Please check your event structure.'
      )
    }
  }

  // Import JSON file
  const handleFileImport = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0]

    if (!file) return

    const reader = new FileReader()

    reader.onload = () => {
      setJsonInput(String(reader.result ?? ''))
      setMessage('JSON file loaded. Click Import Data to apply.')
    }

    reader.onerror = () => {
      setMessage('Unable to read selected file.')
    }

    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <p className="text-xs font-medium tracking-widest text-[#977d6d]">
          SYSTEM / DEVELOPER TOOLS
        </p>

        <h1 className="mt-2 text-2xl font-semibold text-[#eee6e6]">
          Developer Console
        </h1>

        <p className="mt-1 text-sm text-[#977d6d]">
          Inspect raw events, test filters, and manage honeypot datasets.
        </p>
      </div>

      {/* STATISTICS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className={cardStyle}>
          <p className="text-sm text-[#977d6d]">
            Total Events
          </p>
          <p className="mt-3 text-3xl font-semibold text-[#d9b8a1]">
            {events.length.toLocaleString()}
          </p>
          <p className="mt-2 text-xs text-[#806b60]">
            Current dataset records
          </p>
        </div>

        <div className={cardStyle}>
          <p className="text-sm text-[#977d6d]">
            High Severity
          </p>
          <p className="mt-3 text-3xl font-semibold text-red-500">
            {highCount}
          </p>
          <p className="mt-2 text-xs text-[#806b60]">
            Critical attack events
          </p>
        </div>

        <div className={cardStyle}>
          <p className="text-sm text-[#977d6d]">
            Medium Severity
          </p>
          <p className="mt-3 text-3xl font-semibold text-amber-400">
            {mediumCount}
          </p>
          <p className="mt-2 text-xs text-[#806b60]">
            Suspicious activities
          </p>
        </div>

        <div className={cardStyle}>
          <p className="text-sm text-[#977d6d]">
            Low Severity
          </p>
          <p className="mt-3 text-3xl font-semibold text-emerald-400">
            {lowCount}
          </p>
          <p className="mt-2 text-xs text-[#806b60]">
            Low-risk events
          </p>
        </div>

      </div>

      {/* RAW EVENT INSPECTOR */}
      <section className={cardStyle}>

        <div>
          <h2 className="text-lg font-semibold text-[#eee6e6]">
            Raw Event Inspector
          </h2>

          <p className="mt-1 text-sm text-[#977d6d]">
            Inspect raw JSON information from individual honeypot events.
          </p>
        </div>

        <div className="mt-5 grid gap-5 xl:grid-cols-2">

          <div>
            <label className="mb-2 block text-xs text-[#977d6d]">
              Select Event
            </label>

            <select
              className={inputStyle}
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              <option value="">Select an event</option>

              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.id} — {event.sourceIp}
                </option>
              ))}
            </select>

            {selectedEvent && (
              <div className="mt-4 rounded-xl border border-[#352222] bg-[#221514] p-4">

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      severityStyles[selectedEvent.severity].dot
                    }`}
                  />

                  <span className="font-semibold text-[#eee6e6]">
                    {selectedEvent.sourceIp}
                  </span>

                  <span className={`rounded-md border px-2 py-1 text-xs ${
                    severityStyles[selectedEvent.severity].badge
                  }`}>
                    {severityStyles[selectedEvent.severity].label}
                  </span>
                </div>

                <p className="mt-3 text-sm text-[#977d6d]">
                  {selectedEvent.event}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-[#806b60]">Country</p>
                    <p className="mt-1 text-[#d9b8a1]">
                      {selectedEvent.country}
                    </p>
                  </div>

                  <div>
                    <p className="text-[#806b60]">Honeypot</p>
                    <p className="mt-1 text-[#d9b8a1]">
                      {selectedEvent.honeypot}
                    </p>
                  </div>

                  <div>
                    <p className="text-[#806b60]">Port</p>
                    <p className="mt-1 text-[#d9b8a1]">
                      {selectedEvent.port}
                    </p>
                  </div>

                  <div>
                    <p className="text-[#806b60]">Protocol</p>
                    <p className="mt-1 text-[#d9b8a1]">
                      {selectedEvent.protocol}
                    </p>
                  </div>
                </div>

              </div>
            )}

            <button
              className={buttonStyle + ' mt-4 w-full'}
              disabled={!selectedEvent}
              onClick={copyJSON}
            >
              Copy Event JSON
            </button>

            {copyNotice && (
              <div role='status' className='mt-3 flex items-center gap-2 rounded-xl border border-emerald-800 bg-emerald-950/40 px-3.5 py-2.5 text-xs text-emerald-400'>
                <span className='h-2 w-2 shrink-0 rounded-full bg-emerald-400' />
                <span>{copyNotice}</span>
              </div>
            )}
          </div>

          <div>
            <label className="mb-2 block text-xs text-[#977d6d]">
              Raw JSON Preview
            </label>

            <pre className="max-h-80 min-h-64 overflow-auto rounded-xl border border-[#352222] bg-[#110a0a] p-4 text-xs leading-6 text-[#d9b8a1]">
              {JSON.stringify(selectedEvent ?? null, null, 2)}
            </pre>
          </div>

        </div>

      </section>

      {/* FILTER PLAYGROUND */}
      <section className={cardStyle}>

        <div>
          <h2 className="text-lg font-semibold text-[#eee6e6]">
            Filter Playground
          </h2>

          <p className="mt-1 text-sm text-[#977d6d]">
            Test event filters and inspect matching records.
          </p>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-3">

          <div>
            <label className="mb-2 block text-xs text-[#977d6d]">
              Search IP / Event / Country
            </label>

            <input
              className={inputStyle}
              placeholder="Enter search keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-2 block text-xs text-[#977d6d]">
              Severity
            </label>

            <select
              className={inputStyle}
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
            >
              <option value="all">All Severities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs text-[#977d6d]">
              Honeypot
            </label>

            <select
              className={inputStyle}
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            >
              <option value="all">All Honeypots</option>

              {[...new Set(events.map((e) => e.honeypot))].map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

        </div>

        <div className="mt-6 flex items-center justify-between border-b border-[#352222] pb-4">
          <h3 className="font-semibold text-[#eee6e6]">
            Matching Events
          </h3>

          <span className="text-lg font-semibold text-[#d9b8a1]">
            {filteredEvents.length} / {events.length}
          </span>
        </div>

        <div className="mt-4 space-y-3">

          {filteredEvents.map((event) => {
            const style = severityStyles[event.severity]

            return (
              <button
                key={event.id}
                onClick={() => setSelectedId(event.id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  selectedId === event.id
                    ? 'border-[#977d6d] bg-[#251716]'
                    : 'border-[#352222] bg-[#1a0f0f] hover:border-[#806047]'
                }`}
              >

                <div className="flex flex-wrap items-center gap-3">

                  <span className={`h-3 w-3 shrink-0 rounded-full ${style.dot}`} />

                  <span className="font-semibold text-[#eee6e6]">
                    {event.sourceIp}
                  </span>

                  <span className="rounded-md border border-[#352222] bg-[#221514] px-2 py-1 text-xs text-[#977d6d]">
                    {countryCodes[event.country] ?? 'UN'}
                  </span>

                  <span className="rounded-md border border-[#352222] bg-[#221514] px-3 py-1 text-xs text-[#977d6d]">
                    {event.honeypot}
                  </span>

                  <span className={`rounded-md border px-3 py-1 text-xs font-medium ${style.badge}`}>
                    {style.label}
                  </span>

                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#977d6d]">
                  {event.event}
                </p>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#806b60]">
                  <span>Port: {event.port}</span>
                  <span>Protocol: {event.protocol}</span>
                  <span>ID: {event.id}</span>
                </div>

              </button>
            )
          })}

          {filteredEvents.length === 0 && (
            <div className="rounded-2xl border border-[#352222] bg-[#1a0f0f] p-10 text-center">
              <p className="text-sm text-[#977d6d]">
                No matching events found.
              </p>
              <p className="mt-2 text-xs text-[#806b60]">
                Try changing your search keyword or filter.
              </p>
            </div>
          )}

        </div>

        <button
          className={buttonStyle + ' mt-4'}
          onClick={() => {
            setSearch('')
            setSeverity('all')
            setHoneypot('all')
            setMessage('Filters cleared.')
          }}
        >
          Clear Filters
        </button>

      </section>

      {/* EVENT GENERATOR */}
      <section className={cardStyle}>

        <div>
          <h2 className="text-lg font-semibold text-[#eee6e6]">
            Event Generator
          </h2>

          <p className="mt-1 text-sm text-[#977d6d]">
            Generate simulated attack events for testing purposes.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">

          <button
            className="rounded-xl border border-[#60443a] bg-[#49302b] px-5 py-2.5 text-sm font-medium text-accent transition hover:bg-[#60443a]"
            onClick={generateEvent}
          >
            + Generate Attack Event
          </button>

          <label className={buttonStyle + ' cursor-pointer'}>
            Import JSON File

            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleFileImport}
            />
          </label>

          <button
            className={buttonStyle}
            disabled={!jsonInput.trim()}
            onClick={importJSON}
          >
            Import Data
          </button>

        </div>

        <div className="mt-5">
          <label className="mb-2 block text-xs text-[#977d6d]">
            JSON Input
          </label>

          <textarea
            className={inputStyle + ' min-h-32 font-mono text-xs leading-5'}
            placeholder="Paste your JSON event array here..."
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
          />
        </div>

      </section>

      {/* SYSTEM STATUS */}
      <section className={cardStyle}>

        <div>
          <h2 className="text-lg font-semibold text-[#eee6e6]">
            System Status
          </h2>

          <p className="mt-1 text-sm text-[#977d6d]">
            Current application and dataset status.
          </p>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">

          {[
            {
              name: 'Frontend',
              status: 'Operational',
              color: 'bg-emerald-400',
            },
            {
              name: 'Mock Dataset',
              status: 'Available',
              color: 'bg-emerald-400',
            },
            {
              name: 'Backend API',
              status: 'Not Connected',
              color: 'bg-amber-400',
            },
          ].map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-2 rounded-xl border border-[#352222] bg-[#221514] p-4"
            >
              <span className="text-sm text-[#d9b8a1]">
                {item.name}
              </span>

              <span className="flex items-center gap-2 text-xs text-[#977d6d]">
                <span className={`h-2 w-2 rounded-full ${item.color}`} />
                {item.status}
              </span>
            </div>
          ))}

        </div>

        <div className="mt-5 rounded-xl border border-[#352222] bg-[#110a0a] p-4">
          <p className="text-xs text-[#806b60]">
            CONSOLE OUTPUT
          </p>

          <p className="mt-2 text-sm text-[#d9b8a1]">
            <span className="text-emerald-400">●</span>
            {' '}{message}
          </p>
        </div>

        <p className="mt-4 text-xs text-[#806b60]">
          Honeypot Analysis Dashboard · Developer Console · Local Mock Environment
        </p>

      </section>

    </div>
  )
}
