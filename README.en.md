<div align="center">

# 🐉 Kakarot Index

[简体中文](README.md) | [English](README.en.md)

**An interactive manga-styled atlas for AI Agent internals, open-source Harness source code, and backend distributed systems—built for hands-on experimentation.**

[![Live Site](https://img.shields.io/badge/Live_Demo-kakarotlab.pages.dev-ff570d?style=for-the-badge)](https://kakarotlab.pages.dev/)
[![Labs](https://img.shields.io/badge/Interactive_Labs-18_Labs-141311?style=for-the-badge)](https://kakarotlab.pages.dev/labs/)
[![Flashcards](https://img.shields.io/badge/3D_Flashcards-62_Cards-007268?style=for-the-badge)](https://kakarotlab.pages.dev/cards/)
[![Hot 100](https://img.shields.io/badge/Hot_100_Algo-25_Problems-246489?style=for-the-badge)](https://kakarotlab.pages.dev/algo/)

[**Explore Live Site**](https://kakarotlab.pages.dev/) · [**Works & PRs**](https://kakarotlab.pages.dev/works/) · [**18 Interactive Labs**](https://kakarotlab.pages.dev/labs/) · [**62 3D Flashcards**](https://kakarotlab.pages.dev/cards/) · [**Hot 100 Cheat-Sheets**](https://kakarotlab.pages.dev/algo/) · [**Agent Harness Anatomy**](https://kakarotlab.pages.dev/blog/agent-harness-anatomy/) · [**About**](https://kakarotlab.pages.dev/about/)

</div>

---

## ✨ Why This Project Exists

Most AI and Agent tutorials are walls of text and equations: they feel clear while reading, yet vanish two days later under follow-up interview questions.

**Kakarot Index** replaces passive reading with a **100% static, zero-backend, manga-print interactive playground**:

- **🎮 18 Interactive Cartridge Labs (`/labs/`)**: No environment setup, zero API cost—experiment directly in the browser with Agent runtimes, MCP, RAG, HTTP/1→3 head-of-line blocking & SSE, Redis distributed locks & cache failure modes, database MVCC / optimistic lock 409 / PostgreSQL advisory locks, and Transformer mechanics.
- **🃏 62 True-3D Interview Flashcards (`/cards/`)**: 4 domains × 18 modules (AI Agent / Backend & Distributed Systems / OS & Cloud-Native / Algorithms & System Design) with keyboard shortcuts (`Space` flip / `1` retry / `2` mastered) and collapsible review lists—each card distilled into **3 spoken sentences + 1 pitfall guardrail**.
- **⚡ 25 Hot 100 Algorithm Cheat-Sheets (`/algo/`)**: Organized into 5 core patterns with trigger signals, 10-line code skeletons, common edge cases, and local progress tracking.
- **🖍️ 15 Animated Deep-Dive Notes + Highlighter Mode (`/blog/`)**: Every article includes a **6-step SVG animation player**, 3 inline quizzes, and a one-click **`🖍️ Highlighter Mode`** that surfaces key conclusions for 1-minute review.
- **🔍 Site-wide `⌘K` Command Palette + Local Progress**: Instant offline search across 150+ terms, articles, labs, flashcards, and algorithm problems, with local browser persistence.

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%">
      <p align="center"><strong>Manga-Styled Interactive Home (Scene Switcher & Light Canvas)</strong></p>
      <img src="docs/screenshots/home-cover.png" alt="Kakarot Index Home Cover" />
    </td>
    <td width="50%">
      <p align="center"><strong>AI Playground · 18 Interactive Cartridge Labs</strong></p>
      <img src="docs/screenshots/labs-arcade.png" alt="AI Playground Interactive Labs" />
    </td>
  </tr>
  <tr>
    <td width="50%">
      <p align="center"><strong>3D Interview Flashcards Dojo · Spoken Templates</strong></p>
      <img src="docs/screenshots/cards-3d.png" alt="3D Interview Flashcards Dojo" />
    </td>
    <td width="50%">
      <p align="center"><strong>Source Code Deep-Dive · 6-Step Animation + Highlighter Mode</strong></p>
      <img src="docs/screenshots/article-highlighter.png" alt="Article Highlighter Mode" />
    </td>
  </tr>
</table>

---

## 🗺️ Full Interactive Learning Matrix (15 Notes + 18 Labs + 62 Cards + 25 Algo)

### 1. Core AI Agent Engineering (8 Articles, `/blog/#agent`)

| # | Article | Interactive Lab | Core Topics |
|---:|---|---|---|
| 01 | [Function Calling](https://kakarotlab.pages.dev/blog/function-calling/) | `ToolCallLab` | Tool selection vs execution, JSON Schema, host-side high-risk interception |
| 02 | [MCP: Unified Tool Integration](https://kakarotlab.pages.dev/blog/mcp/) | `McpLab` | `M×N → M+N`, stdio vs Streamable HTTP, permission filtering |
| 03 | [RAG for Agents](https://kakarotlab.pages.dev/blog/rag/) | `RagChunkLab` | Chunking & overlap, bi-encoder recall + reranker, retrieval debugging |
| 04 | [Memory & Context Management](https://kakarotlab.pages.dev/blog/agent-memory/) | `ContextWindowLab` | 16k desk simulation, log folding, fixed-slot summaries, short/long-term memory |
| 05 | [Agent Core Loop & ReAct](https://kakarotlab.pages.dev/blog/react-loop/) | `ReactLoopLab` | 5 loop circuit breakers, structured exit tools, hash idempotency keys, Prompt Cache |
| 06 | [Planning, Reflection & Workflows](https://kakarotlab.pages.dev/blog/planning-workflow/) | `WorkflowVsAgentLab` | Workflow vs Agent boundaries, Plan-and-Execute, hybrid state-machine orchestration |
| 07 | [Agent Evaluation & Observability](https://kakarotlab.pages.dev/blog/agent-eval/) | `EvalLab` | Outcome / trajectory / cost evaluation, layered judges, `pass@k` vs `pass^k` calculator |
| 08 | [Multi-Agent & Human-in-the-Loop](https://kakarotlab.pages.dev/blog/multi-agent-hitl/) | `MultiAgentLab` | Decomposition quadrants, Router/Supervisor/Subagent, version fencing against TOCTOU, checkpoint resume |

### 2. Open-Source Runtime Anatomy (`/blog/#source`)

| # | Article | Interactive Lab | Core Topics |
|---:|---|---|---|
| 01 | [From Frameworks to Harnesses: Dissecting 4 Open-Source Agent Runtimes](https://kakarotlab.pages.dev/blog/agent-harness-anatomy/) | `HarnessLab` | L1 Frameworks (Spring AI / LangGraph) ≠ L2 Harnesses (DeepSeek `dsh` / OpenAI `codex-rs` / Claude Agent SDK / Gemini CLI) ≠ L3 Managed Platforms |

### 3. Backend & Networking Interactive Labs (`/labs/` · 3 Labs)

| # | Lab | Core Topics |
|---:|---|---|
| 16 | [HTTP/1.1 → 3.0 Head-of-Line Blocking & SSE](https://kakarotlab.pages.dev/labs/#lab-http-stream) | Packet-loss simulation comparing HTTP vs TCP HoL blocking, QUIC independent streams, Nginx buffering, `ctx.Done()` cancel propagation |
| 17 | [Redis Distributed Locks & Cache Failure Modes](https://kakarotlab.pages.dev/labs/#lab-redis-lock) | Lua verify-before-DEL, Watchdog renewal, DB Fencing Token guard, penetration / breakdown / avalanche QPS defense |
| 18 | [MVCC & Concurrent Lock Conflicts](https://kakarotlab.pages.dev/labs/#lab-db-lock) | RC vs RR ReadView snapshots, 2-hour HITL optimistic lock HTTP 409, multi-replica `pg_advisory_xact_lock` |

### 4. Transformer Fundamentals (6 Articles, `/blog/#history`)

| # | Article | Interactive Lab |
|---:|---|---|
| 01 | [What Problem Does Transformer Solve?](https://kakarotlab.pages.dev/blog/transformer-what-problem/) | 6-step animated explainer |
| 02 | [Attention Scores: Q, K, V](https://kakarotlab.pages.dev/blog/attention-qkv/) | `AttentionLab` (dot product & softmax sliders) |
| 03 | [Multi-Head Attention](https://kakarotlab.pages.dev/blog/multi-head-attention/) | `HeadsLab` (single-head vs 3-head specialization) |
| 04 | [Positional Encoding & RoPE](https://kakarotlab.pages.dev/blog/positional-encoding/) | `ClockLab` + `RopeLab` (sinusoidal clock & rotation angle) |
| 05 | [Residuals, LayerNorm & FFN](https://kakarotlab.pages.dev/blog/transformer-layer/) | `NormLab` (distribution stabilization lab) |
| 06 | [GPT Decoder & Next-Token Prediction](https://kakarotlab.pages.dev/blog/gpt-decoder/) | `SampleLab` (temperature & Top-K sampling) |

### 5. Additional Interactive Modules

- **🃏 [Full-Stack AI Interview Flashcards](https://kakarotlab.pages.dev/cards/)**: 62 domain-tagged 3D cards across AI Agent Engineering (21), Backend & Distributed Systems (23), OS & Cloud-Native (8), and Algorithms & System Design (10).
- **⚡ [Hot 100 Algorithm Cheat-Sheets](https://kakarotlab.pages.dev/algo/)**: Trigger signals + 10-line core skeletons + edge-case pitfalls + local check-in tracker.
- **🧭 [Structured Learning Map](https://kakarotlab.pages.dev/map/)**: Links all 4 columns and the full-stack backend track with automatic local progress and quiz score stats.
- **🧪 [AI-Era Coder Personality Test](https://kakarotlab.pages.dev/coder-style/)**: 20 scenario questions mapping to 16 engineering archetypes.
- **📰 [AI Daily Digest & Codex Reset Tracker](https://kakarotlab.pages.dev/daily/)**: Live feed from [AIHOT](https://aihot.news) and monthly reset calendar.

---

## 🚀 Local Development & Deployment

Requires **Node.js 22** (pinned via `.node-version`).

```bash
git clone https://github.com/Zhangs-11/kakarot-index.git
cd kakarot-index
npm install
npm run dev      # Start local dev server at http://localhost:4321
npm run build    # Build static site to dist/ (Cloudflare Pages / Vercel / GitHub Pages)
```

<details>
<summary><strong>🛠️ Maintainer & Extension Guide (click to expand)</strong></summary>

### 1. Add a new interactive article
Create an `.mdx` file under `src/content/blog/` (`column`: `history` / `agent` / `source` / `brief`). Built-in learning components work without explicit imports:
- `<Explainer name="xxx" />` backed by `src/data/explainers/<name>.js` (registered in `src/data/explainers/index.js`)
- `<Think q="...">...</Think>` / `<Confusing q="...">...</Confusing>`
- `<Quiz q="..." options={[...]} answer={0}>Explanation</Quiz>`
- All 18 lab components live in `src/components/learn/` and are registered in `src/pages/labs.astro` and `src/pages/blog/[id].astro`

### 2. Add interview flashcards
Edit `src/data/interview-cards.js`; `/cards/`, the `⌘K` random quiz command, and `/search-index.json` update automatically at build time.

### 3. Generate social OG cards
Run after adding new articles:
```bash
python3 work/render-og-posts.py
```
Generates 1200×630 OG preview images under `public/og/blog/`.

### 4. Static cache headers
`public/_headers` enables long-lived immutable caching for fingerprinted `/_astro/*` assets while keeping HTML pages fresh.

</details>

---

## 🤝 Connect & Support

If these interactive labs, runtime dissections, or 3D flashcards saved you time while learning or preparing for interviews, consider leaving a **⭐ Star**! Issues and PRs for new interactive labs or Agent Harness breakdowns are always welcome.

- Live Site: https://kakarotlab.pages.dev/
- WeChat Official Account: **卡卡罗特学AI**
- Agent Skills Collection: [Zhangs-11/zs-skills](https://github.com/Zhangs-11/zs-skills)
