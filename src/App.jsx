import { useCallback, useMemo, useRef } from "react";
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";

const STORAGE_KEY = "ultidrill-scene";

// Load the last drawing from this device, so closing the app doesn't lose work.
function loadScene() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const { elements, appState } = JSON.parse(raw);
    return { elements, appState: { ...appState, collaborators: new Map() } };
  } catch {
    return null;
  }
}

export default function App() {
  const initialData = useMemo(loadScene, []);
  const timer = useRef(null);

  // Autosave, at most twice a second.
  const onChange = useCallback((elements, appState) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      try {
        const { viewBackgroundColor, currentItemRoughness, currentItemStrokeColor, zoom, scrollX, scrollY, penMode } = appState;
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            elements: elements.filter((e) => !e.isDeleted),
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
      <Excalidraw initialData={initialData} onChange={onChange} name="UltiDrill drill" />
    </div>
  );
}
