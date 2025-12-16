// API Configuration for Distributed Systems Demo
// Architecture: 1 Master (write-only) + 3 Slaves (read)

// ============================================================
// 🔧 UBAH INI SAJA UNTUK SWITCH ANTARA LOCAL DAN VPS
// ============================================================
const ENV = 'LOCAL' as 'LOCAL' | 'VPS';
const VPS_IP = '157.10.252.190'; // Ganti dengan IP VPS kamu
// ============================================================

const BASE = ENV === 'LOCAL' ? 'localhost' : VPS_IP;

export const API_CONFIG = {
   // Master node - WRITE ONLY
   MASTER: {
      BASE_URL: `http://${BASE}:3000`,
      MESSAGES_ENDPOINT: `http://${BASE}:3000/api/master`,
      SEND_ENDPOINT: `http://${BASE}:3000/api/send`,
      LABEL: 'MASTER NODE',
      DESCRIPTION: 'Write-only master database',
   },

   // Slave 1 - Strong Consistency (immediate sync, 0 delay)
   STRONG: {
      BASE_URL: `http://${BASE}:3001`,
      MESSAGES_ENDPOINT: `http://${BASE}:3001/api/slave`,
      LABEL: 'SLAVE 1 (STRONG)',
      DESCRIPTION: 'Immediate replication - Strong Consistency',
   },

   // Slave 2 - Eventually Consistent (~2 min delay)
   EVENTUALLY: {
      BASE_URL: `http://${BASE}:3002`,
      MESSAGES_ENDPOINT: `http://${BASE}:3002/api/slave`,
      LABEL: 'SLAVE 2 (EVENTUALLY)',
      DESCRIPTION: '~2 minute delay - Eventually Consistent',
   },

   // Slave 3 - Weak Consistency (~5 min delay)
   WEAK: {
      BASE_URL: `http://${BASE}:3003`,
      MESSAGES_ENDPOINT: `http://${BASE}:3003/api/slave`,
      LABEL: 'SLAVE 3 (WEAK)',
      DESCRIPTION: '~5 minute delay - Weak Consistency',
   },
} as const;

// Theme colors for each consistency level
export const THEME_COLORS = {
   strong: {
      accent: '#22c55e', // green-500
      border: 'border-green-500',
      text: 'text-green-500',
      bg: 'bg-green-500',
      hoverBg: 'hover:bg-green-600',
   },
   eventually: {
      accent: '#f97316', // orange-500
      border: 'border-orange-500',
      text: 'text-orange-500',
      bg: 'bg-orange-500',
      hoverBg: 'hover:bg-orange-600',
   },
   weak: {
      accent: '#ef4444', // red-500
      border: 'border-red-500',
      text: 'text-red-500',
      bg: 'bg-red-500',
      hoverBg: 'hover:bg-red-600',
   },
   master: {
      accent: '#a855f7', // purple-500
      border: 'border-purple-500',
      text: 'text-purple-500',
      bg: 'bg-purple-500',
      hoverBg: 'hover:bg-purple-600',
   },
} as const;

export type ConsistencyLevel = 'strong' | 'eventually' | 'weak' | 'master';
