<p align="center">
  <img src="./docs/preview/brand_logo.svg" width="116" alt="Remotion AI Collage Studio" />
</p>

<h1 align="center">Remotion AI Collage — Automated Commercial Collage Workflow</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Remotion-4.0-111111?style=flat-square&logo=react&logoColor=38BDF8" alt="Remotion 4" />
  <img src="https://img.shields.io/badge/Director-Antigravity_Agent-111111?style=flat-square" alt="Antigravity Agent" />
  <img src="https://img.shields.io/badge/Dispatch-Orca_%2B_MCP-111111?style=flat-square" alt="Orca + MCP" />
  <img src="https://img.shields.io/badge/Asset_CLI-Seedream_5.5-111111?style=flat-square" alt="Seedream 5.5 CLI" />
  <img src="https://img.shields.io/badge/Delivery-ProRes_4444_Alpha-111111?style=flat-square" alt="ProRes 4444 Alpha" />
</p>

<p align="center">
  <sub><a href="./README.md">简体中文</a> &middot; <strong>English</strong></sub>
</p>

<p align="center">
  <img src="./docs/preview/hero_workflow.svg" alt="Remotion AI Collage Automated Commercial Workflow" width="100%" />
</p>

<p align="center">
  <strong>Quick Navigation</strong>: <a href="#01--core-architecture-single-entry-ai-director-orchestrating-multi-platform-tools">01 Core Architecture</a> &middot; <a href="#02--film-showcase">02 Film Showcase (4×2)</a> &middot; <a href="#03--remotion-visual-workbench-architecture--controls">03 Remotion Workbench</a> &middot; <a href="#04--automated-asset-pipeline-dreamina-cli--gpt-mcp">04 Asset Pipeline</a> &middot; <a href="#05--6-layer-collage-rendering--prores-4444-alpha-delivery">05 ProRes 4444 Delivery</a> &middot; <a href="#06--documentation-index--local-setup">06 Docs &amp; Setup</a> &middot; <a href="#07--repository-structure">07 Structure</a>
</p>

---

## 01 · Core Architecture: Single-Entry AI Director Orchestrating Multi-Platform Tools

In real commercial production, creators **should never have to bounce between a dozen web UIs and terminals**. You only talk to one lead Agent (**Antigravity**) in natural language. Guided by [AGENTS.md](./AGENTS.md), it automatically routes each task to the right execution platform and converges all code and assets back into a single Remotion project:

<img src="./docs/preview/workflow_pipeline.svg" alt="Antigravity Multi-Platform Orchestration Architecture" width="100%" />
*▲ End-to-end flowing architecture: Single-entry Director prompt → Antigravity routing (Orca parallel workers / gpt-bridge MCP / Dreamina CLI / FFmpeg) → Remotion Studio frame-level tuning & source write-back.*

> 💡 **Pre-Production Tip**: Before building shots, ask your Agent to convert raw text storyboards (Word / PDF / Feishu Docs) into a structured **Markdown file** (e.g. `docs/storyboard.md`). Every downstream step—shot breakdown, beat sync, and asset lookup—can then reference that clean `.md` file directly with minimal context overhead.

### Three Cross-Platform Dispatch Channels

| Channel | Responsibility | How Antigravity Orchestrates It | Commercial Value |
|---|---|---|---|
| **① Orca Multi-Agent Dispatch**<br/>(`orchestration` / `orca-cli`) | Multi-shot React components, complex motion refactors, cross-model code review | Spawns **Codex / Claude Workers** in isolated Orca Worktrees via `orchestration`, develops shots in parallel, runs checks, and merges back cleanly | Parallelizes all 25 compositions without polluting the main workspace or context |
| **② `gpt-bridge` MCP Bridge**<br/>(`assign_task_to_gpt` / `review_gpt_task`) | Transparent-background GPT stickers, layered illustrations, visual asset synthesis | Sends single-shot batched tasks via **`gpt-bridge` MCP Server**, saving RGBA assets directly into `public/assets/` and returning file paths for immediate wiring | Bridges the GPT visual ecosystem directly into local code with zero manual downloads |
| **③ Dreamina `dreamina-canvas` CLI**<br/>(`seedream_5.5` + `FFmpeg`) | Scene backdrops, transparent cutouts, stylized frames, fast-cut photography assets | Automates `canvas create → node create image --run → operation wait → resource download` via CLI, plus torn-paper edge finishing with `make_torn_stickers.mjs` | Replaces tedious web clicking; 178+ production assets archived straight into the repo |

### Why This Beats Pure AI Video "Gacha" Generation

| Dimension | Pure AI Video Generators (Blind Prompting) | Multi-Platform Agent + Remotion Workbench |
|---|---|---|
| **Typography & Layout** | Garbled CJK characters; 1-pixel tweak requires regenerating everything | **React/SVG vector typography** — font size, stroke, safe zones & palette 100% locked in code |
| **Frame-Exact Timing** | "Shift character left 40px, 6 frames earlier" is nearly impossible | **Chinese Zod sliders in Studio** — adjust live and click `Save default props` to persist to source |
| **Cross-Tool Efficiency** | Tab-hopping, manual downloads, mismatched alpha channels | **Talk only to Antigravity** — Orca, GPT, Dreamina CLI, and FFmpeg chained automatically |
| **NLE Post-Production** | Baked flat video with zero layer separation | **Zero-drift transitions** + 1-click **ProRes 4444 Alpha** stem exports for Premiere / AE / CapCut |

---

## 02 · Film Showcase

<p align="center">
  <img src="./docs/preview/film_highlight.gif" alt="Pure Collage Motion Highlight Reel" width="100%" />
</p>
<p align="center">
  <sub>▲ Highlight reel from the final 1080p film: Peak-Dividend Curve · High-Speed Rail Dash · Origami Birds Scroll · Time &amp; Space Anchors · Landmark Era.</sub>
</p>

<table>
  <tr>
    <td width="25%" align="center">
      <b>S01 · Crowd Grid Cut</b><br/>
      <img src="./docs/preview/s01_grid.gif" alt="S01 Crowd Grid" width="100%" />
    </td>
    <td width="25%" align="center">
      <b>S01 · Torn-Paper Skyline</b><br/>
      <img src="./docs/preview/s01.gif" alt="S01 Torn Paper" width="100%" />
    </td>
    <td width="25%" align="center">
      <b>S02-03 · CRT TV Head</b><br/>
      <img src="./docs/preview/s02_03.gif" alt="S02-03 CRT TV Head" width="100%" />
    </td>
    <td width="25%" align="center">
      <b>S07 · Global Landmarks</b><br/>
      <img src="./docs/preview/s07.gif" alt="S07 Global Landmarks" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="25%" align="center">
      <b>S09 · HSR Viaduct</b><br/>
      <img src="./docs/preview/s09.gif" alt="S09 HSR Viaduct" width="100%" />
    </td>
    <td width="25%" align="center">
      <b>S18 · 3D Cylinder Tunnel</b><br/>
      <img src="./docs/preview/s18.gif" alt="S18 3D Tunnel" width="100%" />
    </td>
    <td width="25%" align="center">
      <b>S23 · Domino Cascade</b><br/>
      <img src="./docs/preview/s23.gif" alt="S23 Domino Cascade" width="100%" />
    </td>
    <td width="25%" align="center">
      <b>S27 · Torn Collage Finale</b><br/>
      <img src="./docs/preview/s27.gif" alt="S27 Torn Collage" width="100%" />
    </td>
  </tr>
</table>

---

## 03 · Remotion Visual Workbench Architecture & Controls

By separating **Visual Parameter UI**, **React Motion Engine**, and **Source Write-Back / Alpha Stems** into a closed loop, every tweak becomes permanently reproducible:

<img src="./docs/preview/remotion_workbench_arch.svg" alt="Remotion Workbench Internal Architecture" width="100%" />
*▲ Three-layer Remotion Studio architecture: Zod inspector & multi-track audio drive the zero-drift 6-layer collage engine, syncing back to `src/Root.tsx` or exporting ProRes 4444 Alpha stems.*

![Remotion Studio Live Parameter Control Demo](./docs/preview/workbench_demo.gif)
*▲ Real Remotion Studio interaction (`S07`): toggle red coordinate lines & city badges, show/hide individual landmark cards, scroll through X/Y/scale/rotation parameters, and isolate a single transparent layer in real time.*

#### Frame-Level Precision Controls

| Control Dimension | Studio Real-Time Capability | Real Production Examples |
| --- | --- | --- |
| **Frame-Exact Beat Sync** | Adjust trigger frames, typography entrance, and VO delay directly against `vo_v2_timestamps.json` | `S01` ripple start `44` / paper tear `115` / VO delay `40`; `S08` phone slide `66` / line 1 `74` / line 2 `106` |
| **Spatial Depth & Safe Zones** | Fine-tune X/Y offsets, scale, opacity, and element density while respecting the `140px` bottom subtitle zone | `S04` character X/Y/scale, foreground/background city opacity, harp string density (`48–140`), ceiling Y |
| **Multi-Variant Switching** | Switch between creative variants or layouts inside one shot via Zod enums without rewriting code | `S04` character/city variants; `S18` Cylinder vs. Box 3D tunnel; `S09` `V2_Parallel_HSR` vs. `V1_Cross` |
| **Master Bus A/B Mixing** | Toggle VO, SFX, BGM tracks, camera motion intensity, shared paper texture, and transition labels on `Main` | `Main` panel controls `运镜强度`, `音效音量`, `BGM版本` / `BGM音量`, `开启衔接动效` |
| **One-Click Source Persistence** | Click **Save default props** in Studio to write parameters straight back into `src/Root.tsx` | Paired with `patch-remotion-studio-headers.mjs` for seamless saving even under CJK paths |

- **25 Shots + `Main` Master Bus Covered**: Every shot defines a typed Zod schema under `src/schemas/` (`S04` variants & harp density, `S08` mobile slide timing, `S18` 3D tunnel geometry, `S23` domino cascade intervals).
- **Single-Shot & Master Consistency**: `src/Root.tsx` shares a unified `masterDefaults` object, keeping standalone shots and the full `Main` timeline 100% synchronized.
- **Extended Workbench Guide**: See [video-shotcraft Workbench Guide](./docs/shared-skills/video-shotcraft/workbench/GUIDE.md).

---

## 04 · Automated Asset Pipeline (Dreamina CLI & GPT MCP)

Antigravity enforces strict prompt hygiene (banning halftone grain, noise speckles, and artifacts), then dispatches **Dreamina `dreamina-canvas` CLI (`Seedream 5.5`)** and **`gpt-bridge` MCP** to generate native RGBA transparent-background assets and backdrops, finished locally with torn-paper edges and all-keyframe transcoding:

<img src="./docs/preview/jimeng_pipeline_arch.svg" alt="Dreamina CLI & GPT Automated Asset Pipeline" width="100%" />
*▲ Automated asset pipeline: Prompt hygiene check → Dual-channel native transparent generation (CLI / MCP) → Torn-paper edge styling & FFmpeg all-keyframe transcoding → Direct drop into `public/assets/`.*

### 1. Dreamina Infinite Canvas (100+ Linked Production Nodes)

![Dreamina Infinite Canvas Overview](./docs/preview/jimeng_canvas_real.jpg)
*▲ Real Dreamina production canvas: over 100 text-to-image, image-to-image, and video nodes arranged by shot columns and pulled directly into Remotion via CLI.*

### 2. Curated Asset Showcase (178 Images + 23 Video Clips)

![Dreamina CLI Assets Showcase](./docs/preview/jimeng_showcase.png)
*▲ Curated assets in `public/assets/v2_jimeng/`: native RGBA transparent cutouts, warm parchment backdrops, stylized frames, and torn-paper edge stickers.*

![Full Film Asset Canvas](./docs/preview/full_asset_canvas.png)
*▲ Full production asset map grouped across `S01`–`S29` (`178` generated images and `23` video clips).*

### 3. Standard `dreamina-canvas` CLI Workflow

```bash
# 1. Check account & active canvas
dreamina-canvas auth account --format json
dreamina-canvas canvas current --format json

# 2. Create and bind a canvas (save returned projectId)
dreamina-canvas canvas create 'collage-assets' --use --non-interactive --format json

# 3. Submit a Seedream 5.5 generation task (2K, 16:9 / 1:1 / 3:4)
dreamina-canvas node create image \
  --project-id '<projectId>' \
  --mode t2i \
  --model seedream_5.5 \
  --ratio 16:9 \
  --resolution 2K \
  --count 1 \
  --prompt 'Your clean prompt (see docs/AESTHETICS_AND_PROMPTS.md)' \
  --title 'S10_station_hall_bg' \
  --run --non-interactive --format json

# 4. Wait and download directly into Remotion assets
dreamina-canvas operation wait '<submitId>' --project-id '<projectId>' --format json
dreamina-canvas resource download '<resourceId>' \
  --project-id '<projectId>' \
  --output 'public/assets/v2_jimeng/s10_station_hall_bg.png' \
  --format json

# 5. (Optional) Add warm torn-paper borders (#FAF6EE) onto transparent stickers
node scripts/make_torn_stickers.mjs public/assets/v2_jimeng/stickers_raw public/assets/v2_jimeng/stickers_torn
```

---

## 05 · 6-Layer Collage Rendering & ProRes 4444 Alpha Delivery

Commercial delivery requires both final master exports and editable layered stems for **CapCut / Premiere / After Effects / DaVinci**. Every composition exposes an `导出图层` (Render Layer) switch to export isolated `.mov` stems:

<img src="./docs/preview/layer_export_arch.svg" alt="6-Layer Collage Rendering & ProRes 4444 Alpha Architecture" width="100%" />
*▲ 6-layer isolation pipeline: paper backdrop renders to ProRes 422 HQ, while foreground buildings, stickers, guide lines, and kinetic typography render to ProRes 4444 (`yuva444p10le`) with true Alpha.*

```bash
# Render the final Main H.264 master to out/
npm run build

# Export all isolated stems for a shot (ProRes 422 HQ base + ProRes 4444 Alpha foregrounds)
npm run export:S01-layers
npm run export:S04-layers

# Or re-export specific layers only (e.g. S04 harp curves & title)
bash scripts/export_S04_layers.sh v1 harp_lines peak_title
```

> ⚠️ **macOS Anti-Flicker Rule**: Never pass `--browser-executable="/Applications/Google Chrome.app/..."` to `remotion render` (Chrome GPU compositing can drop/flash white frames under concurrency). Always use Remotion's bundled `chrome-headless-shell`.

---

## 06 · Documentation Index & Local Setup

### Core Documentation

1. **[Aesthetics & AI Prompt Playbook](./docs/AESTHETICS_AND_PROMPTS.md)** — Color ratios (`#F4F0E8` + `#1C1B1A` + `#C82825 ≤ 12%`), typography system, prompt hygiene rules, and 6 production prompt recipes.
2. **[Layering, Shot Breakdown & Alpha Stem Pipeline](./docs/LAYERING_AND_PIPELINE.md)** — 6-layer collage model, all **25 Studio shots** with `导出图层` enums, and highlight transitions.
3. **[24-Cut Master Handoff & Sound Design](./docs/V2_MASTER_HANDOFF.md)** — `Main` transition windows, cross-shot SFX cues, and voiceover ducking mix specs.
4. **[AI Agent Collaboration Spec](./AGENTS.md)** & **[Shared Motion & Style Skills](./docs/shared-skills/README.md)** — Agent routing rules plus printmaking, map transition, camera grammar, and SFX references.

### Local Setup

```bash
# 1. Clone and install (postinstall patches Studio headers for CJK paths)
git clone https://github.com/Tinyihe/remotion-ai-collage.git
cd remotion-ai-collage
npm install

# 2. TypeScript check
npm run typecheck

# 3. Launch Remotion Studio (Main + S01~S28-29 compositions)
npm run studio
```

---

## 07 · Repository Structure

```text
├── AGENTS.md                           # Lead Agent orchestration rules & routing guardrails
├── GEMINI.md
├── docs/
│   ├── AESTHETICS_AND_PROMPTS.md       # Visual palette & AI prompt engineering handbook
│   ├── LAYERING_AND_PIPELINE.md        # 6-layer architecture & ProRes 4444 export guide
│   ├── V2_MASTER_HANDOFF.md            # 24 transition cuts & sound design handoff
│   ├── preview/                        # Animated SVGs, showcase GIFs, Studio demo & poster
│   └── shared-skills/                  # Collage, map, camera & sound design skills
├── public/
│   ├── fonts/                          # Display & body fonts
│   └── assets/                         # Audio, generated collage layers, stickers & clips
├── scripts/
│   ├── export_S*_layers.sh             # ProRes 422 HQ / 4444 Alpha stem exporters
│   ├── make_torn_stickers.mjs          # Torn warm-paper edge sticker processor
│   ├── patch-remotion-studio-headers.mjs # CJK-path Studio save-props header patch
│   └── ...                             # SFX mixing & asset preprocessing utilities
└── src/
    ├── Root.tsx                        # Main & S01~S28-29 composition registry
    ├── MainVideoV2.tsx                 # Main timeline & 24 transition orchestrator
    ├── studioTimeline.ts / timeline.ts # Frame-accurate timeline configuration
    ├── components/                     # All 25 shot components & EditorialPrimitives
    ├── schemas/                        # Zod control panel schemas & layer enums
    ├── utils/                          # Zero-drift timeline, 25fps easing & frame helpers
    └── v2/                             # Camera motion, shared paper, transitions & SFX
```
