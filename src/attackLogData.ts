export type AttackLogEntry = {
  id: string
  timestamp: string
  timezone?: string
  sourceIp: string
  country: string
  code: string
  honeypot: string
  port: number
  protocol: 'TCP' | 'UDP'
  event: string
  severity: 'high' | 'medium' | 'low'
  details?: string
}

export const DEFAULT_ATTACK_LOGS: AttackLogEntry[] = [
  {
    id: 'ATK-20261208-AFB5FA',
    timestamp: '2026-12-08 06:04:19',
    timezone: 'Asia/Jakarta',
    sourceIp: '185.220.101.42',
    country: 'United States',
    code: 'US',
    honeypot: 'Cowrie',
    port: 22,
    protocol: 'TCP',
    event: 'SSH login attempt (root / 123456)',
    severity: 'high',
    details: 'cowrie.login.failed — client version SSH-2.0-libssh2_1.11.0',
  },
  {
    id: 'ATK-20261208-8AD93A',
    timestamp: '2026-12-08 06:02:47',
    timezone: 'Asia/Jakarta',
    sourceIp: '91.240.118.172',
    country: 'Russia',
    code: 'RU',
    honeypot: 'Dionaea',
    port: 445,
    protocol: 'TCP',
    event: 'SMB connection & negotiation probe',
    severity: 'high',
    details: 'dionaea.connection.tcp.accept — dialect SMB 2/3 negotiation',
  },
  {
    id: 'ATK-20261208-80EC32',
    timestamp: '2026-12-08 05:59:12',
    timezone: 'Asia/Jakarta',
    sourceIp: '45.155.205.233',
    country: 'Turkey',
    code: 'TR',
    honeypot: 'Heralding',
    port: 23,
    protocol: 'TCP',
    event: 'Telnet authentication capture',
    severity: 'medium',
    details: 'heralding.auth.telnet — username: admin',
  },
  {
    id: 'ATK-20261208-7091F6',
    timestamp: '2026-12-08 05:56:05',
    timezone: 'Asia/Jakarta',
    sourceIp: '113.161.88.19',
    country: 'Vietnam',
    code: 'VN',
    honeypot: 'Snare',
    port: 80,
    protocol: 'TCP',
    event: 'HTTP GET /wp-login.php probe',
    severity: 'medium',
    details: 'http.request — status: 404, scanner signature detected',
  },
  {
    id: 'ATK-20261208-9760DA',
    timestamp: '2026-12-08 05:51:38',
    timezone: 'Asia/Jakarta',
    sourceIp: '177.71.209.114',
    country: 'Brazil',
    code: 'BR',
    honeypot: 'Honeytrap',
    port: 3389,
    protocol: 'TCP',
    event: 'RDP connection attempt',
    severity: 'low',
    details: 'honeytrap.tcp — connection reset after banner exchange',
  },
]

export function formatAttackTimestamp(attack: AttackLogEntry) {
  const timezone = attack.timezone === 'Asia/Jakarta'
    ? 'WIB (UTC+07:00)'
    : attack.timezone ?? 'timezone not specified'

  return `${attack.timestamp} ${timezone}`
}

export function getSeverityBadge(severity: AttackLogEntry['severity']) {
  if (severity === 'high') {
    return {
      color: '#DD2020',
      bg: 'rgba(221, 32, 32, 0.12)',
      border: 'rgba(221, 32, 32, 0.35)',
      label: 'High',
    }
  }
  if (severity === 'medium') {
    return {
      color: '#E1A939',
      bg: 'rgba(225, 169, 57, 0.12)',
      border: 'rgba(225, 169, 57, 0.35)',
      label: 'Medium',
    }
  }
  return {
    color: '#23B27B',
    bg: 'rgba(35, 178, 123, 0.12)',
    border: 'rgba(35, 178, 123, 0.35)',
    label: 'Low',
  }
}

