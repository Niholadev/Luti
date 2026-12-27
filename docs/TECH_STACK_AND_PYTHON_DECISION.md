# Luti — Technology Stack and Python Decision

## Decision

Use Python as the primary programming language.

### Python will handle
- Main application backend and orchestration.
- Ollama and optional cloud AI integration.
- Speech-to-text and text-to-speech coordination.
- Memory and productivity services.
- SQLite database access.
- API and WebSocket server.
- Settings, permissions and application logic.

### Godot / GDScript will handle
- 3D dog rendering.
- Scenes, animation and movement.
- Desktop overlay presentation.
- Forwarding character and interface events to the Python backend.

Godot's built-in scripting language is GDScript, not Python. Keeping Godot means accepting a small amount of GDScript. The main application logic remains Python.

## Proposed stack

| Area | Technology |
|---|---|
| Main programming language | Python |
| 3D renderer | Godot 4 |
| Renderer scripting | GDScript |
| 3D modelling | Blender |
| AI | Ollama + optional cloud provider |
| STT candidate | whisper.cpp |
| TTS candidate | Kokoro |
| Database | SQLite |
| Communication | HTTP + WebSocket |
| Installer | Inno Setup |

## Why this split?

A Python backend gives us access to Python's AI, data and audio ecosystem. Godot provides a purpose-built environment for the 3D character and desktop rendering. The two communicate through documented local interfaces so neither becomes tightly coupled to the other.
