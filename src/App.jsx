/**
 * Signal Hunter — Pre-Catalyst Stock Scanner
 * Powered by Claude with web_search tool
 */
import { useState, useRef } from 'react'
import { useSignalSearch } from './hooks/useSignalSearch'
import { SignalCard } from './components/SignalCard'

const SUGGESTED_TICKERS = ['KYTX', 'NVDA', 'CBRS', 'OCGN', 'NXE', 'CCO']

export default function App() {
  const [apiKey, setApiKey]       = useState('')
  const [ticker, setTicker]       = useState('')
  const [showKey, setShowKey]     = useState(false)
  const inputRef                  = useRef(null)
  const { results, loading, error, scanTicker, removeTicker } = useSignalSearch()

  const handleScan = async (sym) => {
    const target = sym || ticker
    if (!target || !apiKey) return
    await scanTicker(target, apiKey)
    setTicker('')
    if (inputRef.current) inputRef.current.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleScan()
  }

  const resultCount  = Object.keys(results).length
  const avgScore     = resultCount
    ? Math.round(Object.values(results).reduce((s, r) => s + (r.signal_score || 0), 0) / resultCount)
    : 0

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #020617 0%, #0f172a 50%, #020617 100%)',
      fontFamily: "'Inter', -apple-system, sans-serif",
      color: '#f1f5f9',
    }}>
      {/* Header */}
      <div style={{
        borderBottom: '1px solid #1e293b',
        padding: '16px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#0f172a99',
        backdropFilter: 'blur(10px)',
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>🎯</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: -0.5 }}>Signal Hunter</div>
            <div style={{ fontSize: 11, color: '#475569' }}>Pre-Catalyst Stock Scanner • Powered by Claude</div>
          </div>
        </div>
        {resultCount > 0 && (
          <div style={{ display: 'flex', gap: 16 }}>
            <Stat label="Scanned" value={resultCount} />
            <Stat label="Avg Score" value={`${avgScore}/10`} highlight={avgScore >= 7} />
          </div>
        )}
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>

        {/* API Key Input */}
        <div style={{
          background: '#0f172a', border: '1px solid #1e293b',
          borderRadius: 10, padding: '14px 18px', marginBottom: 20,
        }}>
          <label style={{ fontSize: 11, color: '#64748b', fontWeight: 700, letterSpacing: 1 }}>
            ANTHROPIC API KEY
          </label>
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="sk-ant-..."
              style={{
                flex: 1, background: '#1e293b', border: '1px solid #334155',
                borderRadius: 6, padding: '8px 12px', color: '#f1f5f9',
                fontSize: 13, outline: 'none', fontFamily: 'monospace',
              }}
            />
            <button
              onClick={() => setShowKey(s => !s)}
              style={{
                background: '#1e293b', border: '1px solid #334155',
                borderRadius: 6, padding: '8px 12px', color: '#94a3b8',
                cursor: 'pointer', fontSize: 12,
              }}
            >{showKey ? 'Hide' : 'Show'}</button>
          </div>
          <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>
            Key is used client-side only. Never stored or sent anywhere except Anthropic's API.
          </div>
        </div>

        {/* Ticker Input */}
        <div style={{
          display: 'flex', gap: 10, marginBottom: 16,
        }}>
          <input
            ref={inputRef}
            value={ticker}
            onChange={e => setTicker(e.target.value.toUpperCase())}
            onKeyDown={handleKeyDown}
            placeholder="Enter ticker (e.g. KYTX)"
            maxLength={10}
            style={{
              flex: 1, background: '#0f172a', border: '1px solid #334155',
              borderRadius: 8, padding: '12px 16px', color: '#f1f5f9',
              fontSize: 18, fontWeight: 700, letterSpacing: 2, outline: 'none',
              transition: 'border-color 0.2s',
            }}
          />
          <button
            onClick={() => handleScan()}
            disabled={loading || !ticker || !apiKey}
            style={{
              background: loading || !ticker || !apiKey ? '#1e293b' : '#1d4ed8',
              border: 'none', borderRadius: 8, padding: '12px 24px',
              color: loading || !ticker || !apiKey ? '#475569' : '#fff',
              fontSize: 14, fontWeight: 700, cursor: loading || !ticker || !apiKey ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s', minWidth: 120,
            }}
          >
            {loading ? '⏳ Scanning...' : '🔍 Scan'}
          </button>
        </div>

        {/* Suggested Tickers */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 28, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: '#475569', alignSelf: 'center' }}>Quick scan:</span>
          {SUGGESTED_TICKERS.map(t => (
            <button
              key={t}
              onClick={() => handleScan(t)}
              disabled={loading || !apiKey}
              style={{
                background: '#1e293b', border: '1px solid #334155',
                borderRadius: 5, padding: '4px 10px', color: '#94a3b8',
                fontSize: 12, fontWeight: 700, cursor: 'pointer', letterSpacing: 1,
              }}
            >{t}</button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: '#ef444420', border: '1px solid #ef4444',
            borderRadius: 8, padding: '12px 16px', marginBottom: 20,
            fontSize: 13, color: '#fca5a5',
          }}>
            ⚠ {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: 'center', padding: 40, color: '#475569' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🔍</div>
            <div style={{ fontWeight: 600 }}>Scanning for catalysts...</div>
            <div style={{ fontSize: 12, marginTop: 4 }}>Claude is searching the web for signals</div>
          </div>
        )}

        {/* Empty state */}
        {!loading && resultCount === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#334155' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🎯</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#475569' }}>No scans yet</div>
            <div style={{ fontSize: 13, marginTop: 8 }}>
              Enter a ticker above and Claude will search for upcoming catalysts
            </div>
          </div>
        )}

        {/* Results grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {Object.values(results)
            .sort((a, b) => (b.signal_score || 0) - (a.signal_score || 0))
            .map(data => (
              <SignalCard
                key={data.ticker}
                data={data}
                onRemove={() => removeTicker(data.ticker)}
              />
            ))}
        </div>

      </div>
    </div>
  )
}

function Stat({ label, value, highlight }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 18, fontWeight: 800, color: highlight ? '#22c55e' : '#f1f5f9' }}>{value}</div>
      <div style={{ fontSize: 10, color: '#475569', letterSpacing: 0.5 }}>{label}</div>
    </div>
  )
}
