// Frisbee pieces, built from ordinary Excalidraw shapes so they move, resize,
// rotate and recolour like anything else. Sizes are in canvas units at 100% zoom.
import { convertToExcalidrawElements } from "@excalidraw/excalidraw";

export const PLAYER_COLORS = {
  red: { fill: "#e03131", stroke: "#a51111" },
  green: { fill: "#2f9e44", stroke: "#1b6b2c" },
};

const R = 14; // player radius

const newGroupId = () => Math.random().toString(36).slice(2, 12);

function player(x, y, color, roughness) {
  const c = PLAYER_COLORS[color];
  return {
    type: "ellipse",
    x: x - R,
    y: y - R,
    width: R * 2,
    height: R * 2,
    backgroundColor: c.fill,
    strokeColor: c.stroke,
    fillStyle: "solid",
    strokeWidth: 2,
    roughness,
  };
}

// A closed outline: Excalidraw fills a line whose last point meets its first.
function closedShape(x, y, pts, style) {
  const minX = Math.min(...pts.map((p) => p[0]));
  const minY = Math.min(...pts.map((p) => p[1]));
  const rel = pts.map(([px, py]) => [px - pts[0][0], py - pts[0][1]]);
  rel.push([0, 0]);
  const maxX = Math.max(...pts.map((p) => p[0]));
  const maxY = Math.max(...pts.map((p) => p[1]));
  return {
    type: "line",
    x: x + (pts[0][0] - minX),
    y: y + (pts[0][1] - minY),
    width: maxX - minX,
    height: maxY - minY,
    points: rel,
    ...style,
  };
}

// Side-on Ultrastar profile, sampled from the icon's curve (24-unit box).
function discPoints() {
  const segs = [
    ["C", [2.5, 14.5], [2.5, 12.2], [4, 11.3], [7, 11]],
    ["Q", [7, 11], [12, 10.5], [17, 11]],
    ["C", [17, 11], [20, 11.3], [21.5, 12.2], [21.5, 14.5]],
    ["Q", [21.5, 14.5], [21.5, 15.4], [20.6, 15.4]],
    ["L", [20.6, 15.4], [3.4, 15.4]],
    ["Q", [3.4, 15.4], [2.5, 15.4], [2.5, 14.5]],
  ];
  const out = [];
  for (const [kind, ...p] of segs) {
    const steps = kind === "L" ? 1 : 6;
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      let pt;
      if (kind === "L") pt = p[0];
      else if (kind === "Q") {
        const u = 1 - t;
        pt = [0, 1].map((k) => u * u * p[0][k] + 2 * u * t * p[1][k] + t * t * p[2][k]);
      } else {
        const u = 1 - t;
        pt = [0, 1].map(
          (k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k],
        );
      }
      out.push(pt);
    }
  }
  const s = 30 / 19; // 30 units wide
  return out.map(([px, py]) => [px * s, py * s]);
}

function build(kind, x, y, roughness) {
  switch (kind) {
    case "red":
    case "green":
      return [player(x, y, kind, roughness)];
    case "cone":
      return [
        closedShape(x - 12, y - 13, [[12, 0], [24, 26], [0, 26]], {
          backgroundColor: "#f28c28",
          strokeColor: "#c2620a",
          fillStyle: "solid",
          strokeWidth: 2,
          roughness,
        }),
      ];
    case "disc": {
      const pts = discPoints();
      return [
        closedShape(x - 15, y - 4, pts, {
          backgroundColor: "#f1f3f5",
          strokeColor: "#868e96",
          fillStyle: "solid",
          strokeWidth: 2,
          roughness,
        }),
      ];
    }
    case "mark": {
      const style = { strokeColor: "#1b1b1f", strokeWidth: 2, roughness, backgroundColor: "transparent" };
      return [
        closedShape(x - 13, y - 7, [[0, 0], [26, 0], [13, 15]], style),
        { type: "line", x: x - 31, y: y - 4, points: [[0, 0], [20.6, 0]], width: 20.6, height: 0, ...style },
        { type: "line", x: x + 10.4, y: y - 4, points: [[0, 0], [20.6, 0]], width: 20.6, height: 0, ...style },
      ];
    }
    case "row":
      return [0, 1, 2, 3].map((i) => player(x - 51 + i * 34, y, "red", roughness));
    default:
      return [];
  }
}

export function makePiece(kind, x, y, roughness = 1) {
  const els = convertToExcalidrawElements(build(kind, x, y, roughness));
  if (els.length < 2) return els;
  const gid = newGroupId();
  return els.map((e) => ({ ...e, groupIds: [gid] }));
}
