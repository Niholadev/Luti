# Luti — Renderer Decision Record (Electron + Three.js vs. Godot 4)

**Status:** Provisional validation — keep Electron + Three.js for MVP, with a hardware benchmark gate  
**Date:** 2026-12-28  
**Target hardware (per `Luti_SRS_v1.1.md`):** Windows 10/11 (64-bit), Intel Core i5-8250U, 12 GB RAM, no dedicated GPU (integrated Intel UHD 620)  
**Backend:** Python core + SQLite, communicating over local HTTP + WebSocket

---

## 1. Context

`Luti_SRS_v1.1.md` and `TECH_STACK_AND_PYTHON_DECISION.md` proposed **Godot 4 + GDScript** as the 3D renderer while keeping Python as the main backend. However, the existing desktop prototype under `desktop/` uses **Electron + Vite + Three.js** (`electron ^45.8.2`, `vite ^8.4.6`, `three ^0.188.0`) with an initial procedural dog and animation blending controller (`AnimationController.js`, `DogAnimations.js`).

This document compares both options against the actual MVP requirements and target laptop constraints before further renderer investment.

---

## 2. Side-by-side comparison

| Criterion | Electron + Three.js (Current prototype) | Godot 4 + GDScript (SRS v1.1 proposal) |
|---|---|---|
| **Idle RAM footprint** | Higher — bundles Chromium + Node.js (~150–300 MB baseline before 3D scene and UI). Competes with Ollama and voice models inside 12 GB RAM. | Lower — native exported binary (~80–160 MB typical with the Compatibility/OpenGL 3 renderer). Better headroom for local AI. |
| **GPU / driver fit (Intel UHD 620)** | Uses Chromium ANGLE/WebGL; generally stable, though software fallback or heavy shadows can raise CPU load. | **Compatibility (OpenGL 3)** mode runs well on UHD 620; Forward+ (Vulkan) is heavier and less forgiving on older Intel drivers. |
| **Windows transparent, always-on-top, click-through overlay** | Mature and straightforward (`transparent: true`, `frame: false`, `alwaysOnTop: true`, `setIgnoreMouseEvents(true, { forward: true })`). | Supported (`WINDOW_FLAG_TRANSPARENT`, `window_set_mouse_passthrough`), but dynamic click-through regions require polygon math. |
| **3D character & animation (Blender -> GLB)** | Good for a single low-poly dog and simple environment via `GLTFLoader` + `AnimationMixer` (or procedural blending, already prototyped). | Stronger for complex 3D — built-in `AnimationTree`, state machines, blend spaces, physics, and lighting out of the box. |
| **MVP UI (chat, memory dashboard, tasks, projects, settings, onboarding)** | Major advantage — HTML/CSS/JS makes searchable memory tables, forms, modals, and system-tray windows fast to build in one shell. | Higher friction — `Control` nodes are workable, or a separate web/desktop UI is needed anyway. |
| **Python backend IPC (HTTP + WebSocket)** | Native `fetch` and `WebSocket` APIs; minimal boilerplate. | Built-in `HTTPRequest` and `WebSocketPeer`; clean, slightly more GDScript plumbing. |
| **Installer / disk footprint (Inno Setup)** | Larger (~150–250 MB packaged). | Smaller (~60–110 MB exported). |
| **Existing code & velocity** | Prototype already exists in `desktop/`; zero rewrite cost today. | Requires installing Godot, writing GDScript, and recreating the existing animation prototype before adding features. |
| **Future game/environment expansion** | Adequate for light 3D; less suited for elaborate 3D worlds. | Purpose-built for rich 3D environments and multiple animated characters (post-MVP). |

---

## 3. Decision

**Keep Electron + Three.js for the MVP**, subject to a concrete hardware benchmark checkpoint once the Python backend is connected.

### Why this is the right trade-off right now
1. **Architecture stays decoupled:** The Python backend communicates strictly over documented local HTTP + WebSocket interfaces. The renderer remains replaceable if a future pivot is warranted.
2. **Protects MVP scope & velocity:** Electron already exists in `desktop/` and handles *both* the 3D overlay and the required MVP dashboards (memory management, tasks, projects, onboarding, settings) in a single frontend without adding a Godot + GDScript toolchain upfront.
3. **Avoids premature rewrites:** Rebuilding the renderer before the Python backend, database, AI provider, and memory services exist would delay the core product.

### Concrete trade-offs accepted
- Higher baseline RAM usage than Godot 4 (must be monitored carefully on 12 GB RAM alongside Ollama and STT/TTS).
- Larger Windows installer size via Inno Setup.
- Fewer built-in 3D authoring tools than a full game engine.

---

## 4. Validation gate (when to benchmark & reconsider)

Before finalizing the MVP release (or if performance feels sluggish during development), benchmark Electron + Three.js on the target laptop (**i5-8250U, 12 GB RAM**) with:
1. Transparent always-on-top overlay active and idle.
2. Animated GLB dog model running (targeting low CPU and modest FPS cap, e.g., 30 FPS idle).
3. Local Ollama model loaded and responding concurrently.

**Revisit / switch to Godot 4 (Compatibility renderer) if any of the following hold:**
- Idle Electron renderer RAM + CPU makes concurrent Ollama + voice usage unstable or noticeably sluggish on 12 GB RAM.
- WebGL rendering causes excessive CPU usage, fan noise, or driver glitches on Intel UHD 620 even with capped frame rate and simple lighting.
- Post-MVP requirements expand to elaborate 3D environments or game-like features where Godot's toolchain clearly outweighs UI convenience.

---

## 5. Relation to `Luti_SRS_v1.1.md`

`docs/Luti_SRS_v1.1.md` and `docs/TECH_STACK_AND_PYTHON_DECISION.md` are kept unmodified as the original v1.1 engineering specification. This document records the current working renderer decision. Updating the SRS to v1.2 can be done as a separate, approved step once the benchmark confirms the final renderer choice.
