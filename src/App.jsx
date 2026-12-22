import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { registerSW } from "virtual:pwa-register";
import { Excalidraw, MainMenu } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";

const STORAGE_KEY = "ultidrill-scene";
const PREFS_KEY = "ultidrill-prefs";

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
        const { viewBackgroundColor, currentItemRoughness, currentItemStrokeColor, zoom, scrollX, scrollY, penMode } = appState;
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            elements: live,
            appState: { viewBackgroundColor, currentItemRoughness, currentItemStrokeColor, zoom, scrollX, scrollY, penMode },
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
        </MainMenu>
      </Excalidraw>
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
