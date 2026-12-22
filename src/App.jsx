import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { registerSW } from "virtual:pwa-register";
import { Excalidraw, MainMenu } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import "./app.css";
import Toolbar from "./Toolbar.jsx";
import { makePiece } from "./pieces.js";

const STORAGE_KEY = "ultidrill-scene";
const PREFS_KEY = "ultidrill-prefs";

const PIECES = ["cone", "red", "green", "mark", "disc", "row"];
const ZONE_COLOR = "#4a90e2";
// Excalidraw tool behind each of our buttons.
const EXCALIDRAW_TOOL = {
  hand: "hand",
  select: "selection",
  throw: "arrow",
  cut: "arrow",
  zone: "line",
  pen: "freedraw",
  eraser: "eraser",
  text: "text",
  rectangle: "rectangle",
  ellipse: "ellipse",
  line: "line",
  diamond: "diamond",
  arrow: "arrow",
  image: "image",
  laser: "laser",
  frame: "frame",
};
// Style keys our special tools change; restored when you pick an ordinary tool.
const STYLE_KEYS = [
  "currentItemStrokeStyle",
  "currentItemArrowType",
  "currentItemStartArrowhead",
  "currentItemEndArrowhead",
  "currentItemStrokeColor",
  "currentItemBackgroundColor",
  "currentItemFillStyle",
  "currentItemOpacity",
];

// Background presets. The first one is the default for new drawings.
const BACKGROUNDS = [
  { name: "Grass", color: "#d9edc6" },
  { name: "White", color: "#ffffff" },
  { name: "Beach", color: "#eadcbf" },
];

function loadPrefs() {
  try {
    return { background: BACKGROUNDS[0].color, ...JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") };
  } catch {
    return { background: BACKGROUNDS[0].color };
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* storage unavailable: skip */
  }
}

// Load the last drawing from this device, so closing the app doesn't lose work.
function loadScene(prefs) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const { elements, appState } = JSON.parse(raw);
      return { elements, appState: { ...appState, collaborators: new Map() } };
    }
  } catch {
    /* fall through to a new drawing */
  }
  return { elements: [], appState: { viewBackgroundColor: prefs.background } };
}

export default function App() {
  const [prefs, setPrefs] = useState(loadPrefs);
  const initialData = useMemo(() => loadScene(prefs), []); // eslint-disable-line react-hooks/exhaustive-deps
  const apiRef = useRef(null);
  const timer = useRef(null);
  const startVersion = useRef(null);
  const edited = useRef(false);
  const [updateReady, setUpdateReady] = useState(null);
  const [mode, setMode] = useState("select");
  const [locked, setLocked] = useState(false);
  const [shape, setShape] = useState("rectangle");
  const modeRef = useRef("select");
  const lockedRef = useRef(false);
  const savedStyle = useRef(null);
  const zoneWatch = useRef(null); // { baseline: Set<id>, done: Set<id> } while drawing zones

  const changeMode = (m) => {
    modeRef.current = m;
    setMode(m);
  };

  // Pick a tool from our toolbar.
  const pickTool = useCallback((id) => {
    const api = apiRef.current;
    if (!api) return;
    const appState = api.getAppState();
    const lockIt = lockedRef.current;
    const special = id === "throw" || id === "cut" || id === "zone";

    if (special) {
      if (!savedStyle.current) savedStyle.current = Object.fromEntries(STYLE_KEYS.map((k) => [k, appState[k]]));
    } else if (savedStyle.current) {
      api.updateScene({ appState: savedStyle.current });
      savedStyle.current = null;
    }

    if (id === "throw" || id === "cut") {
      api.updateScene({
        appState: {
          ...savedStyle.current,
          currentItemStrokeStyle: id === "throw" ? "dashed" : "solid",
          currentItemArrowType: "round",
          currentItemStartArrowhead: null,
          currentItemEndArrowhead: "arrow",
        },
      });
    }
    if (id === "zone") {
      api.updateScene({
        appState: {
          ...savedStyle.current,
          currentItemStrokeColor: ZONE_COLOR,
          currentItemBackgroundColor: ZONE_COLOR,
          currentItemFillStyle: "solid",
          currentItemStrokeStyle: "solid",
          currentItemOpacity: 35,
        },
      });
      zoneWatch.current = { baseline: new Set(api.getSceneElementsIncludingDeleted().map((e) => e.id)), done: new Set() };
    } else {
      zoneWatch.current = null;
    }

    changeMode(id); // before switching, so onChange sees the tool as ours
    if (PIECES.includes(id)) api.setActiveTool({ type: "custom", customType: id, locked: lockIt });
    else api.setActiveTool({ type: EXCALIDRAW_TOOL[id], locked: lockIt });
  }, []);

  const toggleLock = useCallback(() => {
    const next = !lockedRef.current;
    lockedRef.current = next;
    setLocked(next);
    const api = apiRef.current;
    const t = api?.getAppState().activeTool;
    if (t) api.setActiveTool(t.type === "custom" ? { type: "custom", customType: t.customType, locked: next } : { type: t.type, locked: next });
  }, []);

  // Tap to place a frisbee piece.
  const onPointerDown = useCallback((activeTool, pointerDownState) => {
    if (activeTool.type !== "custom" || !PIECES.includes(activeTool.customType)) return;
    const api = apiRef.current;
    const { x, y } = pointerDownState.origin;
    const roughness = api.getAppState().currentItemRoughness;
    const added = makePiece(activeTool.customType, x, y, roughness);
    api.updateScene({
      elements: [...api.getSceneElementsIncludingDeleted(), ...added],
      captureUpdate: "IMMEDIATELY",
    });
    if (!lockedRef.current) {
      setTimeout(() => {
        changeMode("select");
        api.setActiveTool({ type: "selection" });
      }, 0);
    }
  }, []);

  // App updates: reload straight away if nothing has been drawn since opening,
  // otherwise show a small "Update ready" button so a drawing isn't interrupted.
  useEffect(() => {
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        if (!edited.current) updateSW(true);
        else setUpdateReady(() => () => updateSW(true));
      },
      onRegisteredSW(_url, reg) {
        if (!reg) return;
        const check = () => document.visibilityState === "visible" && navigator.onLine && reg.update();
        document.addEventListener("visibilitychange", check);
        setInterval(check, 30 * 60 * 1000);
      },
    });
  }, []);

  const setBackground = useCallback((color) => {
    const next = { ...loadPrefs(), background: color };
    savePrefs(next);
    setPrefs(next);
    apiRef.current?.updateScene({ appState: { viewBackgroundColor: color } });
  }, []);

  const onChange = useCallback((elements, appState) => {
    const live = elements.filter((e) => !e.isDeleted);

    // Keep our toolbar in step when Excalidraw changes tool itself (e.g. back to Select after drawing).
    const t = appState.activeTool;
    const m = modeRef.current;
    const ours = t.type === "custom" ? t.customType : t.type;
    const expected = PIECES.includes(m) ? m : EXCALIDRAW_TOOL[m];
    if (ours !== expected) {
      const back = { selection: "select", freedraw: "pen" }[t.type] ?? t.type;
      changeMode(back);
      if (savedStyle.current && !zoneWatch.current) {
        const restore = savedStyle.current;
        savedStyle.current = null;
        setTimeout(() => apiRef.current?.updateScene({ appState: restore }), 0);
      }
    }
    if (t.locked !== lockedRef.current) {
      lockedRef.current = t.locked;
      setLocked(t.locked);
    }

    // Space zone: once a shape is finished, close it, drop the outline and mark it as a zone.
    const zw = zoneWatch.current;
    if (zw && !appState.multiElement && !appState.newElement) {
      const finished = live.filter((e) => e.type === "line" && !zw.baseline.has(e.id) && !zw.done.has(e.id));
      if (finished.length) {
        const api = apiRef.current;
        const ids = new Set(finished.map((e) => e.id));
        finished.forEach((e) => zw.done.add(e.id));
        const updated = api.getSceneElementsIncludingDeleted().map((e) => {
          if (!ids.has(e.id)) return e;
          const pts = e.points;
          const first = pts[0];
          const last = pts[pts.length - 1];
          const closed = pts.length > 2 && Math.hypot(last[0] - first[0], last[1] - first[1]) < 1;
          const points = pts.length > 2 && !closed ? [...pts, [first[0], first[1]]] : pts;
          return {
            ...e,
            points,
            strokeColor: "transparent",
            roundness: null, // sharp corners, as tapped
            backgroundColor: e.backgroundColor === "transparent" ? ZONE_COLOR : e.backgroundColor,
            fillStyle: "solid",
            customData: { ...e.customData, ultidrill: "zone" },
            version: e.version + 1,
            versionNonce: Math.floor(Math.random() * 2 ** 31),
          };
        });
        setTimeout(() => {
          api.updateScene({ elements: updated, captureUpdate: "IMMEDIATELY" });
          if (modeRef.current !== "zone") {
            zoneWatch.current = null;
            if (savedStyle.current) {
              api.updateScene({ appState: savedStyle.current });
              savedStyle.current = null;
            }
          }
        }, 0);
      }
    }
    const version = elements.reduce((sum, e) => sum + e.version, 0);
    if (startVersion.current === null) startVersion.current = version;
    else if (version !== startVersion.current) edited.current = true;

    // "Reset the canvas" returns the background to white; put the preferred one back.
    const preferred = loadPrefs().background;
    if (live.length === 0 && appState.viewBackgroundColor === "#ffffff" && preferred !== "#ffffff") {
      setTimeout(() => apiRef.current?.updateScene({ appState: { viewBackgroundColor: preferred } }), 0);
    }

    // Autosave, at most twice a second.
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      try {
        const { viewBackgroundColor, currentItemRoughness, zoom, scrollX, scrollY, penMode } = appState;
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            elements: live,
            appState: { viewBackgroundColor, currentItemRoughness, zoom, scrollX, scrollY, penMode },
          }),
        );
      } catch {
        /* storage full or unavailable: skip */
      }
    }, 500);
  }, []);

  return (
    <div style={{ height: "100%" }}>
      <Excalidraw
        excalidrawAPI={(api) => (apiRef.current = api)}
        initialData={initialData}
        onChange={onChange}
        onPointerDown={onPointerDown}
        name="UltiDrill drill"
      >
        <MainMenu>
          <MainMenu.DefaultItems.LoadScene />
          <MainMenu.DefaultItems.SaveToActiveFile />
          <MainMenu.DefaultItems.Export />
          <MainMenu.DefaultItems.SaveAsImage />
          <MainMenu.DefaultItems.ClearCanvas />
          <MainMenu.Separator />
          <MainMenu.Group title="Background">
            {BACKGROUNDS.map((b) => (
              <MainMenu.Item
                key={b.name}
                onSelect={() => setBackground(b.color)}
                icon={
                  <span
                    style={{
                      display: "inline-block",
                      width: 16,
                      height: 16,
                      borderRadius: 4,
                      background: b.color,
                      border: "1px solid #999",
                    }}
                  />
                }
                selected={prefs.background === b.color}
              >
                {b.name}
                {prefs.background === b.color ? "  ✓" : ""}
              </MainMenu.Item>
            ))}
          </MainMenu.Group>
          <MainMenu.Separator />
          <MainMenu.DefaultItems.ToggleTheme />
          <MainMenu.DefaultItems.Help />
          <MainMenu.Separator />
          <MainMenu.ItemCustom>
            <span style={{ fontSize: 12, color: "#888", padding: "4px 8px" }}>Version: {__APP_BUILT__}</span>
          </MainMenu.ItemCustom>
        </MainMenu>
      </Excalidraw>
      <Toolbar
        mode={mode}
        locked={locked}
        shape={shape}
        onPick={pickTool}
        onToggleLock={toggleLock}
        onPickShape={(sh) => {
          setShape(sh);
          pickTool(sh);
        }}
        onPickMore={pickTool}
      />
      {updateReady && (
        <button
          onClick={updateReady}
          style={{
            position: "fixed",
            bottom: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 10,
            padding: "10px 18px",
            borderRadius: 8,
            border: "none",
            background: "#4a47b1",
            color: "#fff",
            fontSize: 15,
            boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
          }}
        >
          Update ready – tap to reload
        </button>
      )}
    </div>
  );
}
