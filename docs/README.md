# Luti Engineering Pack

This folder contains the first engineering specification for Luti.

## Files
- `Luti_SRS_v1.1.md` — Software Requirements Specification.
- `TECH_STACK_AND_PYTHON_DECISION.md` — explanation of the programming-language decision.

## Important programming-language clarification

Python will be the main programming language for Luti's application logic and backend.

Godot uses GDScript as its native scene-scripting language. If we keep Godot for the 3D dog, a small amount of GDScript will still be needed for the character, animations and connection to the Python backend. Python will handle the main application services.

This is a practical split: Python for the application brain; Godot for the 3D body and desktop rendering.
