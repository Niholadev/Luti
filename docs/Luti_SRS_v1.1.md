# Luti — Software Requirements Specification (SRS)

**Version:** 1.1  
**Platform:** Windows 10/11 (64-bit)  
**Status:** Initial engineering specification

## 1. Purpose

Luti is a Windows desktop productivity companion embodied as an expressive 3D virtual dog. It combines conversational AI, voice interaction, persistent memory, productivity management and character behaviour.

## 2. Product vision

Luti should make the desktop feel like a workspace shared with an intelligent companion. It should provide useful assistance while maintaining a recognizable personality and expressive presence.

## 3. MVP scope

- One 3D dog character and a small virtual environment.
- Desktop presence, movement and basic animations.
- Text and voice conversations.
- Local AI through Ollama, with optional cloud AI.
- Persistent memory and a memory-management dashboard.
- Tasks, reminders and separate project contexts.
- Context-sensitive personality and user-controlled proactive behaviour.
- Quiet mode, onboarding, settings and Windows startup integration.

### Excluded from MVP

- Multiple characters.
- Elaborate game environments.
- Advanced desktop automation.
- Public plugin marketplace.
- Multiplayer functionality.
- Dedicated focus timer/session tracking.

## 4. Functional requirements

### FR-01: Application
- Luti shall launch as a Windows desktop application.
- Users shall be able to close and reopen Luti.
- Users shall control automatic startup.
- Settings shall persist between sessions.

### FR-02: Character
- Luti shall display a 3D dog.
- Initial animations shall include idle breathing, walking, sitting, sleeping, happy reaction and curious head tilt.
- A behaviour engine shall select character behaviours.
- The character shall remain usable when AI is unavailable.

### FR-03: AI
- Users shall communicate through text.
- Ollama shall provide the default local AI integration.
- Cloud AI shall be optional and require explicit activation.
- AI providers shall be replaceable through a provider interface.
- AI failures shall not crash unrelated application components.

### FR-04: Voice
- Luti shall support speech-to-text and text-to-speech.
- Push-to-talk shall be the default microphone interaction.
- Users shall be able to stop spoken responses.
- Users shall control voice volume and speaking speed.
- Text interaction shall remain available when voice services fail.

### FR-05: Memory
- Short-term conversation context shall be separate from persistent memory.
- Appropriate information may be captured automatically.
- Sensitive or uncertain information shall require permission.
- Users shall be able to view, search, edit and delete memories.
- Users shall be able to clear persistent memory.
- Memory records shall retain useful information about when and why they were saved.

### FR-06: Productivity
- Users shall create, edit, complete and delete tasks.
- Luti shall support reminders and deadlines.
- Users shall create separate project workspaces.
- Project workspaces shall contain objectives, progress, tasks and important decisions.
- Automatic task suggestions and confirmation-based task creation shall be configurable.

### FR-07: Personality and behaviour
- Luti shall maintain a consistent core personality.
- Adaptation shall happen gradually.
- Behaviour shall respond to context.
- Users shall control proactive interactions.
- Quiet mode shall reduce interruptions.
- Users shall be able to reset learned adaptations without losing application configuration.

### FR-08: Onboarding
- Luti shall provide first-launch onboarding.
- AI setup shall be skippable.
- Users shall configure personality, voice and startup preferences.
- Missing AI configuration shall not prevent the application from launching.

## 5. Non-functional requirements

### Performance
- Minimize unnecessary CPU and RAM consumption.
- Do not run heavy AI and voice processes unnecessarily.
- Keep character interaction responsive.
- Benchmark performance on the target laptop.

### Reliability
- Failure of one service shall not crash unrelated components.
- User data shall survive application restarts.
- Database migrations shall preserve existing data.
- Application failures shall be logged.

### Security and privacy
- Do not hardcode credentials.
- Keep data local by default.
- Require explicit permission before cloud transmission.
- Never upload project files automatically.
- Give users control over microphone access and memory retention.

### Maintainability
- Give each component a clear responsibility.
- Keep AI, voice, memory, behaviour and productivity components replaceable.
- Add automated tests where practical.

## 6. Architecture and programming languages

Luti will use a **Python-first application architecture**.

- **Python:** main application backend, AI integration, voice orchestration, memory, productivity, database access and service coordination.
- **Godot / GDScript:** only the 3D character, scenes, animations and desktop rendering. Godot's native scripting language is GDScript; Python is not its standard built-in scripting language.
- **SQLite:** local database.
- **HTTP and WebSocket:** communication between the Python backend and Godot interface.
- **Blender / GLB:** 3D modelling and asset interchange.

This means Python is the main programming language. A small amount of GDScript is still needed if Godot remains the 3D renderer.

## 7. Proposed technology stack

| Component | Technology |
|---|---|
| Main application backend | Python |
| 3D desktop rendering | Godot 4 |
| Godot scene scripting | GDScript (limited to rendering and interaction bridge) |
| 3D modelling | Blender |
| 3D asset format | GLB |
| Local AI | Ollama |
| Speech-to-text candidate | whisper.cpp |
| Text-to-speech candidate | Kokoro |
| Database | SQLite |
| Backend/interface communication | HTTP + WebSocket |
| Windows installer | Inno Setup |
| Version control | Git + GitHub |

STT and TTS selections are provisional until benchmarked on the target laptop.

## 8. Acceptance criteria

The MVP is ready for release when:
1. Luti launches on the target Windows environment.
2. The 3D dog appears and performs its basic animations.
3. Text conversations work.
4. Local AI conversations work.
5. Voice input and output work.
6. Spoken responses can be interrupted.
7. Memories, tasks and projects persist after restart.
8. Users can manage stored memories.
9. Quiet mode works.
10. AI failure does not disable basic application functionality.
11. Luti can be installed and uninstalled through a Windows installer.

## 9. Constraints

- Target hardware is a laptop with an Intel Core i5-8250U and 12 GB RAM.
- Dedicated GPU availability is not assumed.
- Local AI and voice performance must be benchmarked.
- Model and voice licences must be checked before redistribution.
- Initial product is a single-user desktop application.

## 10. Future expansion

Possible later features include additional characters, character customization, expanded environments, more AI providers, advanced desktop automation and plugin integrations. These shall not compromise MVP stability.
