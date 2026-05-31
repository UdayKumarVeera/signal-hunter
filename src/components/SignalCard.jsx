/**
 * SignalCard — displays scan results for a single ticker
 */
import { X, TrendingUp, AlertTriangle, Clock, Zap } from 'lucide-react'

const IMPACT_COLORS = {
  High:   'bg-red-500/20 text-red-300 border-red-500/30',
  Medium: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  Low:    'bg-blue-500/20 text-blue-300 border-blue-500/30',
}

const TYPE_ICONS = {
  'FDA Decision':    '🏛️',
  'Clinical Trial':  '🧬',
  'Earnings':        '📊',
  'Analyst':         '📈',
  'Insider':         '👤',
  'M&A':             '🤝',
  'Conference':      '🎤',
}

function ScoreBar({ score }) {
  const color = score >= 7 ? '#22c55e' : score >= 4 ? '#eab308' : '#ef4444'
  return (
    <div className="flex items-center gap-2">
      <div style={{ width: 140, height: 6, background: '#1e293b', borderRadius: 3 }}>
        <div style={{
          width: `${(score / 10) * 100}%`,
          height: '100%',
          background: color,
          borderRadius: 3,
          transition: 'width 0.5s ease',
        }} />
      </div>
      <span style={{ color, fontWeight: 700, fontSize: 13 }}>{score}/10</span>
    </div>
  )
}

export function SignalCard({ data, onRemove }) {
  const { ticker, company_name, sector, signal_score, summary, catalysts = [], risks = [] } = data

  return (
    <div style={{
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      border: '1px solid #334155',
      borderRadius: 12,
      padding: 20,
      position: 'relative',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9' }}>{ticker}</span>
            <span style={{
              background: '#1e40af22', border: '1px solid #1e40af',
              borderRadius: 4, padding: '2px 8px', fontSize: 11, color: '#93c5fd'
            }}>{sector}</span>
          </div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 2 }}>{company_name}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ScoreBar score={signal_score} />
          <button onClick={onRemove} style={{
            background: 'transparent', border: 'none', cursor: 'pointer',
            color: '#475569', padding: 4, borderRadius: 4,
          }}>✕</button>
        </div>
      </div>

      {/* Summary */}
      <div style={{
        background: '#0f172a', borderRadius: 8, padding: '10px 14px',
        fontSize: 13, color: '#cbd5e1', marginBottom: 14, lineHeight: 1.5,
      }}>
        {summary}
      </div>

      {/* Catalysts */}
      {catalysts.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>
            CATALYSTS
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {catalysts.map((c, i) => (
              <div key={i} style={{
                display: 'flex', gap: 10, alignItems: 'flex-start',
                background: '#0f172a', borderRadius: 8, padding: '8px 12px',
                border: '1px solid #1e293b',
              }}>
                <span style={{ fontSize: 16, flexShrink: 0 }}>{TYPE_ICONS[c.type] || '📌'}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: '#e2e8f0', fontWeight: 600 }}>{c.type}</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {c.timeline && (
                        <span style={{
                          background: '#1e293b', borderRadius: 4,
                          padding: '1px 6px', fontSize: 10, color: '#94a3b8',
                        }}>📅 {c.timeline}</span>
                      )}
                      <span style={{
                        borderRadius: 4, padding: '1px 6px', fontSize: 10, border: '1px solid',
                        ...(IMPACT_COLORS[c.impact] ? {} : { background: '#1e293b', color: '#94a3b8', borderColor: '#334155' }),
                        background: c.impact === 'High' ? '#ef444433' : c.impact === 'Medium' ? '#eab30833' : '#3b82f633',
                        color: c.impact === 'High' ? '#fca5a5' : c.impact === 'Medium' ? '#fde68a' : '#93c5fd',
                        borderColor: c.impact === 'High' ? '#ef4444' : c.impact === 'Medium' ? '#eab308' : '#3b82f6',
                      }}>{c.impact}</span>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>{c.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Risks */}
      {risks.length > 0 && (
        <div>
          <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, letterSpacing: 1, marginBottom: 6 }}>
            RISKS
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {risks.map((r, i) => (
              <div key={i} style={{ fontSize: 11, color: '#94a3b8', display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                <span style={{ color: '#ef4444', flexShrink: 0 }}>⚠</span> {r}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
