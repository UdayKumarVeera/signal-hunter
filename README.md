# signal-hunter

**Pre-catalyst stock scanner** powered by Claude's agentic web search. Enter any ticker and the app uses Claude's `web_search` tool to surface upcoming FDA decisions, clinical trial readouts, earnings catalysts, analyst upgrades, insider activity, and M&A signals — scored and ranked by signal strength.

## Screenshot

```
┌─────────────────────────────────────────────────────────────────┐
│ 🎯 Signal Hunter                           Scanned: 2  Avg: 8/10│
├─────────────────────────────────────────────────────────────────┤
│ [KYTX                ] [🔍 Scan]                                 │
│ Quick scan: KYTX  NVDA  CBRS  OCGN  NXE  CCO                    │
├─────────────────────────────────────────────────────────────────┤
│ KYTX  ████████░░ 8/10                                           │
│ Kyowa Kirin                        Biotech                      │
│ BLA under rolling review for stiff person syndrome treatment     │
│                                                                  │
│ CATALYSTS                                                        │
│ 🏛️ FDA Decision  Q2 2026  ████ High                             │
│    BLA submission for KY1005 in stiff person syndrome           │
│ 🧬 Clinical Trial  Q4 2026  ██░ Medium                          │
│    Phase 3 ARIA data expected                                   │
│                                                                  │
│ RISKS                                                            │
│ ⚠ FDA may require additional safety data                        │
│ ⚠ Small float — high volatility around binary events            │
└─────────────────────────────────────────────────────────────────┘
```

## Architecture

```
User enters ticker
      │
      ▼
React App (useSignalSearch hook)
      │
      ▼ POST /v1/messages
Anthropic API
  model: claude-sonnet-4-20250514
  tools: [web_search_20250305]
      │
      ▼ Tool use loop
Claude searches web for:
  - FDA/PDUFA dates
  - Clinical trial readouts
  - Analyst activity
  - Insider buying
  - M&A rumors
      │
      ▼
Structured JSON response
      │
      ▼
SignalCard renders results
(sorted by signal_score desc)
```

### Key Design Decisions

| Decision | Choice | Reason |
|---|---|---|
| API calls | Client-side direct | No backend needed; key stays in browser |
| Model | claude-sonnet-4-20250514 | Best web search + structured JSON output |
| Tool | web_search_20250305 | Real-time web access without custom scraper |
| Output | Structured JSON | Enables rich card rendering, sorting |
| Scoring | 1-10 signal score | Single metric for quick prioritization |

## Quickstart

```bash
git clone https://github.com/UdayKumarVeera/signal-hunter
cd signal-hunter
npm install
npm run dev
# Open http://localhost:3000
# Enter your Anthropic API key and scan any ticker
```

## Deploy

```bash
npm run build
# Deploy dist/ to Vercel, Netlify, or GitHub Pages
```

## Features

- 🔍 Real-time web search via Claude's tool use
- 🎯 Signal scoring (1-10) based on catalyst strength
- 📊 Catalyst cards with type, timeline, and impact rating
- ⚠️ Risk factors extracted and displayed
- 🔄 Multi-ticker scanning and comparison
- 💾 Session results persist until refresh

## Disclaimer

This tool is for informational purposes only. Not financial advice. Always do your own research.
