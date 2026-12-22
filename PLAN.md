# UltiDrill Board — Plan

A drill-drawing app for Ultimate, built on the open-source Excalidraw editor.
Target device: Android tablet with a pen (TCL NXTPAPER 14). Installed as a web app (PWA) from GitHub Pages, works offline.

## Version 1

### Top toolbar
- **Lock** — on by default: every tool stays selected until you pick Select; turn it off to return to Select after each use
- **Cone** — simple orange cone/triangle
- **Red player** — red filled circle
- **Green player** — green filled circle
- **Mark** — closed upside-down triangle with side lines near the top (`-▽-`), rotatable by hand
- **Disc** — side-on frisbee profile (Ultrastar-like: low dome, rounded rim)
- **Throwing line** — dashed, with arrow, bendable like Excalidraw's arrow
- **Cutting line** — solid, with arrow, bendable
- **Line of players** — 4 players in a row, moves as one block (shows a queue/stack)
- **Space zone** — tap the corners and it builds the shape; see-through fill, no outline, colour of your choice
- **Pen** — freehand drawing
- **Eraser** — on the main bar
- **Text**
- **Tool groups** — Photoshop-style button holding square/circle, and a plain line
- **More menu** — all of Excalidraw's other tools, hidden but available

### Field dimensions (WFDF)
| Field | Length | Width | Central zone | End zones | Brick marks |
|---|---|---|---|---|---|
| Grass | 100 m | 37 m | 64 m | 18 m each | 18 m from each goal line |
| Beach | 75 m | 25 m | 45 m | 15 m each | 15 m from each goal line |

### Settings
- **Background** — presets in the main menu (☰): Grass (light green, default), White, Beach (light brown). Choice is remembered for new drawings ✅
- **Player colours** — change the colours of the two basic players
- **Sloppiness and edges** — Excalidraw's settings, default hand-drawn

### Files
- Save and reopen editable projects; first save lets you pick the location (device or e.g. Google Drive)
- Export as PNG or JPEG

### Labels
- Long-press a tool to show its name

## Later
- **Field** — grass or beach, official WFDF dimensions, lines only (transparent), always kept at the back (moved out of v1)
- Lines that attach to players
- Animation steps: draw a scene, mark a step, step back and forward through a play
- Indoor and other field formats
- Phone layout

## Build order
1. Plain Excalidraw base, installable on the tablet, works offline ✅
2. Background presets ✅
3. Frisbee pieces (cone, players, mark, disc, line of players) ✅
4. Throwing/cutting lines and space zone ✅
5. Toolbar layout, tool groups, more menu, long-press labels ✅ (first version, needs testing on the tablet)
6. Settings (player colours, sloppiness defaults)
7. Save/open and export
