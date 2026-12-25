"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Figure, { r2, svgPoint } from "./Figure";

// Toy geometry. The angles match the report (7 rays per layer across 140°, 23.33° apart);
// ray length, tilt, altitude and rock sizes are made up so the idea fits on screen.
const W = 720;
const H = 400;
const PLANE = { x: 96, y: 200 };
const RANGE = 560;
const ANGLES = [-70, -46.67, -23.33, 0, 23.33, 46.67, 70];
const TILT = 14; // degrees the up / down fans are pitched, illustrative
const CP_ALT = 60; // checkpoint height, toy units
const RANGE_M = 120; // ray length in toy metres for the side view

type Rock = { id: string; x: number; y: number; r: number };
type Drag = { kind: "rock"; id: string } | { kind: "cp" } | null;

function hit(theta: number, rocks: Rock[]) {
  const dx = Math.cos((theta * Math.PI) / 180);
  const dy = Math.sin((theta * Math.PI) / 180);
  let best = RANGE;
  for (const r of rocks) {
    const ox = r.x - PLANE.x;
    const oy = r.y - PLANE.y;
    const proj = ox * dx + oy * dy;
    if (proj <= 0) continue;
    const perp2 = ox * ox + oy * oy - proj * proj;
    if (perp2 > r.r * r.r) continue;
    const t = proj - Math.sqrt(r.r * r.r - perp2);
    if (t > 0 && t < best) best = t;
  }
  return r2(best);
}

const rad = (deg: number) => (deg * Math.PI) / 180;
// The field-of-view wedge never changes, so build its path once with rounded numbers.
const WEDGE = `M${PLANE.x},${PLANE.y} L${r2(PLANE.x + RANGE * Math.cos(rad(-70)))},${r2(PLANE.y + RANGE * Math.sin(rad(-70)))} A${RANGE},${RANGE} 0 0 1 ${r2(PLANE.x + RANGE * Math.cos(rad(70)))},${r2(PLANE.y + RANGE * Math.sin(rad(70)))} Z`;

const f2 = (v: number) => (v >= 0 ? " " : "") + v.toFixed(2);

export default function LidarSandbox() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [rocks, setRocks] = useState<Rock[]>([
    { id: "a", x: 330, y: 150, r: 48 },
    { id: "b", x: 470, y: 290, r: 36 },
  ]);
  const [cp, setCp] = useState({ x: 600, y: 150 });
  const [alt, setAlt] = useState(45);
  const [drag, setDrag] = useState<Drag>(null);

  const forward = ANGLES.map((a) => hit(a, rocks));
  const fwd = forward.map((d) => Math.round((d / RANGE) * 1000) / 1000);
  // Down fan: whichever comes first, a rock or the ground. Up fan: open sky unless a rock is close enough to tower over the plane.
  const groundFrac = Math.round(Math.min(1, alt / Math.sin(rad(TILT)) / RANGE_M / 2.6) * 1000) / 1000;
  const down = fwd.map((v) => Math.min(v, groundFrac));
  const up = fwd.map((v) => (v < 0.35 ? v : 1));

  const dx = cp.x - PLANE.x;
  const dz = cp.y - PLANE.y;
  const dy = (CP_ALT - alt) * 2;
  const len = Math.hypot(dx, dy, dz) || 1;
  const toCp = [dx / len, dy / len, dz / len];
  const normal = [-1, 0, 0];
  const obs = [...up, ...fwd, ...down, ...normal, ...toCp];

  const onDown = (d: Drag) => (e: PointerEvent<SVGElement>) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDrag(d);
  };
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!drag || !svgRef.current) return;
    const p = svgPoint(svgRef.current, e.clientX, e.clientY);
    const x = Math.max(170, Math.min(W - 30, p.x));
    const y = Math.max(30, Math.min(H - 30, p.y));
    if (drag.kind === "cp") setCp({ x, y });
    else setRocks((rs) => rs.map((r) => (r.id === drag.id ? { ...r, x, y } : r)));
  };
  const nudge = (id: string, ddx: number, ddy: number) =>
    setRocks((rs) => rs.map((r) => (r.id === id ? { ...r, x: Math.max(170, Math.min(W - 30, r.x + ddx)), y: Math.max(30, Math.min(H - 30, r.y + ddy)) } : r)));
  const keyMove = (id: string) => (e: KeyboardEvent) => {
    const k = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
    if (!k) return;
    e.preventDefault();
    nudge(id, k[0], k[1]);
  };

  const closest = Math.min(...fwd);

  return (
    <Figure
      fig="Figure 3"
      title="Drag a rock into the plane's path to see what it senses"
      dek="Seen from above, the forward fan of 7 LiDAR rays. Drag the rocks or the checkpoint and watch the 27 numbers the network receives change. Use the slider to fly lower and the downward rays start hitting the ground."
      controls={
        <div className="cs-slider">
          <label htmlFor="fs-alt" className="label-mono">
            Altitude: <strong>{alt < 25 ? "skimming the sand" : alt < 60 ? "low" : "high"}</strong>
          </label>
          <input id="fs-alt" type="range" min={8} max={100} step={1} value={alt} onChange={(e) => setAlt(Number(e.target.value))} />
        </div>
      }
      legend={
        <>
          <span className="cs-key">
            <i className="cs-key-line" style={{ background: "#016bc1" }} />
            Ray clear
          </span>
          <span className="cs-key">
            <i className="cs-key-line" style={{ background: "#eb1600" }} />
            Ray hits a rock
          </span>
          <span className="cs-key">
            <i className="cs-key-line" style={{ background: "#00875c" }} />
            Direction to checkpoint
          </span>
        </>
      }
      source="Ray count, layers and the 140° spread follow Fig. 4.3 of the report; the 6 checkpoint numbers follow Fig. 4.4. Ray length, tilt and distances here are illustrative, not the game's values. Readings are normalised the way ML-Agents ray sensors report them: 1 means nothing in range."
    >
      <div className="fs-lidar">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="fs-lidar-svg"
          onPointerMove={onMove}
          onPointerUp={() => setDrag(null)}
          onPointerLeave={() => setDrag(null)}
          role="img"
          aria-label={`Top-down view. The closest forward ray reading is ${closest.toFixed(2)}.`}
        >
          <defs>
            <pattern id="fs-sand" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M0 24 L24 0" stroke="#e5ddcf" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill="#f9f7f4" />
          <rect width={W} height={H} fill="url(#fs-sand)" opacity="0.6" />
          {/* field of view wedge */}
          <path
            d={WEDGE}
            fill="#016bc1"
            opacity="0.05"
          />
          {ANGLES.map((a, i) => {
            const d = forward[i];
            const x2 = r2(PLANE.x + d * Math.cos(rad(a)));
            const y2 = r2(PLANE.y + d * Math.sin(rad(a)));
            const blocked = d < RANGE - 0.5;
            return (
              <g key={a}>
                <line x1={PLANE.x} y1={PLANE.y} x2={x2} y2={y2} className={`fs-ray ${blocked ? "is-hit" : ""}`} />
                {blocked && <circle cx={x2} cy={y2} r={5} className="fs-ray-hit" />}
              </g>
            );
          })}
          {/* checkpoint vector */}
          <line x1={PLANE.x + 18} y1={PLANE.y} x2={cp.x - 10} y2={cp.y} className="fs-cp-vec" markerEnd="url(#fs-cp-head)" />
          <defs>
            <marker id="fs-cp-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#00875c" />
            </marker>
          </defs>
          {/* rocks */}
          {rocks.map((r) => (
            <g
              key={r.id}
              className={`fs-rock ${drag && drag.kind === "rock" && drag.id === r.id ? "is-drag" : ""}`}
              onPointerDown={onDown({ kind: "rock", id: r.id })}
              tabIndex={0}
              role="button"
              aria-label="Rock. Drag, or use the arrow keys to move it."
              onKeyDown={keyMove(r.id)}
            >
              <circle cx={r.x} cy={r.y} r={r.r} />
              <path d={`M${r.x - r.r * 0.5},${r.y - r.r * 0.2} q${r.r * 0.3},-${r.r * 0.35} ${r.r * 0.7},-${r.r * 0.1}`} className="fs-rock-line" />
              <text x={r.x} y={r.y + 4} className="fs-rock-label">
                ROCK
              </text>
            </g>
          ))}
          {/* checkpoint ring, seen from above */}
          <g className="fs-cp" onPointerDown={onDown({ kind: "cp" })}>
            <rect x={cp.x - 6} y={cp.y - 34} width={12} height={68} />
            <circle cx={cp.x} cy={cp.y} r={44} className="fs-cp-hit" />
            <text x={cp.x} y={cp.y - 44} className="fs-cp-label">
              CHECKPOINT
            </text>
          </g>
          {/* plane */}
          <g transform={`translate(${PLANE.x},${PLANE.y})`} className="fs-plane">
            <path d="M-30,0 L24,0" />
            <path d="M-2,-22 L8,0 L-2,22 Z" />
            <path d="M-28,-9 L-22,0 L-28,9 Z" />
          </g>
          <text x={PLANE.x} y={PLANE.y + 40} className="fs-cp-label">
            AGENT
          </text>
        </svg>

        <div className="fs-obs" aria-label="Observation vector">
          {[
            { name: "LiDAR · up fan", vals: up, cls: "" },
            { name: "LiDAR · forward fan", vals: fwd, cls: "" },
            { name: "LiDAR · down fan", vals: down, cls: "" },
          ].map((row) => (
            <div key={row.name} className="fs-obs-row">
              <span className="label-mono">{row.name}</span>
              <div className="fs-obs-cells">
                {row.vals.map((v, i) => (
                  <span key={i} className="fs-obs-cell" style={{ ["--v" as string]: v }} title={v.toFixed(2)}>
                    <i />
                    <b>{v.toFixed(2)}</b>
                  </span>
                ))}
              </div>
            </div>
          ))}
          <div className="fs-obs-row">
            <span className="label-mono">Checkpoint · normal + direction</span>
            <div className="fs-obs-vec">
              <code>n = ({normal.map(f2).join(",")})</code>
              <code>d = ({toCp.map(f2).join(",")})</code>
            </div>
          </div>
          <p className="fs-obs-total">
            <strong>{obs.length}</strong> numbers in, every step. Short bars mean something is close.
          </p>
        </div>
      </div>
    </Figure>
  );
}
