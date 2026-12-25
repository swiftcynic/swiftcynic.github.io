import type { ReactNode } from "react";

// Isometric drawings that explain the hero spiral. Everything is built from the same box, so the set
// shares one angle and one outline. Colours come from the design tokens in globals.css.

const X = 0.866; // cos 30°
const Y = 0.5; // sin 30°
const pts = (list: [number, number][]) => list.map(([x, y]) => `${+x.toFixed(1)},${+y.toFixed(1)}`).join(" ");

type BoxProps = {
  /** width of the front face, depth of the side face, height */
  w: number;
  d: number;
  h: number;
  front: string;
  side: string;
  top: string;
  /** drawn flat on the front or side face, in face units from its top left corner */
  onFront?: ReactNode;
  onSide?: ReactNode;
};

/** A box seen from above, with its top left corner at 0,0. */
function Box({ w, d, h, front, side, top, onFront, onSide }: BoxProps) {
  const bx = X * w;
  const by = Y * w;
  return (
    <>
      <polygon fill={top} points={pts([[0, 0], [bx, by], [bx + X * d, by - Y * d], [X * d, -Y * d]])} />
      <polygon fill={front} points={pts([[0, 0], [bx, by], [bx, by + h], [0, h]])} />
      <polygon fill={side} points={pts([[bx, by], [bx + X * d, by - Y * d], [bx + X * d, by - Y * d + h], [bx, by + h]])} />
      <g transform={`matrix(${X} ${Y} 0 1 0 0)`}>{onFront}</g>
      <g transform={`matrix(${X} ${-Y} 0 1 ${+bx.toFixed(1)} ${by})`}>{onSide}</g>
    </>
  );
}

const INK = "var(--ink)";
const WHITE = "var(--canvas)";
const STONE = "var(--surface-stone)";
const BLUE = "var(--link-on-dark)";
const RED = "var(--coral)";

function Art({ name, viewBox, children }: { name: string; viewBox: string; children: ReactNode }) {
  return (
    <svg className={`iso iso-${name}`} viewBox={viewBox} aria-hidden="true">
      {children}
    </svg>
  );
}

/** A 1940s computer: a cabinet of dials, lamps and patch cables. */
export function EarlyComputer() {
  return (
    <Art name="computer" viewBox="-6 -24 112 142">
      <Box
        w={78}
        d={34}
        h={72}
        front={WHITE}
        side={INK}
        top={BLUE}
        onFront={
          <>
            {[12, 27, 42].map((x, i) => (
              <g key={x}>
                <circle cx={x} cy={16} r={5.5} fill={i === 1 ? RED : BLUE} />
                <path d={`M${x} 16l${[3, -3, 0][i]} ${[-3, -3, -4.4][i]}`} />
              </g>
            ))}
            <rect x={53} y={8} width={17} height={16} fill={INK} />
            {[57.5, 65.5].map((x) => [12.5, 19.5].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={1.9} fill={x > 60 === y > 15 ? RED : BLUE} stroke="none" />))}
            <rect x={7} y={31} width={63} height={33} fill={STONE} />
            {[15, 27, 39, 51, 62].map((x) => [38, 57].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={1.8} fill={INK} stroke="none" />))}
            <path stroke={RED} strokeWidth={3} d="M15 38c0 17 24 3 24 19" />
            <path stroke="var(--link)" strokeWidth={3} d="M62 38c0 15-35 6-35 19" />
          </>
        }
        onSide={[12, 20, 28].map((y) => <path key={y} stroke={BLUE} d={`M8 ${y}h18`} />)}
      />
    </Art>
  );
}

/** A database, drawn as a stack of three discs. */
export function Database() {
  const disc = (y: number) => `M8 ${y}v15a34 17 0 0 0 68 0v-15`;
  return (
    <Art name="database" viewBox="2 0 80 90">
      {[52, 35, 18].map((y) => (
        <g key={y}>
          <path fill={BLUE} d={disc(y)} />
          <path fill={INK} stroke="none" d={`M59 ${y + 13}v15a34 17 0 0 0 17 -13v-15z`} />
          <path d={disc(y)} />
          <ellipse cx={42} cy={y} rx={34} ry={17} fill={y === 18 ? WHITE : BLUE} />
          <circle cx={20} cy={y + 21.5} r={2.2} fill={WHITE} />
          <path stroke={WHITE} d={`M28 ${y + 25.6}q7 2 14 2`} />
        </g>
      ))}
      <ellipse cx={42} cy={18} rx={20} ry={9.5} fill={BLUE} />
    </Art>
  );
}

/** A small robot that stands for AI. */
export function Robot() {
  return (
    <Art name="robot" viewBox="-8 -46 104 146">
      <g transform="translate(14 52)">
        <Box w={42} d={26} h={22} front={WHITE} side={INK} top={STONE} onFront={<path stroke={RED} strokeWidth={3} d="M12 11h18" />} />
      </g>
      <path stroke={INK} strokeWidth={2} d="M44 -4v-22" />
      <circle cx={44} cy={-31} r={6.5} fill={RED} />
      <Box
        w={62}
        d={38}
        h={42}
        front={WHITE}
        side={RED}
        top={STONE}
        onFront={
          <>
            <rect x={8} y={9} width={46} height={24} rx={5} fill={INK} />
            <circle cx={21} cy={19} r={4.2} fill={RED} stroke="none" />
            <circle cx={41} cy={19} r={4.2} fill={RED} stroke="none" />
            <path stroke={WHITE} d="M26 26q5 3.5 10 0" />
          </>
        }
        onSide={<circle cx={19} cy={21} r={8} fill={WHITE} />}
      />
    </Art>
  );
}

/** A magnifying glass held over one dot of the line. */
export function Magnifier() {
  return (
    <Art name="magnifier" viewBox="0 0 104 104">
      <path stroke={INK} strokeWidth={17} d="M66 66 92 92" />
      <path stroke={RED} strokeWidth={12.5} d="M67 67 92 92" />
      <path stroke={INK} strokeWidth={13} d="M58 58l9 9" />
      <ellipse cx={42} cy={39} rx={34} ry={34} fill={INK} />
      <ellipse cx={38} cy={36} rx={34} ry={34} fill={WHITE} />
      <circle cx={38} cy={36} r={25} fill="var(--navy-deep)" />
      <path stroke="var(--ink-pale)" strokeWidth={3} d="M15.5 47Q36 28 62 42" />
      <circle cx={38} cy={36.5} r={8} fill={BLUE} stroke={WHITE} strokeWidth={2.5} />
    </Art>
  );
}
