import { useRef, useState } from "react";
import { icons } from "./icons.jsx";

// Main toolbar, in the agreed order. Each entry: id, name (shown on long-press).
const GROUPS = [
  [{ id: "hand", name: "Hand (move canvas)" }, { id: "select", name: "Select" }],
  [
    { id: "cone", name: "Cone" },
    { id: "red", name: "Red player" },
    { id: "green", name: "Green player" },
    { id: "mark", name: "Mark" },
    { id: "disc", name: "Disc" },
    { id: "row", name: "Line of players" },
  ],
  [{ id: "throw", name: "Throwing line" }, { id: "cut", name: "Cutting line" }],
  [
    { id: "zone", name: "Space zone" },
    { id: "pen", name: "Pen" },
    { id: "eraser", name: "Eraser" },
    { id: "text", name: "Text" },
  ],
  [{ id: "shape", name: "Square / Circle" }, { id: "line", name: "Line" }],
];

export const MORE_TOOLS = [
  { id: "diamond", name: "Diamond" },
  { id: "arrow", name: "Arrow" },
  { id: "image", name: "Image" },
  { id: "laser", name: "Laser pointer" },
  { id: "frame", name: "Frame" },
];

const LONG_PRESS_MS = 450;

function ToolButton({ id, name, active, icon, onPick, onLongPress, corner, onCorner }) {
  const timer = useRef(null);
  const longPressed = useRef(false);
  const [tip, setTip] = useState(false);

  const down = () => {
    longPressed.current = false;
    timer.current = setTimeout(() => {
      longPressed.current = true;
      setTip(true);
      onLongPress?.();
    }, LONG_PRESS_MS);
  };
  const up = () => {
    clearTimeout(timer.current);
    if (tip) setTimeout(() => setTip(false), 900);
  };

  return (
    <div className="ud-btn-wrap">
      <button
        type="button"
        aria-label={name}
        className={"ud-btn" + (active ? " is-active" : "")}
        onPointerDown={down}
        onPointerUp={up}
        onPointerLeave={up}
        onPointerCancel={up}
        onContextMenu={(e) => e.preventDefault()}
        onClick={() => {
          if (longPressed.current) return;
          onPick(id);
        }}
      >
        <span className="ud-icon">{icon}</span>
        {corner && (
          <span
            className="ud-corner"
            role="button"
            aria-label="Choose shape"
            onClick={(e) => {
              e.stopPropagation();
              onCorner();
            }}
          >
            <svg viewBox="0 0 8 8" aria-hidden="true">
              <path d="M8 0V8H0z" fill="currentColor" />
            </svg>
          </span>
        )}
      </button>
      {tip && <span className="ud-tip">{name}</span>}
    </div>
  );
}

export default function Toolbar({ mode, locked, shape, onPick, onToggleLock, onPickShape, onPickMore }) {
  const [open, setOpen] = useState(null); // "shape" | "more" | null

  const pick = (id) => {
    setOpen(null);
    if (id === "shape") onPick(shape);
    else onPick(id);
  };

  return (
    <div className="ud-toolbar" role="toolbar" aria-label="Drawing tools">
      <ToolButton id="lock" name={locked ? "Tool stays on (tap to release)" : "Keep tool on"} active={locked} icon={icons.lock(locked)} onPick={onToggleLock} />
      {GROUPS.map((group, gi) => (
        <div className="ud-group" key={gi}>
          <span className="ud-divider" aria-hidden="true" />
          {group.map((t) =>
            t.id === "shape" ? (
              <ToolButton
                key={t.id}
                id={t.id}
                name={shape === "ellipse" ? "Circle" : "Square"}
                active={mode === "rectangle" || mode === "ellipse"}
                icon={icons[shape]}
                onPick={pick}
                corner
                onCorner={() => setOpen(open === "shape" ? null : "shape")}
              />
            ) : (
              <ToolButton key={t.id} id={t.id} name={t.name} active={mode === t.id} icon={icons[t.id]} onPick={pick} />
            ),
          )}
          {gi === 4 && open === "shape" && (
            <div className="ud-pop ud-pop-shape">
              {[
                { id: "rectangle", name: "Square" },
                { id: "ellipse", name: "Circle" },
              ].map((s) => (
                <button
                  type="button"
                  key={s.id}
                  className={"ud-pop-item" + (shape === s.id ? " is-active" : "")}
                  onClick={() => {
                    setOpen(null);
                    onPickShape(s.id);
                  }}
                >
                  <span className="ud-icon ud-icon-sm">{icons[s.id]}</span>
                  {s.name}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      <div className="ud-group">
        <span className="ud-divider" aria-hidden="true" />
        <ToolButton
          id="more"
          name="More tools"
          active={MORE_TOOLS.some((m) => m.id === mode)}
          icon={icons.more}
          onPick={() => setOpen(open === "more" ? null : "more")}
        />
        {open === "more" && (
          <div className="ud-pop ud-pop-more">
            {MORE_TOOLS.map((m) => (
              <button
                type="button"
                key={m.id}
                className={"ud-pop-item" + (mode === m.id ? " is-active" : "")}
                onClick={() => {
                  setOpen(null);
                  onPickMore(m.id);
                }}
              >
                {m.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
