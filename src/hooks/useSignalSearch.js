/**
 * useSignalSearch — custom React hook
 * Calls the Anthropic API with web_search tool to surface
 * pre-catalyst investment signals for a given ticker.
 */
import { useState, useCallback } from 'react'

const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages'

const SYSTEM_PROMPT = `You are a pre-catalyst investment signal scanner for sophisticated investors.

For the given stock ticker, search for and analyze:
1. Upcoming FDA/regulatory decisions or PDUFA dates
2. Clinical trial readouts (Phase 2/3)
3. Earnings catalysts and guidance events
4. Analyst upgrades/price target changes (last 30 days)
5. Insider buying or unusual options activity
6. Partnership, licensing, or M&A rumors
7. Key conference presentations (JPM, ASCO, ASH, etc.)

Return a structured JSON response with this exact shape:
{
  "ticker": "TICKER",
  "company_name": "Full Company Name",
  "sector": "Sector",
  "signal_score": 7,  // 1-10, how strong the pre-catalyst setup is
  "summary": "One-sentence bull thesis",
  "catalysts": [
    {
      "type": "FDA Decision | Clinical Trial | Earnings | Analyst | Insider | M&A | Conference",
      "description": "Specific event description",
      "timeline": "Q1 2026 | 2026-03-15 | Imminent | Unknown",
      "impact": "High | Medium | Low",
      "source": "Source name"
    }
  ],
  "risks": ["Risk 1", "Risk 2"],
  "last_updated": "ISO timestamp"
}

ONLY return valid JSON. No markdown fences, no preamble.`

export function useSignalSearch() {
  const [results, setResults] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const scanTicker = useCallback(async (ticker, apiKey) => {
    if (!ticker || !apiKey) return

    const sym = ticker.toUpperCase().trim()
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(ANTHROPIC_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2048,
          system: SYSTEM_PROMPT,
          tools: [{
            type: 'web_search_20250305',
            name: 'web_search',
          }],
          messages: [{
            role: 'user',
            content: `Scan for pre-catalyst signals for ticker: ${sym}. Search recent news (last 60 days).`,
          }],
        }),
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error?.message || `API error ${response.status}`)
      }

      const data = await response.json()

      // Extract the text content from the response
      const textBlock = data.content?.find(b => b.type === 'text')
      if (!textBlock) throw new Error('No text response from API')

      let parsed
      try {
        // Strip any accidental markdown fences
        const clean = textBlock.text.replace(/```json|```/g, '').trim()
        parsed = JSON.parse(clean)
      } catch {
        // If JSON parse fails, create a fallback structure
        parsed = {
          ticker: sym,
          company_name: sym,
          sector: 'Unknown',
          signal_score: 0,
          summary: textBlock.text.slice(0, 200),
          catalysts: [],
          risks: ['Could not parse structured response'],
          last_updated: new Date().toISOString(),
          raw_response: textBlock.text,
        }
      }

      setResults(prev => ({ ...prev, [sym]: parsed }))
      return parsed

    } catch (err) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const removeTicker = useCallback((ticker) => {
    setResults(prev => {
      const next = { ...prev }
      delete next[ticker.toUpperCase()]
      return next
    })
  }, [])

  return { results, loading, error, scanTicker, removeTicker }
}
